import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const DATA_DIR = path.join(DIST_DIR, 'data');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

function sizeStats(filePath) {
  const buf = fs.readFileSync(filePath);
  const gzipBuf = zlib.gzipSync(buf, { level: 9 });
  return {
    rawKB: Math.round((buf.byteLength / 1024) * 100) / 100,
    gzipKB: Math.round((gzipBuf.byteLength / 1024) * 100) / 100,
  };
}

if (!fs.existsSync(INDEX_HTML)) {
  console.error('dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

const html = fs.readFileSync(INDEX_HTML, 'utf8');
const initialRefs = new Set();
for (const match of html.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+)"/g)) {
  initialRefs.add(match[1].replace(/^assets\//, ''));
}

const assetFiles = fs.existsSync(ASSETS_DIR) ? fs.readdirSync(ASSETS_DIR).sort() : [];
const dataFiles = fs.existsSync(DATA_DIR) ? fs.readdirSync(DATA_DIR).sort() : [];

const assets = assetFiles.map((file) => {
  const stats = sizeStats(path.join(ASSETS_DIR, file));
  return {
    file,
    initialHtmlRef: initialRefs.has(file),
    ...stats,
  };
});

const data = dataFiles.map((file) => {
  const stats = sizeStats(path.join(DATA_DIR, file));
  return { file, ...stats };
});

const entryJsGzipKB =
  Math.round(
    assets
      .filter((a) => a.initialHtmlRef && a.file.endsWith('.js'))
      .reduce((s, a) => s + a.gzipKB, 0) * 100
  ) / 100;

console.log('### Production Bundle & Data Size Report\n');
console.log('| Asset | In Initial HTML | Raw (KB) | Gzip (KB) |');
console.log('| :--- | :---: | :---: | :---: |');
for (const a of assets) {
  console.log(`| \`assets/${a.file}\` | ${a.initialHtmlRef ? 'Yes' : 'Lazy'} | ${a.rawKB} | ${a.gzipKB} |`);
}
for (const d of data) {
  const tier =
    d.file.includes('featured') || d.file.includes('trailheads') || d.file.includes('landmarks')
      ? 'Stage 1'
      : d.file.includes('guide')
      ? 'On-Demand'
      : 'Stage 2';
  console.log(`| \`data/${d.file}\` | ${tier} | ${d.rawKB} | ${d.gzipKB} |`);
}
console.log(`\nInitial HTML-referenced JS Gzip Total: **${entryJsGzipKB} KB**`);
