import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { REQUIRED_SECTOR_IDS, validateBuiltArtifacts } from '../scripts/pipeline/validate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DATA = path.join(ROOT, 'public', 'data');
const BASELINE_PATH = path.join(ROOT, '.cache', 'refactor-baseline.json');

const GUIDE_KEYS = [
  'MONTH_LABELS',
  'COUNTY_SEASON_NOTE_2026',
  'CROSS_CORRIDOR_KPIS',
  'PRE_TRIP_CHECKLIST_2026',
  'CROSS_BORDER_COMPARISON_ROWS',
  'OPERATIONAL_CONDITIONS_2026',
  'SEASONAL_ACCESS_CALENDAR',
  'CORRIDOR_BENCHMARK_ROUTES',
  'MASTER_ZONE_REFERENCE',
  'MICA_PEAK_SUBTRAILS',
  'BOUNDARY_REALITIES',
  'NORTH_IDAHO_SUBTRAILS',
  'SOUTHWEST_TRANSECTS_AND_SUBTRAILS',
  'SOUTHWEST_AGENCY_SPLITS',
  'SOUTH_HILL_VALLEY_SUBTRAILS',
];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function loadSectorsMetaExports() {
  const metaPath = path.join(ROOT, 'src', 'data', 'sectorsMeta.ts');
  const tsSource = fs.readFileSync(metaPath, 'utf8');
  const js = ts.transpileModule(tsSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const mod = { exports: {} };
  const sandbox = vm.createContext({ exports: mod.exports, module: mod });
  vm.runInContext(js, sandbox);
  return mod.exports;
}

test('tiered GeoJSON trail outputs match baseline counts, IDs, and hero metrics', () => {
  const baseline = readJson(BASELINE_PATH);
  const featured = readJson(path.join(PUBLIC_DATA, 'spokane-featured.geojson'));
  const network = readJson(path.join(PUBLIC_DATA, 'spokane-network.geojson'));

  assert.equal(featured.type, 'FeatureCollection');
  assert.equal(network.type, 'FeatureCollection');
  assert.equal(featured.features.length, baseline.counts.featuredHeroTrails);
  assert.equal(network.features.length, baseline.counts.nonHeroTrails);
  assert.equal(featured.features.length + network.features.length, baseline.counts.totalTrails);

  assert.ok(featured.features.every((f) => f.properties?.hero === true));
  assert.ok(network.features.every((f) => f.properties?.hero === false));

  const featuredIds = new Set(featured.features.map((f) => f.properties?.id ?? f.id));
  const networkIds = new Set(network.features.map((f) => f.properties?.id ?? f.id));
  for (const id of featuredIds) {
    assert.ok(!networkIds.has(id), `Overlapping trail ID between featured and network: ${id}`);
  }

  const featuredById = new Map(featured.features.map((f) => [f.properties.id, f]));
  for (const expected of baseline.heroTrails) {
    const actual = featuredById.get(expected.id);
    assert.ok(actual, `Missing baseline hero trail: ${expected.id}`);
    assert.equal(actual.properties.trailhead_id, expected.trailhead_id);
    assert.ok(
      Math.abs(actual.properties.length_mi - expected.length_mi) <= 0.01,
      `${expected.id} length_mi ${actual.properties.length_mi} !== ${expected.length_mi}`
    );
    assert.ok(
      Math.abs(actual.properties.elevation_gain_ft - expected.elevation_gain_ft) <= 2,
      `${expected.id} elevation_gain_ft ${actual.properties.elevation_gain_ft} !== ${expected.elevation_gain_ft}`
    );
  }

  const expectedNonHeroSet = new Set(baseline.nonHeroTrailIds);
  assert.equal(networkIds.size, expectedNonHeroSet.size);
  for (const id of expectedNonHeroSet) {
    assert.ok(networkIds.has(id), `Missing baseline non-hero trail: ${id}`);
  }
});

test('spokane-trailheads.json, spokane-private-trails.geojson, and spokane-landmarks.geojson match baseline', () => {
  const baseline = readJson(BASELINE_PATH);
  const trailheads = readJson(path.join(PUBLIC_DATA, 'spokane-trailheads.json'));
  const privateGeo = readJson(path.join(PUBLIC_DATA, 'spokane-private-trails.geojson'));
  const landmarksGeo = readJson(path.join(PUBLIC_DATA, 'spokane-landmarks.geojson'));

  assert.equal(trailheads.length, baseline.counts.trailheads);
  const validAreaIds = new Set(REQUIRED_SECTOR_IDS);
  const webcamIds = new Set();
  const actualThIds = new Set();
  for (const th of trailheads) {
    assert.ok(validAreaIds.has(th.area_id), `Trailhead ${th.id} has invalid area_id "${th.area_id}"`);
    actualThIds.add(th.id);
    for (const cam of th.webcams || []) {
      assert.ok(!webcamIds.has(cam.id), `Duplicate webcam ID: ${cam.id}`);
      webcamIds.add(cam.id);
    }
  }
  assert.deepEqual([...actualThIds].sort(), [...baseline.trailheadIds].sort());
  assert.equal(webcamIds.size, baseline.counts.webcams);
  assert.deepEqual([...webcamIds].sort(), [...baseline.webcamIds].sort());

  assert.equal(privateGeo.features.length, baseline.counts.privateWays);
  const actualPrivIds = privateGeo.features.map((f) => f.properties?.id ?? f.id).sort();
  assert.deepEqual(actualPrivIds, [...baseline.privateFeatureIds].sort());

  assert.equal(landmarksGeo.features.length, baseline.counts.landmarks);
  for (const feat of landmarksGeo.features) {
    assert.equal(feat.type, 'Feature');
    assert.equal(feat.geometry?.type, 'Point');
    assert.equal(feat.geometry.coordinates.length, 2);
    assert.ok(Number.isFinite(feat.geometry.coordinates[0]) && Number.isFinite(feat.geometry.coordinates[1]));
  }
  assert.deepEqual(
    landmarksGeo.features.map((f) => f.properties.title),
    baseline.landmarkTitles
  );
});

test('spokane-guide.json and src/data/sectorsMeta.ts match baseline counts and validator passes', () => {
  const baseline = readJson(BASELINE_PATH);
  const guide = readJson(path.join(PUBLIC_DATA, 'spokane-guide.json'));

  assert.deepEqual(Object.keys(guide).sort(), [...GUIDE_KEYS].sort());
  assert.equal(guide.CORRIDOR_BENCHMARK_ROUTES.length, 42);
  assert.equal(guide.MASTER_ZONE_REFERENCE.length, 58);
  assert.equal(guide.SEASONAL_ACCESS_CALENDAR.length, 19);
  for (const [key, expectedCount] of Object.entries(baseline.counts.guide)) {
    assert.equal(guide[key].length, expectedCount, `Guide key ${key} count mismatch`);
  }

  const meta = loadSectorsMetaExports();
  assert.equal(meta.SOUTH_HILL_AREAS.length, baseline.counts.southHillAreas);
  assert.equal(meta.QUICK_JUMP_PRESETS.length, baseline.counts.quickJumpPresets);
  assert.equal(meta.ADDRESS_PRESETS.length, baseline.counts.addressPresets);
  assert.equal(meta.SPOKANE_LOCAL_PLACES.length, baseline.counts.localPlaces);
  assert.ok(meta.DEFAULT_ORIGIN && typeof meta.DEFAULT_ORIGIN.label === 'string');
  assert.ok(meta.TRAILHEAD_AREA_MAP && typeof meta.TRAILHEAD_AREA_MAP === 'object');
  for (const thId of baseline.trailheadIds) {
    assert.ok(
      REQUIRED_SECTOR_IDS.includes(meta.TRAILHEAD_AREA_MAP[thId]),
      `TRAILHEAD_AREA_MAP missing valid sector for ${thId}`
    );
  }

  const validation = validateBuiltArtifacts(ROOT);
  assert.deepEqual(validation.errors, []);
});
