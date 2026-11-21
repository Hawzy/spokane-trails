import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent } from './pipeline/load-content.mjs';
import { elevateCoordinates } from './pipeline/dem.mjs';
import {
  buildHumanTrailDescription,
  computeTrailMetrics,
  densifyCoordinates,
  hydrateWaypoints,
  sampleCoordinates,
} from './pipeline/metrics.mjs';
import {
  buildPublicOsmTrailGroups,
  extractPrivateOsmWays,
  loadAllOsmElements,
  stitchNamedCorridorWestToEast,
  stitchOsmWayChain,
} from './pipeline/osm.mjs';
import { emitArtifacts } from './pipeline/emit.mjs';
import { validateBuiltArtifacts } from './pipeline/validate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(ROOT_DIR, '.cache');
const DEM_DIR = path.join(CACHE_DIR, 'terrarium');

const MID_SOUTH_BLUFF_RE =
  /^(ponderosa|murungu|balsamroot|high drive trail|creekside loop|connector)/i;

async function buildCuratedFeature(hero, rawElements, osmById) {
  const osmStitched = hero.dynamicOsmByName
    ? stitchNamedCorridorWestToEast(hero.dynamicOsmByName, rawElements)
    : stitchOsmWayChain(hero.osmWayIds, osmById, hero.coordinates?.[0]);
  const base2D = osmStitched || hero.coordinates;
  const sampled2D = sampleCoordinates(densifyCoordinates(base2D, 28), 180);
  const coords3D = await elevateCoordinates(sampled2D, 14, { cacheDir: DEM_DIR });
  const metrics = computeTrailMetrics(coords3D);
  if (hero.id === 'rocket-gulch') {
    metrics.difficulty = 'Steep / Tech';
  }

  return {
    type: 'Feature',
    id: hero.id,
    properties: {
      id: hero.id,
      name: hero.name,
      zone: hero.zone,
      trailhead_id: hero.trailhead_id,
      hero: hero.hero,
      surface: hero.surface,
      description: hero.description,
      insider_tip: hero.insider_tip,
      waypoints: hydrateWaypoints(hero.rawWaypoints, coords3D),
      source: osmStitched
        ? 'OpenStreetMap Surveyed GPS + USGS 3DEP 3D DEM'
        : 'Conservation GIS + USGS 3DEP 3D DEM',
      ...metrics,
    },
    geometry: {
      type: 'LineString',
      coordinates: coords3D,
    },
  };
}

async function buildOsmFeature(group, id) {
  group.segments.sort((a, b) => b.length - a.length);
  const sampled2D = sampleCoordinates(densifyCoordinates(group.segments[0], 35), 90);
  const coords3D = await elevateCoordinates(sampled2D, 14, { cacheDir: DEM_DIR });
  const metrics = computeTrailMetrics(coords3D);
  const inMidSouthBluff =
    group.zone === 'South Hill / High Drive Bluff' && MID_SOUTH_BLUFF_RE.test(group.name);
  const baseDesc = buildHumanTrailDescription(group.name, group.zone, metrics, group.surface);

  return {
    type: 'Feature',
    id,
    properties: {
      id,
      name: group.name,
      zone: group.zone,
      trailhead_id: group.trailhead_id,
      hero: false,
      is_connector: inMidSouthBluff,
      surface: group.surface,
      description: inMidSouthBluff
        ? `${baseDesc} Mid-bluff singletrack accessed via Rocket Gulch’s 85 Box-Steps (43rd & Hatch) or flat W High Drive pullouts north of Bernard St (no public access from private S St. Andrews Ln above).`
        : baseDesc,
      waypoints: [],
      source: 'OSM + AWS Terrarium 3D DEM',
      ...metrics,
    },
    geometry: {
      type: 'LineString',
      coordinates: coords3D,
    },
  };
}

async function buildTrails() {
  console.log('=== Spokane Bluff & Basin 3D Trail Pipeline (Modular V4 + z14 DEM) ===');
  const content = loadContent(ROOT_DIR);
  const { rawElements, osmById } = await loadAllOsmElements(CACHE_DIR);

  const featuredFeatures = [];
  const networkFeatures = [];
  const usedIds = new Set();

  for (const hero of content.curatedTrails) {
    const feature = await buildCuratedFeature(hero, rawElements, osmById);
    usedIds.add(hero.id);
    if (hero.hero) {
      featuredFeatures.push(feature);
    } else {
      networkFeatures.push(feature);
    }
  }

  const osmGroups = buildPublicOsmTrailGroups(
    rawElements,
    content.osmNamingSectors,
    content.classificationRules,
    content.osmZoneFallback
  );

  let osmAddedCount = 0;
  for (const group of osmGroups) {
    const slug = group.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const id = usedIds.has(slug) ? `${slug}-${osmAddedCount + 1}` : slug;
    usedIds.add(id);
    networkFeatures.push(await buildOsmFeature(group, id));
    osmAddedCount++;
  }

  const privateFeatures = extractPrivateOsmWays(
    rawElements,
    content.classificationRules,
    content.osmZoneFallback,
    content.manualPrivateTrails
  );

  const sizes = emitArtifacts(ROOT_DIR, {
    featuredFeatures,
    networkFeatures,
    privateFeatures,
    ...content,
  });

  const validation = validateBuiltArtifacts(ROOT_DIR);
  if (validation.errors.length > 0) {
    throw new Error(`Built artifact validation failed:\n  - ${validation.errors.join('\n  - ')}`);
  }

  const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
  console.log(`✓ Wrote ${featuredFeatures.length} featured trails (${kb(sizes.featured)}) to public/data/spokane-featured.geojson`);
  console.log(`✓ Wrote ${networkFeatures.length} network trails (${kb(sizes.network)}) to public/data/spokane-network.geojson`);
  console.log(`✓ Wrote ${privateFeatures.length} private ways (${kb(sizes.privateTrails)}) to public/data/spokane-private-trails.geojson`);
  console.log(`✓ Wrote ${content.trailheads.length} trailheads (${kb(sizes.trailheads)}), ${content.landmarks.length} landmarks (${kb(sizes.landmarks)}), guide (${kb(sizes.guide)}), sectorsMeta (${kb(sizes.sectorsMeta)})`);
}

buildTrails().catch((err) => {
  console.error('Pipeline failed:', err);
  process.exit(1);
});
