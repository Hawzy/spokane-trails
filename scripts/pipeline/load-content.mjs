import fs from 'node:fs';
import path from 'node:path';
import { REQUIRED_SECTOR_IDS, validateRegistry } from './validate.mjs';

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function stripOrder({ order: _order, ...rest }) {
  return rest;
}

/**
 * Loads and normalizes the single-source JSON registry under `data/`.
 * Validates registry consistency before returning normalized pipeline inputs.
 *
 * @param {string} rootDir
 */
export function loadContent(rootDir) {
  const { errors } = validateRegistry(rootDir);
  if (errors.length > 0) {
    throw new Error(`Registry validation failed:\n  - ${errors.join('\n  - ')}`);
  }

  const sectorDocs = REQUIRED_SECTOR_IDS.map((sectorId) =>
    readJson(path.join(rootDir, 'data', 'sectors', `${sectorId}.json`))
  );

  const sectors = sectorDocs.map((doc) => ({
    id: doc.sector.id,
    shortLabel: doc.sector.shortLabel,
    label: doc.sector.label,
    compassHint: doc.sector.compassHint,
    summary: doc.sector.summary,
  }));

  const quickJumps = sectorDocs
    .flatMap((doc) => doc.sector.quickJumps || [])
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(stripOrder);

  const trailheads = sectorDocs.flatMap((doc) =>
    (doc.trailheads || []).map((th) => ({
      ...th,
      area_id: doc.sector.id,
    }))
  );

  const trailheadAreaMap = Object.fromEntries(
    trailheads.map((th) => [th.id, th.area_id])
  );

  const curatedTrails = sectorDocs
    .flatMap((doc) => doc.curatedTrails || [])
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(stripOrder);

  const landmarks = sectorDocs
    .flatMap((doc) => doc.landmarks || [])
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(({ type, properties, geometry }) => ({ type, properties, geometry }));

  const classificationRules = sectorDocs
    .flatMap((doc) => doc.zoneClassification?.rules || [])
    .sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));

  const fallbackDoc = sectorDocs.find((doc) => doc.zoneClassification?.osmZoneFallback);
  const osmZoneFallback = fallbackDoc?.zoneClassification?.osmZoneFallback ?? {
    zone: 'South Hill / High Drive Bluff',
    trailhead_id: 'rocket-gulch-market',
  };

  const hubs = readJson(path.join(rootDir, 'data', 'hubs.json'));
  const osmNamingSectors = readJson(path.join(rootDir, 'data', 'osm-naming-sectors.json'));
  const privateRaw = readJson(path.join(rootDir, 'data', 'private-trails.json'));
  const manualPrivateTrails = Array.isArray(privateRaw) ? privateRaw : privateRaw.features || [];

  const overview = readJson(path.join(rootDir, 'data', 'guide', 'overview.json'));
  const benchmarks = readJson(path.join(rootDir, 'data', 'guide', 'benchmarks.json'));
  const zones = readJson(path.join(rootDir, 'data', 'guide', 'zones.json'));
  const guide = {
    ...overview,
    ...benchmarks,
    ...zones,
  };

  return {
    sectors,
    quickJumps,
    trailheads,
    trailheadAreaMap,
    curatedTrails,
    landmarks,
    classificationRules,
    osmZoneFallback,
    hubs,
    osmNamingSectors,
    manualPrivateTrails,
    guide,
  };
}
