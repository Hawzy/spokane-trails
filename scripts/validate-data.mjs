import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateBuiltArtifacts, validateRegistry } from './pipeline/validate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function main() {
  const startMs = Date.now();
  const forceBuilt = process.argv.includes('--built');
  const featuredPath = path.join(ROOT_DIR, 'public', 'data', 'spokane-featured.geojson');
  const hasBuiltArtifacts = fs.existsSync(featuredPath);

  const registryResult = validateRegistry(ROOT_DIR);
  const allErrors = [...registryResult.errors];

  let builtResult = null;
  if (forceBuilt || hasBuiltArtifacts) {
    builtResult = validateBuiltArtifacts(ROOT_DIR);
    allErrors.push(...builtResult.errors);
  }

  const elapsedMs = Date.now() - startMs;

  if (allErrors.length > 0) {
    console.error(`validate:data FAILED (${allErrors.length} error${allErrors.length === 1 ? '' : 's'} in ${elapsedMs} ms):`);
    for (const err of allErrors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  const s = registryResult.stats;
  console.log(
    `✓ Registry valid (${elapsedMs} ms): ${s.sectors} sectors, ${s.trailheads} trailheads, ${s.curatedTrails} curated trails (${s.featuredCuratedTrails} hero / ${s.nonHeroCuratedTrails} non-hero), ${s.webcams} webcams, ${s.quickJumps} quickJumps, ${s.landmarks} landmarks, ${s.privateTrails} manual private ways, ${s.benchmarks} benchmarks, ${s.zones} zone rows, ${s.calendarRows} calendar rows`
  );
  if (builtResult) {
    const b = builtResult.stats;
    console.log(
      `✓ Built artifacts valid: ${b.featuredTrails} featured + ${b.networkTrails} network = ${b.totalTrails} trails, ${b.trailheads} trailheads, ${b.webcams} webcams, ${b.privateTrails} private ways, ${b.landmarks} landmarks`
    );
  } else {
    console.log('ℹ Built tiered artifacts (public/data/spokane-featured.geojson) not present yet — skipped built check.');
  }
}

main();
