import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const PORT = 4173;
const TARGET_URL = `http://localhost:${PORT}/`;
const RESULTS_DIR = path.resolve(process.cwd(), 'perf-results');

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
  if (await isPortListening(PORT)) return { stop: async () => {} };
  const viteBin = path.resolve(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
  const child = spawn(process.execPath, [viteBin, 'preview', '--port', String(PORT), '--strictPort'], {
    stdio: 'ignore',
  });
  for (let i = 0; i < 40; i++) {
    if (await isPortListening(PORT)) {
      return { stop: async () => child.kill() };
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  child.kill();
  throw new Error(`Timed out waiting for vite preview on port ${PORT}`);
}

fs.mkdirSync(RESULTS_DIR, { recursive: true });
const outBase = path.join(RESULTS_DIR, 'lighthouse-desktop');

const server = await ensurePreviewServer();
try {
  const cmdLine = [
    'npx',
    '-y',
    'lighthouse',
    TARGET_URL,
    '--preset=desktop',
    '--only-categories=performance',
    '--output=json',
    '--output=html',
    `--output-path="${outBase}"`,
    '--chrome-flags="--headless=new --enable-webgl --ignore-gpu-blocklist --use-gl=angle"',
    '--quiet',
  ].join(' ');
  await new Promise((resolve, reject) => {
    const proc = spawn(cmdLine, { stdio: 'inherit', shell: true });
    proc.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Lighthouse exited with code ${code}`));
    });
  });

  const reportPath = `${outBase}.report.json`;
  if (fs.existsSync(reportPath)) {
    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
    const score = Math.round((report.categories?.performance?.score || 0) * 100);
    const audits = report.audits || {};
    console.log(`\nLighthouse Desktop Performance Score: ${score}/100`);
    for (const id of [
      'first-contentful-paint',
      'largest-contentful-paint',
      'total-blocking-time',
      'cumulative-layout-shift',
      'speed-index',
    ]) {
      if (audits[id]) {
        console.log(`- ${audits[id].title}: ${audits[id].displayValue}`);
      }
    }
  }
} finally {
  await server.stop();
}
