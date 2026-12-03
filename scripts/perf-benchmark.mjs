import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';
import { evaluatePerfBudgets, formatComparisonMarkdown } from './perf-lib.mjs';

const PORT = 4173;
const TARGET_URL = `http://localhost:${PORT}/`;
const RESULTS_DIR = path.resolve(process.cwd(), 'perf-results');
const BASELINE_PATH = path.join(RESULTS_DIR, 'baseline.json');
const LATEST_PATH = path.join(RESULTS_DIR, 'latest.json');

const args = new Set(process.argv.slice(2));
const saveBaseline = args.has('--save-baseline');
const assertBudgets = args.has('--assert-budgets');

function isPortListening(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}/`, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(800, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function ensurePreviewServer() {
  if (await isPortListening(PORT)) {
    return { stop: async () => {} };
  }
  const viteBin = path.resolve(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
  const child = spawn(process.execPath, [viteBin, 'preview', '--port', String(PORT), '--strictPort'], {
    stdio: 'ignore',
  });
  for (let i = 0; i < 40; i++) {
    if (await isPortListening(PORT)) {
      return {
        stop: async () => {
          child.kill();
        },
      };
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  child.kill();
  throw new Error(`Timed out waiting for vite preview on port ${PORT}`);
}

async function measureProfile({ label, cpuThrottle = 1, throttleNetwork = false }) {
  const browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=angle'],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');

  if (cpuThrottle > 1) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuThrottle });
  }
  if (throttleNetwork) {
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 35,
      downloadThroughput: Math.floor((12 * 1024 * 1024) / 8), // 12 Mbps
      uploadThroughput: Math.floor((4 * 1024 * 1024) / 8),
    });
  }

  await page.addInitScript(() => {
    window.__perf = {
      lcp: [],
      cls: 0,
      longtasks: [],
      loafs: [],
      events: [],
    };
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          window.__perf.lcp.push({
            startTime: Math.round(e.startTime * 10) / 10,
            size: e.size,
            tag: e.element?.tagName || null,
            text: (e.element?.textContent || '').trim().slice(0, 42),
          });
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (!e.hadRecentInput) window.__perf.cls += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          window.__perf.longtasks.push({
            startTime: Math.round(e.startTime),
            duration: Math.round(e.duration * 10) / 10,
          });
        }
      }).observe({ type: 'longtask', buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          window.__perf.loafs.push({
            startTime: Math.round(e.startTime),
            duration: Math.round(e.duration * 10) / 10,
            blockingDuration: Math.round((e.blockingDuration || 0) * 10) / 10,
            styleDuration: e.styleDuration ?? null,
            layoutDuration: e.layoutDuration ?? null,
          });
        }
      }).observe({ type: 'long-animation-frame', buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.duration >= 16) {
            window.__perf.events.push({
              name: e.name,
              duration: Math.round(e.duration * 10) / 10,
              inputDelay: Math.round((e.processingStart - e.startTime) * 10) / 10,
              processingDuration: Math.round((e.processingEnd - e.processingStart) * 10) / 10,
              presentationDelay: Math.round((e.startTime + e.duration - e.processingEnd) * 10) / 10,
            });
          }
        }
      }).observe({ type: 'event', durationThreshold: 16, buffered: true });
    } catch {}
  });

  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-testid="selected-trail-title"]').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(2800);

  const coldLoad = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    const resources = performance.getEntriesByType('resource');
    const stage1 = resources.filter((r) =>
      /spokane-featured\.geojson|spokane-trailheads\.json/.test(r.name)
    );
    const stage1StartMs = stage1.length
      ? Math.round(Math.min(...stage1.map((r) => r.startTime)) * 10) / 10
      : null;
    const stage1EndMs = stage1.length
      ? Math.round(Math.max(...stage1.map((r) => r.responseEnd)) * 10) / 10
      : null;
    const lastLcp = window.__perf.lcp[window.__perf.lcp.length - 1] || null;
    const tbtMs =
      Math.round(
        window.__perf.longtasks.reduce((sum, t) => sum + Math.max(0, t.duration - 50), 0) * 10
      ) / 10;

    return {
      ttfbMs: Math.round(nav.responseStart * 10) / 10,
      fcpMs: fcp ? Math.round(fcp.startTime * 10) / 10 : null,
      lcpMs: lastLcp ? lastLcp.startTime : null,
      lcpElementText: lastLcp ? lastLcp.text : null,
      stage1StartMs,
      stage1EndMs,
      cls: Math.round(window.__perf.cls * 10000) / 10000,
      longTaskCount: window.__perf.longtasks.length,
      tbtMs,
      loafCountLoad: window.__perf.loafs.length,
    };
  });

  // Reset runtime buckets
  await page.evaluate(() => {
    window.__perf.loafs = [];
    window.__perf.events = [];
  });

  // 1. Fly Trail 3D (2.0s hardware-ANGLE rAF sample + outside-drawer DOM mutation counter)
  const flyBtn = page.locator('[data-testid="fly-trail-btn"]');
  await flyBtn.click();
  const flyStats = await page.evaluate(async () => {
    let headerMutations = 0;
    const header = document.querySelector('header');
    const obs = new MutationObserver((records) => {
      headerMutations += records.length;
    });
    if (header) obs.observe(header, { subtree: true, attributes: true, childList: true, characterData: true });

    const deltas = [];
    let last = performance.now();
    const endAt = last + 2000;
    await new Promise((resolve) => {
      function tick(now) {
        deltas.push(now - last);
        last = now;
        if (now < endAt) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
    obs.disconnect();

    const sorted = [...deltas.slice(1)].sort((a, b) => a - b);
    const sum = sorted.reduce((s, v) => s + v, 0);
    const p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
    const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
    return {
      frames: sorted.length,
      avgFps: sorted.length && sum > 0 ? Math.round((sorted.length / (sum / 1000)) * 10) / 10 : 0,
      p50FrameMs: Math.round(p50 * 10) / 10,
      p95FrameMs: Math.round(p95 * 10) / 10,
      framesOver20ms: sorted.filter((d) => d > 20).length,
      loafsDuringFly: window.__perf.loafs.length,
      headerMutations,
    };
  });
  await flyBtn.click();
  await page.waitForTimeout(150);

  // 2. 60-move SVG Elevation Profile Scrubbing
  const scrubStats = await page.evaluate(async () => {
    window.__perf.loafs = [];
    const svg = document.querySelector('[data-testid="elevation-profile-svg"]');
    if (!svg) return { found: false };
    const rect = svg.getBoundingClientRect();
    svg.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true, clientX: rect.left + 30, clientY: rect.top + 40 }));
    const t0 = performance.now();
    for (let i = 0; i < 60; i++) {
      const x = rect.left + 30 + ((rect.width - 50) * i) / 59;
      const y = rect.top + rect.height * 0.5;
      svg.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y,
        })
      );
    }
    const syncTotalMs = Math.round((performance.now() - t0) * 100) / 100;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    svg.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
    return {
      found: true,
      syncTotalMs,
      avgSyncPerMoveMs: Math.round((syncTotalMs / 60) * 1000) / 1000,
      svgChildNodes: svg.querySelectorAll('*').length,
      loafsDuringScrub: window.__perf.loafs.length,
    };
  });

  // 3. Command Center 419-Trail Scope + Sort
  await page.locator('[data-testid="open-command-center-btn"]').first().click();
  await page.locator('[data-testid="command-center-modal"]').waitFor({ state: 'visible' });
  await page.locator('[data-testid="cc-scope-all"]').click();
  await page.waitForTimeout(150);
  const commandCenterStats = await page.evaluate(async () => {
    const gainBtn = document.querySelector('[data-testid="cc-sort-gain"]');
    let sortPaintMs = null;
    if (gainBtn) {
      const t0 = performance.now();
      gainBtn.click();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      sortPaintMs = Math.round((performance.now() - t0) * 10) / 10;
    }
    const worstEvent = [...window.__perf.events].sort((a, b) => b.duration - a.duration)[0] || null;
    return {
      sortPaintMs,
      worstEvent,
    };
  });

  await browser.close();
  return {
    label,
    cpuThrottle,
    throttleNetwork,
    coldLoad,
    flyStats,
    scrubStats,
    commandCenterStats,
  };
}

const server = await ensurePreviewServer();
try {
  const unthrottled = await measureProfile({
    label: 'desktop-1x-angle',
    cpuThrottle: 1,
    throttleNetwork: false,
  });
  const throttled = await measureProfile({
    label: 'throttled-4x-12mbps-angle',
    cpuThrottle: 4,
    throttleNetwork: true,
  });

  const payload = {
    capturedAt: new Date().toISOString(),
    unthrottled,
    throttled,
  };

  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  fs.writeFileSync(LATEST_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  if (saveBaseline) {
    fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(`Saved baseline benchmark to ${BASELINE_PATH}\n`);
  }

  if (fs.existsSync(BASELINE_PATH)) {
    const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
    console.log('### Performance Benchmark Comparison\n');
    console.log(formatComparisonMarkdown(baseline, payload));
    console.log('');
  } else {
    console.log(JSON.stringify(payload, null, 2));
  }

  if (assertBudgets) {
    const check = evaluatePerfBudgets(
      {
        desktopLcpMs: unthrottled.coldLoad.lcpMs,
        desktopCls: unthrottled.coldLoad.cls,
        flyAvgFps: unthrottled.flyStats.avgFps,
        svgChildNodes: unthrottled.scrubStats.svgChildNodes,
      },
      {
        maxDesktopLcpMs: 900,
        maxDesktopCls: 0.05,
        minFlyAvgFps: 30,
        maxSvgChildNodes: 60,
      }
    );
    if (!check.passed) {
      console.error('Performance budget violations:\n- ' + check.failures.join('\n- '));
      process.exitCode = 1;
    } else {
      console.log('All performance budgets passed.');
    }
  }
} finally {
  await server.stop();
}
