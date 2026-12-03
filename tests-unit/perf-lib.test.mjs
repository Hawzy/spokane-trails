import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePercentDelta,
  evaluatePerfBudgets,
  formatComparisonMarkdown,
} from '../scripts/perf-lib.mjs';

test('computePercentDelta calculates signed percentage change and handles zero baselines', () => {
  assert.equal(computePercentDelta(1000, 400), -60);
  assert.equal(computePercentDelta(50, 60), 20);
  assert.equal(computePercentDelta(0, 0), 0);
  assert.equal(computePercentDelta(0, 10), null);
});

test('evaluatePerfBudgets passes within thresholds and reports violations cleanly', () => {
  const passingMetrics = {
    entryJsGzipKB: 95,
    desktopLcpMs: 420,
    desktopCls: 0.001,
    flyAvgFps: 56,
    svgChildNodes: 28,
  };
  const ok = evaluatePerfBudgets(passingMetrics, {
    maxEntryJsGzipKB: 120,
    maxDesktopLcpMs: 900,
    maxDesktopCls: 0.05,
    minFlyAvgFps: 30,
    maxSvgChildNodes: 60,
  });
  assert.equal(ok.passed, true);
  assert.deepEqual(ok.failures, []);

  const failing = evaluatePerfBudgets(
    {
      entryJsGzipKB: 310,
      desktopLcpMs: 1280,
      desktopCls: 0.12,
      flyAvgFps: 18,
      svgChildNodes: 173,
    },
    {
      maxEntryJsGzipKB: 120,
      maxDesktopLcpMs: 900,
      maxDesktopCls: 0.05,
      minFlyAvgFps: 30,
      maxSvgChildNodes: 60,
    }
  );
  assert.equal(failing.passed, false);
  assert.equal(failing.failures.length, 5);
});

test('formatComparisonMarkdown renders readable before/after markdown rows', () => {
  const md = formatComparisonMarkdown(
    {
      unthrottled: {
        coldLoad: { lcpMs: 1276, stage1StartMs: 189.2, cls: 0.0006 },
        flyStats: { avgFps: 42.5, p95FrameMs: 28.4 },
        scrubStats: { syncTotalMs: 4.2, svgChildNodes: 173 },
      },
      throttled: {
        coldLoad: { lcpMs: 2100, stage1StartMs: 450 },
      },
    },
    {
      unthrottled: {
        coldLoad: { lcpMs: 380, stage1StartMs: 14.5, cls: 0.0006 },
        flyStats: { avgFps: 59.8, p95FrameMs: 17.1 },
        scrubStats: { syncTotalMs: 0.8, svgChildNodes: 24 },
      },
      throttled: {
        coldLoad: { lcpMs: 790, stage1StartMs: 32 },
      },
    }
  );
  assert.match(md, /Desktop LCP/);
  assert.match(md, /1276/);
  assert.match(md, /380/);
  assert.match(md, /-70\.2%/);
});
