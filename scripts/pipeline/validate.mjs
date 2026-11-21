import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

export const REQUIRED_SECTOR_IDS = [
  'south_hill_core',
  'dishman_tower_east',
  'valley_saltese_liberty',
  'mica_freeman_palouse',
  'west_rim_fishlake',
  'scablands_turnbull_sw',
  'north_basin_mt_spokane',
  'idaho_stateline_cda',
];

const SYNTHETIC_NUMBER_TOKEN_RE = /#\d+/;
const ZONE_RULE_NUMERIC_PREDICATE_KEYS = [
  'minLat',
  'minLatExclusive',
  'maxLat',
  'maxLatExclusive',
  'minLng',
  'minLngExclusive',
  'maxLng',
  'maxLngExclusive',
];

function hasValidZoneRulePredicate(pred) {
  if (!pred || typeof pred !== 'object') return false;
  let conditionCount = 0;

  for (const key of ZONE_RULE_NUMERIC_PREDICATE_KEYS) {
    if (pred[key] !== undefined) {
      if (typeof pred[key] !== 'number' || !Number.isFinite(pred[key])) return false;
      conditionCount++;
    }
  }

  if (pred.nameIncludes !== undefined) {
    if (
      !Array.isArray(pred.nameIncludes) ||
      pred.nameIncludes.length === 0 ||
      !pred.nameIncludes.every(isNonEmptyString)
    ) {
      return false;
    }
    conditionCount++;
  }

  if (pred.maxDistMetersFrom !== undefined) {
    const distPred = pred.maxDistMetersFrom;
    if (
      !distPred ||
      typeof distPred !== 'object' ||
      !isFiniteLngLat(distPred.center) ||
      typeof distPred.metersExclusive !== 'number' ||
      !Number.isFinite(distPred.metersExclusive) ||
      distPred.metersExclusive <= 0
    ) {
      return false;
    }
    conditionCount++;
  }

  for (const compositeKey of ['allOf', 'anyOf']) {
    if (pred[compositeKey] !== undefined) {
      if (
        !Array.isArray(pred[compositeKey]) ||
        pred[compositeKey].length === 0 ||
        !pred[compositeKey].every(hasValidZoneRulePredicate)
      ) {
        return false;
      }
      conditionCount++;
    }
  }

  return conditionCount > 0;
}

function readJsonSafe(filePath, label, errors) {
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing required file: ${label} (${filePath})`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${label}: ${err.message}`);
    return null;
  }
}

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function isFiniteLngLat(coord) {
  return (
    Array.isArray(coord) &&
    coord.length >= 2 &&
    typeof coord[0] === 'number' &&
    typeof coord[1] === 'number' &&
    Number.isFinite(coord[0]) &&
    Number.isFinite(coord[1])
  );
}

function isFiniteCoord3D(coord) {
  return (
    isFiniteLngLat(coord) &&
    coord.length >= 3 &&
    typeof coord[2] === 'number' &&
    Number.isFinite(coord[2])
  );
}

function validateLineCoordinates(coords, label, require3D, errors) {
  if (!Array.isArray(coords) || coords.length < 2) {
    errors.push(`${label}: geometry.coordinates must contain at least 2 vertices`);
    return;
  }
  const checker = require3D ? isFiniteCoord3D : isFiniteLngLat;
  for (let i = 0; i < coords.length; i++) {
    if (!checker(coords[i])) {
      errors.push(`${label}: invalid coordinate vertex at index ${i}`);
      return;
    }
  }
}

function registerUniqueId(seenSet, id, kind, contextLabel, errors) {
  if (!isNonEmptyString(id)) {
    errors.push(`${contextLabel}: missing non-empty ${kind} id`);
    return false;
  }
  if (seenSet.has(id)) {
    errors.push(`Duplicate ${kind} id "${id}" found in ${contextLabel}`);
    return false;
  }
  seenSet.add(id);
  return true;
}

function validateOriginLocation(loc, label, errors) {
  if (!loc || typeof loc !== 'object') {
    errors.push(`${label}: must be an object`);
    return;
  }
  if (!isNonEmptyString(loc.label) || !isNonEmptyString(loc.sublabel)) {
    errors.push(`${label}: missing label or sublabel`);
  }
  if (
    typeof loc.lng !== 'number' ||
    typeof loc.lat !== 'number' ||
    !Number.isFinite(loc.lng) ||
    !Number.isFinite(loc.lat)
  ) {
    errors.push(`${label}: invalid finite lng/lat coordinates`);
  }
}

function validateGuideArray(obj, key, fileLabel, errors, requireUniqueId = true) {
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj[key])) {
    errors.push(`${fileLabel}: missing array "${key}"`);
    return [];
  }
  if (requireUniqueId) {
    const seen = new Set();
    for (let i = 0; i < obj[key].length; i++) {
      const row = obj[key][i];
      registerUniqueId(seen, row?.id, `${key} entry`, `${fileLabel}[${i}]`, errors);
    }
  }
  return obj[key];
}

function validateGuideCrossRefs(
  guideCollections,
  trailIds,
  trailheadIds,
  errors,
  { requireCalendarTrail = true } = {}
) {
  for (const row of guideCollections.benchmarks) {
    if (!isNonEmptyString(row.trailId) || !trailIds.has(row.trailId)) {
      errors.push(`Benchmark "${row.id}" references unknown trailId "${row.trailId}"`);
    }
    if (!isNonEmptyString(row.trailheadId) || !trailheadIds.has(row.trailheadId)) {
      errors.push(`Benchmark "${row.id}" references unknown trailheadId "${row.trailheadId}"`);
    }
  }

  for (const row of guideCollections.calendar) {
    if (requireCalendarTrail && (!isNonEmptyString(row.trailId) || !trailIds.has(row.trailId))) {
      errors.push(`Seasonal calendar "${row.id}" references unknown trailId "${row.trailId}"`);
    } else if (!requireCalendarTrail && row.trailId && !trailIds.has(row.trailId)) {
      errors.push(`Seasonal calendar "${row.id}" references unknown trailId "${row.trailId}"`);
    }
    if (requireCalendarTrail && (!isNonEmptyString(row.trailheadId) || !trailheadIds.has(row.trailheadId))) {
      errors.push(`Seasonal calendar "${row.id}" references unknown trailheadId "${row.trailheadId}"`);
    } else if (!requireCalendarTrail && row.trailheadId && !trailheadIds.has(row.trailheadId)) {
      errors.push(`Seasonal calendar "${row.id}" references unknown trailheadId "${row.trailheadId}"`);
    }
  }

  for (const [label, rows] of [
    ['Master zone row', guideCollections.zones],
    ['Mica subtrail', guideCollections.micaSub],
    ['Boundary reality', guideCollections.boundaries],
    ['North Idaho subtrail', guideCollections.northIdSub],
    ['Southwest subtrail', guideCollections.swSub],
    ['South Hill/Valley subtrail', guideCollections.shValleySub],
  ]) {
    for (const row of rows) {
      if (row.trailId && !trailIds.has(row.trailId)) {
        errors.push(`${label} "${row.id}" references unknown trailId "${row.trailId}"`);
      }
      if (row.trailheadId && !trailheadIds.has(row.trailheadId)) {
        errors.push(`${label} "${row.id}" references unknown trailheadId "${row.trailheadId}"`);
      }
    }
  }
}

function loadRegistrySectors(rootDir, errors) {
  const sectorsDir = path.join(rootDir, 'data', 'sectors');
  if (fs.existsSync(sectorsDir)) {
    const allowedFiles = new Set(REQUIRED_SECTOR_IDS.map((id) => `${id}.json`));
    for (const entry of fs.readdirSync(sectorsDir)) {
      if (entry.endsWith('.json') && !allowedFiles.has(entry)) {
        errors.push(`Unexpected extra sector file in data/sectors/: ${entry}`);
      }
    }
  }
  const sectorDocs = [];
  for (const sectorId of REQUIRED_SECTOR_IDS) {
    const relPath = path.join('data', 'sectors', `${sectorId}.json`);
    const doc = readJsonSafe(path.join(rootDir, relPath), relPath, errors);
    if (doc) {
      sectorDocs.push({ sectorId, relPath, doc });
    }
  }
  return sectorDocs;
}

function parseSectorsMetaTs(filePath, errors) {
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing generated metadata module: ${filePath}`);
    return null;
  }
  try {
    const tsSource = fs.readFileSync(filePath, 'utf8');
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
  } catch (err) {
    errors.push(`Failed to evaluate src/data/sectorsMeta.ts: ${err.message}`);
    return null;
  }
}

/**
 * Validates all source files in `data/` (sectors, hubs, guide, osm naming, private trails).
 * Runs completely offline without requiring built `public/data/` outputs.
 *
 * @param {string} rootDir
 * @returns {{ errors: string[], stats: Record<string, number> }}
 */
export function validateRegistry(rootDir) {
  const errors = [];
  const trailheadIds = new Set();
  const curatedTrailIds = new Set();
  const webcamIds = new Set();
  const quickJumpIds = new Set();

  let featuredCuratedTrails = 0;
  let nonHeroCuratedTrails = 0;
  let landmarkCount = 0;
  const quickJumpRefs = [];
  const curatedTrailRefs = [];
  const zoneRuleTrailheadRefs = [];
  const zoneRulePriorities = new Set();
  const osmZoneFallbackRefs = [];

  const sectorDocs = loadRegistrySectors(rootDir, errors);

  for (const { sectorId, relPath, doc } of sectorDocs) {
    if (!doc.sector || typeof doc.sector !== 'object') {
      errors.push(`${relPath}: missing "sector" object`);
    } else {
      if (doc.sector.id !== sectorId) {
        errors.push(`${relPath}: sector.id "${doc.sector.id}" does not match filename "${sectorId}"`);
      }
      for (const field of ['shortLabel', 'label', 'compassHint', 'summary']) {
        if (!isNonEmptyString(doc.sector[field])) {
          errors.push(`${relPath}: missing non-empty sector.${field}`);
        }
      }
      if (!Array.isArray(doc.sector.quickJumps)) {
        errors.push(`${relPath}: sector.quickJumps must be an array`);
      } else {
        for (let i = 0; i < doc.sector.quickJumps.length; i++) {
          const qj = doc.sector.quickJumps[i];
          const label = `${relPath} quickJumps[${i}]`;
          registerUniqueId(quickJumpIds, qj?.id, 'quickJump', label, errors);
          if (!isNonEmptyString(qj?.label) || !isNonEmptyString(qj?.shortLabel)) {
            errors.push(`${label}: missing label or shortLabel`);
          }
          quickJumpRefs.push({ label, trailId: qj?.trailId, trailheadId: qj?.trailheadId });
        }
      }
    }

    if (!Array.isArray(doc.trailheads)) {
      errors.push(`${relPath}: trailheads must be an array`);
    } else {
      for (let i = 0; i < doc.trailheads.length; i++) {
        const th = doc.trailheads[i];
        const label = `${relPath} trailheads[${i}]`;
        registerUniqueId(trailheadIds, th?.id, 'trailhead', label, errors);
        if (!isNonEmptyString(th?.name) || !isNonEmptyString(th?.zone)) {
          errors.push(`${label}: missing name or zone`);
        }
        if (th?.area_id !== sectorId) {
          errors.push(`${label}: trailhead area_id "${th?.area_id}" must equal "${sectorId}"`);
        }
        if (!isFiniteLngLat(th?.coordinates)) {
          errors.push(`${label}: invalid coordinates`);
        }
        if (th?.webcams !== undefined) {
          if (!Array.isArray(th.webcams)) {
            errors.push(`${label}: webcams must be an array`);
          } else {
            for (let w = 0; w < th.webcams.length; w++) {
              const cam = th.webcams[w];
              registerUniqueId(webcamIds, cam?.id, 'webcam', `${label} webcams[${w}]`, errors);
            }
          }
        }
      }
    }

    if (!Array.isArray(doc.curatedTrails)) {
      errors.push(`${relPath}: curatedTrails must be an array`);
    } else {
      for (let i = 0; i < doc.curatedTrails.length; i++) {
        const trail = doc.curatedTrails[i];
        const label = `${relPath} curatedTrails[${i}]`;
        registerUniqueId(curatedTrailIds, trail?.id, 'curatedTrail', label, errors);
        if (!isNonEmptyString(trail?.name) || !isNonEmptyString(trail?.zone)) {
          errors.push(`${label}: missing name or zone`);
        } else if (SYNTHETIC_NUMBER_TOKEN_RE.test(trail.name)) {
          errors.push(`${label}: synthetic "#<num>" token in name "${trail.name}"`);
        }
        if (typeof trail?.hero !== 'boolean') {
          errors.push(`${label}: hero must be boolean`);
        } else if (trail.hero) {
          featuredCuratedTrails++;
        } else {
          nonHeroCuratedTrails++;
        }
        const hasWayIds = Array.isArray(trail?.osmWayIds) && trail.osmWayIds.length > 0;
        const hasDynamicName = isNonEmptyString(trail?.dynamicOsmByName);
        if (!hasWayIds && !hasDynamicName) {
          validateLineCoordinates(trail?.coordinates, label, false, errors);
        } else if (trail?.coordinates !== undefined) {
          validateLineCoordinates(trail.coordinates, label, false, errors);
        }
        curatedTrailRefs.push({ label, trailheadId: trail?.trailhead_id });
      }
    }

    if (!Array.isArray(doc.landmarks)) {
      errors.push(`${relPath}: landmarks must be an array`);
    } else {
      for (let i = 0; i < doc.landmarks.length; i++) {
        const lm = doc.landmarks[i];
        const label = `${relPath} landmarks[${i}]`;
        landmarkCount++;
        if (lm?.type !== 'Feature' || lm?.geometry?.type !== 'Point' || !isFiniteLngLat(lm?.geometry?.coordinates)) {
          errors.push(`${label}: must be a GeoJSON Point Feature with finite [lng, lat]`);
        }
        if (
          !isNonEmptyString(lm?.properties?.title) ||
          !isNonEmptyString(lm?.properties?.subtitle) ||
          !isNonEmptyString(lm?.properties?.kind)
        ) {
          errors.push(`${label}: missing properties.title, subtitle, or kind`);
        }
      }
    }

    if (doc.zoneClassification !== undefined) {
      if (!doc.zoneClassification || typeof doc.zoneClassification !== 'object') {
        errors.push(`${relPath}: zoneClassification must be an object`);
      } else {
        if (doc.zoneClassification.rules !== undefined) {
          if (!Array.isArray(doc.zoneClassification.rules)) {
            errors.push(`${relPath}: zoneClassification.rules must be an array`);
          } else {
            for (let i = 0; i < doc.zoneClassification.rules.length; i++) {
              const rule = doc.zoneClassification.rules[i];
              const ruleLabel = `${relPath} zoneClassification.rules[${i}]`;
              if (typeof rule?.priority !== 'number' || !Number.isFinite(rule.priority)) {
                errors.push(`${ruleLabel}: missing numeric priority`);
              } else if (zoneRulePriorities.has(rule.priority)) {
                errors.push(`${ruleLabel}: duplicate priority ${rule.priority}`);
              } else {
                zoneRulePriorities.add(rule.priority);
              }
              if (!isNonEmptyString(rule?.zone)) {
                errors.push(`${ruleLabel}: missing non-empty zone`);
              }
              if (!hasValidZoneRulePredicate(rule)) {
                errors.push(
                  `${ruleLabel}: must define at least one valid predicate condition`
                );
              }
              zoneRuleTrailheadRefs.push({
                label: ruleLabel,
                trailheadId: rule?.trailhead_id,
              });
            }
          }
        }

        if (doc.zoneClassification.osmZoneFallback !== undefined) {
          const fb = doc.zoneClassification.osmZoneFallback;
          const fbLabel = `${relPath} zoneClassification.osmZoneFallback`;
          if (!fb || typeof fb !== 'object') {
            errors.push(`${fbLabel}: must be an object`);
          } else {
            if (!isNonEmptyString(fb.zone)) {
              errors.push(`${fbLabel}: missing non-empty zone`);
            }
            osmZoneFallbackRefs.push({
              relPath,
              label: fbLabel,
              trailheadId: fb.trailhead_id,
            });
          }
        }
      }
    }
  }

  if (osmZoneFallbackRefs.length > 1) {
    errors.push(
      `Multiple sectors define zoneClassification.osmZoneFallback (at most one allowed): ${osmZoneFallbackRefs
        .map((r) => r.relPath)
        .join(', ')}`
    );
  }

  for (const fbRef of osmZoneFallbackRefs) {
    if (!isNonEmptyString(fbRef.trailheadId) || !trailheadIds.has(fbRef.trailheadId)) {
      errors.push(`${fbRef.label}: unknown trailhead_id "${fbRef.trailheadId}"`);
    }
  }

  for (const ref of curatedTrailRefs) {
    if (!isNonEmptyString(ref.trailheadId) || !trailheadIds.has(ref.trailheadId)) {
      errors.push(`${ref.label}: unknown trailhead_id "${ref.trailheadId}"`);
    }
  }

  for (const ref of quickJumpRefs) {
    if (!isNonEmptyString(ref.trailheadId) || !trailheadIds.has(ref.trailheadId)) {
      errors.push(`${ref.label}: unknown trailheadId "${ref.trailheadId}"`);
    }
    if (!isNonEmptyString(ref.trailId) || !curatedTrailIds.has(ref.trailId)) {
      errors.push(`${ref.label}: unknown trailId "${ref.trailId}"`);
    }
  }

  for (const ref of zoneRuleTrailheadRefs) {
    if (!isNonEmptyString(ref.trailheadId) || !trailheadIds.has(ref.trailheadId)) {
      errors.push(`${ref.label}: unknown trailhead_id "${ref.trailheadId}"`);
    }
  }

  const hubs = readJsonSafe(path.join(rootDir, 'data', 'hubs.json'), 'data/hubs.json', errors);
  let addressPresetsCount = 0;
  let localPlacesCount = 0;
  if (hubs) {
    validateOriginLocation(hubs.defaultOrigin, 'data/hubs.json defaultOrigin', errors);
    if (!Array.isArray(hubs.addressPresets) || hubs.addressPresets.length === 0) {
      errors.push('data/hubs.json: addressPresets must be a non-empty array');
    } else {
      addressPresetsCount = hubs.addressPresets.length;
      hubs.addressPresets.forEach((p, idx) =>
        validateOriginLocation(p, `data/hubs.json addressPresets[${idx}]`, errors)
      );
      if (
        hubs.defaultOrigin &&
        (hubs.addressPresets[0]?.label !== hubs.defaultOrigin.label ||
          hubs.addressPresets[0]?.lng !== hubs.defaultOrigin.lng ||
          hubs.addressPresets[0]?.lat !== hubs.defaultOrigin.lat)
      ) {
        errors.push('data/hubs.json: addressPresets[0] must match defaultOrigin');
      }
    }
    if (!Array.isArray(hubs.localPlaces) || hubs.localPlaces.length === 0) {
      errors.push('data/hubs.json: localPlaces must be a non-empty array');
    } else {
      localPlacesCount = hubs.localPlaces.length;
      hubs.localPlaces.forEach((p, idx) =>
        validateOriginLocation(p, `data/hubs.json localPlaces[${idx}]`, errors)
      );
      const localLabels = new Set(hubs.localPlaces.map((p) => p?.label));
      for (const preset of hubs.addressPresets || []) {
        if (!localLabels.has(preset?.label)) {
          errors.push(`data/hubs.json: localPlaces missing addressPreset "${preset?.label}"`);
        }
      }
    }
  }

  const namingSectors = readJsonSafe(
    path.join(rootDir, 'data', 'osm-naming-sectors.json'),
    'data/osm-naming-sectors.json',
    errors
  );
  if (namingSectors) {
    if (!Array.isArray(namingSectors) || namingSectors.length === 0) {
      errors.push('data/osm-naming-sectors.json: must be a non-empty array');
    } else {
      namingSectors.forEach((sec, idx) => {
        if (!isFiniteLngLat(sec?.center)) {
          errors.push(`data/osm-naming-sectors.json[${idx}]: invalid center coordinates`);
        }
        if (!Array.isArray(sec?.names) || sec.names.length === 0) {
          errors.push(`data/osm-naming-sectors.json[${idx}]: names must be non-empty array`);
        } else {
          for (const n of sec.names) {
            if (!isNonEmptyString(n) || SYNTHETIC_NUMBER_TOKEN_RE.test(n)) {
              errors.push(`data/osm-naming-sectors.json[${idx}]: invalid naming string "${n}"`);
            }
          }
        }
      });
    }
  }

  const privateTrailsRaw = readJsonSafe(
    path.join(rootDir, 'data', 'private-trails.json'),
    'data/private-trails.json',
    errors
  );
  const privateTrails = Array.isArray(privateTrailsRaw)
    ? privateTrailsRaw
    : Array.isArray(privateTrailsRaw?.features)
    ? privateTrailsRaw.features
    : null;
  const privateIds = new Set();
  if (privateTrailsRaw && !privateTrails) {
    errors.push('data/private-trails.json: must be an array of GeoJSON Features');
  } else if (privateTrails) {
    privateTrails.forEach((feat, idx) => {
      const label = `data/private-trails.json[${idx}]`;
      const pid = feat?.properties?.id ?? feat?.id;
      registerUniqueId(privateIds, pid, 'privateTrail', label, errors);
      if (!isNonEmptyString(feat?.properties?.name)) {
        errors.push(`${label}: missing properties.name`);
      }
      if (feat?.geometry?.type !== 'LineString') {
        errors.push(`${label}: geometry.type must be LineString`);
      }
      validateLineCoordinates(feat?.geometry?.coordinates, label, false, errors);
    });
  }

  const overview = readJsonSafe(path.join(rootDir, 'data', 'guide', 'overview.json'), 'data/guide/overview.json', errors);
  const benchmarksDoc = readJsonSafe(
    path.join(rootDir, 'data', 'guide', 'benchmarks.json'),
    'data/guide/benchmarks.json',
    errors
  );
  const zonesDoc = readJsonSafe(path.join(rootDir, 'data', 'guide', 'zones.json'), 'data/guide/zones.json', errors);

  let calendarRows = [];
  let benchmarkRows = [];
  let zoneRows = [];

  if (overview && benchmarksDoc && zonesDoc) {
    if (!Array.isArray(overview.MONTH_LABELS) || overview.MONTH_LABELS.length !== 12) {
      errors.push('data/guide/overview.json: MONTH_LABELS must be an array of 12 labels');
    }
    if (!isNonEmptyString(overview.COUNTY_SEASON_NOTE_2026)) {
      errors.push('data/guide/overview.json: missing COUNTY_SEASON_NOTE_2026');
    }
    validateGuideArray(overview, 'CROSS_CORRIDOR_KPIS', 'data/guide/overview.json', errors);
    validateGuideArray(overview, 'PRE_TRIP_CHECKLIST_2026', 'data/guide/overview.json', errors);
    validateGuideArray(overview, 'CROSS_BORDER_COMPARISON_ROWS', 'data/guide/overview.json', errors);
    validateGuideArray(overview, 'OPERATIONAL_CONDITIONS_2026', 'data/guide/overview.json', errors);
    calendarRows = validateGuideArray(overview, 'SEASONAL_ACCESS_CALENDAR', 'data/guide/overview.json', errors);
    for (const row of calendarRows) {
      if (!Array.isArray(row?.months) || row.months.length !== 12) {
        errors.push(`Seasonal calendar "${row?.id}": months must have 12 entries`);
      }
    }

    benchmarkRows = validateGuideArray(
      benchmarksDoc,
      'CORRIDOR_BENCHMARK_ROUTES',
      'data/guide/benchmarks.json',
      errors
    );

    zoneRows = validateGuideArray(zonesDoc, 'MASTER_ZONE_REFERENCE', 'data/guide/zones.json', errors);
    const micaSub = validateGuideArray(zonesDoc, 'MICA_PEAK_SUBTRAILS', 'data/guide/zones.json', errors);
    const boundaries = validateGuideArray(zonesDoc, 'BOUNDARY_REALITIES', 'data/guide/zones.json', errors);
    const northIdSub = validateGuideArray(zonesDoc, 'NORTH_IDAHO_SUBTRAILS', 'data/guide/zones.json', errors);
    const swSub = validateGuideArray(zonesDoc, 'SOUTHWEST_TRANSECTS_AND_SUBTRAILS', 'data/guide/zones.json', errors);
    validateGuideArray(zonesDoc, 'SOUTHWEST_AGENCY_SPLITS', 'data/guide/zones.json', errors);
    const shValleySub = validateGuideArray(zonesDoc, 'SOUTH_HILL_VALLEY_SUBTRAILS', 'data/guide/zones.json', errors);

    validateGuideCrossRefs(
      {
        benchmarks: benchmarkRows,
        calendar: calendarRows,
        zones: zoneRows,
        micaSub,
        boundaries,
        northIdSub,
        swSub,
        shValleySub,
      },
      curatedTrailIds,
      trailheadIds,
      errors,
      { requireCalendarTrail: true }
    );
  }

  return {
    errors,
    stats: {
      sectors: sectorDocs.length,
      trailheads: trailheadIds.size,
      curatedTrails: curatedTrailIds.size,
      featuredCuratedTrails,
      nonHeroCuratedTrails,
      webcams: webcamIds.size,
      quickJumps: quickJumpIds.size,
      landmarks: landmarkCount,
      privateTrails: privateIds.size,
      osmNamingSectors: Array.isArray(namingSectors) ? namingSectors.length : 0,
      addressPresets: addressPresetsCount,
      localPlaces: localPlacesCount,
      benchmarks: benchmarkRows.length,
      zones: zoneRows.length,
      calendarRows: calendarRows.length,
    },
  };
}

/**
 * Validates built `public/data/*` tiered artifacts and sync with `src/data/sectorsMeta.ts`.
 *
 * @param {string} rootDir
 * @returns {{ errors: string[], stats: Record<string, number> }}
 */
export function validateBuiltArtifacts(rootDir) {
  const errors = [];

  const legacyMonolithPath = path.join(rootDir, 'public', 'data', 'spokane-trails.geojson');
  if (fs.existsSync(legacyMonolithPath)) {
    errors.push(
      `Legacy file public/data/spokane-trails.geojson must be removed (superseded by spokane-featured.geojson + spokane-network.geojson)`
    );
  }

  const featured = readJsonSafe(
    path.join(rootDir, 'public', 'data', 'spokane-featured.geojson'),
    'public/data/spokane-featured.geojson',
    errors
  );
  const network = readJsonSafe(
    path.join(rootDir, 'public', 'data', 'spokane-network.geojson'),
    'public/data/spokane-network.geojson',
    errors
  );
  const trailheads = readJsonSafe(
    path.join(rootDir, 'public', 'data', 'spokane-trailheads.json'),
    'public/data/spokane-trailheads.json',
    errors
  );
  const privateGeo = readJsonSafe(
    path.join(rootDir, 'public', 'data', 'spokane-private-trails.geojson'),
    'public/data/spokane-private-trails.geojson',
    errors
  );
  const landmarksGeo = readJsonSafe(
    path.join(rootDir, 'public', 'data', 'spokane-landmarks.geojson'),
    'public/data/spokane-landmarks.geojson',
    errors
  );
  const guideJson = readJsonSafe(
    path.join(rootDir, 'public', 'data', 'spokane-guide.json'),
    'public/data/spokane-guide.json',
    errors
  );

  const validAreaSet = new Set(REQUIRED_SECTOR_IDS);
  const builtTrailheadIds = new Set();
  const builtWebcamIds = new Set();

  if (trailheads) {
    if (!Array.isArray(trailheads)) {
      errors.push('public/data/spokane-trailheads.json: must be an array');
    } else {
      trailheads.forEach((th, idx) => {
        const label = `spokane-trailheads.json[${idx}]`;
        registerUniqueId(builtTrailheadIds, th?.id, 'trailhead', label, errors);
        if (!validAreaSet.has(th?.area_id)) {
          errors.push(`${label}: invalid or missing area_id "${th?.area_id}"`);
        }
        if (Array.isArray(th?.webcams)) {
          th.webcams.forEach((cam, cIdx) => {
            registerUniqueId(builtWebcamIds, cam?.id, 'webcam', `${label} webcams[${cIdx}]`, errors);
          });
        }
      });
    }
  }

  const builtTrailIds = new Set();
  const validateTrailCollection = (fc, expectedHero, fileLabel) => {
    if (!fc) return 0;
    if (fc.type !== 'FeatureCollection' || !Array.isArray(fc.features)) {
      errors.push(`${fileLabel}: must be a GeoJSON FeatureCollection`);
      return 0;
    }
    fc.features.forEach((feat, idx) => {
      const label = `${fileLabel}[${idx}]`;
      const props = feat?.properties;
      const tid = props?.id ?? feat?.id;
      registerUniqueId(builtTrailIds, tid, 'trail', label, errors);

      if (!isNonEmptyString(props?.name)) {
        errors.push(`${label}: missing properties.name`);
      } else if (SYNTHETIC_NUMBER_TOKEN_RE.test(props.name)) {
        errors.push(`${label}: synthetic "#<num>" token in name "${props.name}"`);
      }

      if (props?.hero !== expectedHero) {
        errors.push(`${label}: expected properties.hero === ${expectedHero}, got ${props?.hero}`);
      }

      if (!isNonEmptyString(props?.trailhead_id) || !builtTrailheadIds.has(props.trailhead_id)) {
        errors.push(`${label}: unknown trailhead_id "${props?.trailhead_id}"`);
      }

      if (feat?.geometry?.type !== 'LineString') {
        errors.push(`${label}: geometry.type must be LineString`);
      }
      validateLineCoordinates(feat?.geometry?.coordinates, label, true, errors);

      if (typeof props?.length_mi !== 'number' || !Number.isFinite(props.length_mi) || props.length_mi <= 0) {
        errors.push(`${label}: length_mi must be > 0`);
      }
      if (
        typeof props?.elevation_gain_ft !== 'number' ||
        !Number.isFinite(props.elevation_gain_ft) ||
        props.elevation_gain_ft < 0
      ) {
        errors.push(`${label}: elevation_gain_ft must be >= 0`);
      }
    });
    return fc.features.length;
  };

  const featuredCount = validateTrailCollection(featured, true, 'spokane-featured.geojson');
  const networkCount = validateTrailCollection(network, false, 'spokane-network.geojson');

  let privateCount = 0;
  if (privateGeo) {
    if (privateGeo.type !== 'FeatureCollection' || !Array.isArray(privateGeo.features)) {
      errors.push('public/data/spokane-private-trails.geojson: must be a GeoJSON FeatureCollection');
    } else {
      const privIds = new Set();
      privateGeo.features.forEach((feat, idx) => {
        const label = `spokane-private-trails.geojson[${idx}]`;
        registerUniqueId(privIds, feat?.properties?.id ?? feat?.id, 'privateTrail', label, errors);
        if (feat?.geometry?.type !== 'LineString') {
          errors.push(`${label}: geometry.type must be LineString`);
        }
        validateLineCoordinates(feat?.geometry?.coordinates, label, false, errors);
      });
      privateCount = privateGeo.features.length;
    }
  }

  let landmarkCount = 0;
  if (landmarksGeo) {
    if (landmarksGeo.type !== 'FeatureCollection' || !Array.isArray(landmarksGeo.features)) {
      errors.push('public/data/spokane-landmarks.geojson: must be a GeoJSON FeatureCollection');
    } else {
      landmarksGeo.features.forEach((feat, idx) => {
        const label = `spokane-landmarks.geojson[${idx}]`;
        if (feat?.type !== 'Feature' || feat?.geometry?.type !== 'Point' || !isFiniteLngLat(feat?.geometry?.coordinates)) {
          errors.push(`${label}: must be a Point Feature with finite [lng, lat]`);
        }
        if (
          !isNonEmptyString(feat?.properties?.title) ||
          !isNonEmptyString(feat?.properties?.subtitle) ||
          !isNonEmptyString(feat?.properties?.kind)
        ) {
          errors.push(`${label}: missing properties.title, subtitle, or kind`);
        }
      });
      landmarkCount = landmarksGeo.features.length;
    }
  }

  let benchmarks = [];
  let zones = [];
  let calendarRows = [];
  if (guideJson) {
    benchmarks = validateGuideArray(guideJson, 'CORRIDOR_BENCHMARK_ROUTES', 'spokane-guide.json', errors);
    calendarRows = validateGuideArray(guideJson, 'SEASONAL_ACCESS_CALENDAR', 'spokane-guide.json', errors);
    zones = validateGuideArray(guideJson, 'MASTER_ZONE_REFERENCE', 'spokane-guide.json', errors);
    const micaSub = validateGuideArray(guideJson, 'MICA_PEAK_SUBTRAILS', 'spokane-guide.json', errors);
    const boundaries = validateGuideArray(guideJson, 'BOUNDARY_REALITIES', 'spokane-guide.json', errors);
    const northIdSub = validateGuideArray(guideJson, 'NORTH_IDAHO_SUBTRAILS', 'spokane-guide.json', errors);
    const swSub = validateGuideArray(guideJson, 'SOUTHWEST_TRANSECTS_AND_SUBTRAILS', 'spokane-guide.json', errors);
    const shValleySub = validateGuideArray(guideJson, 'SOUTH_HILL_VALLEY_SUBTRAILS', 'spokane-guide.json', errors);

    validateGuideCrossRefs(
      {
        benchmarks,
        calendar: calendarRows,
        zones,
        micaSub,
        boundaries,
        northIdSub,
        swSub,
        shValleySub,
      },
      builtTrailIds,
      builtTrailheadIds,
      errors,
      { requireCalendarTrail: true }
    );
  }

  // Sync check between data/ registry and src/data/sectorsMeta.ts
  const sectorErrors = [];
  const sectorDocs = loadRegistrySectors(rootDir, sectorErrors);
  const hubsDoc = readJsonSafe(path.join(rootDir, 'data', 'hubs.json'), 'data/hubs.json', sectorErrors);
  const metaExports = parseSectorsMetaTs(path.join(rootDir, 'src', 'data', 'sectorsMeta.ts'), errors);

  if (sectorErrors.length > 0) {
    errors.push(...sectorErrors);
  } else if (metaExports) {
    const expectedQuickJumps = sectorDocs
      .flatMap(({ doc }) => doc.sector?.quickJumps || [])
      .slice()
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const expectedLandmarksCount = sectorDocs.reduce((sum, { doc }) => sum + (doc.landmarks?.length || 0), 0);
    const expectedTrailheadCount = sectorDocs.reduce((sum, { doc }) => sum + (doc.trailheads?.length || 0), 0);

    if (trailheads && trailheads.length !== expectedTrailheadCount) {
      errors.push(
        `spokane-trailheads.json count (${trailheads.length}) out of sync with data/sectors (${expectedTrailheadCount})`
      );
    }
    if (landmarksGeo && landmarkCount !== expectedLandmarksCount) {
      errors.push(
        `spokane-landmarks.geojson count (${landmarkCount}) out of sync with data/sectors (${expectedLandmarksCount})`
      );
    }

    const metaAreaIds = Array.isArray(metaExports.SOUTH_HILL_AREAS)
      ? metaExports.SOUTH_HILL_AREAS.map((a) => a?.id)
      : null;
    if (!metaAreaIds || JSON.stringify(metaAreaIds) !== JSON.stringify(REQUIRED_SECTOR_IDS)) {
      errors.push(`src/data/sectorsMeta.ts SOUTH_HILL_AREAS IDs out of sync with data/sectors/*`);
    }

    const metaQuickJumps = Array.isArray(metaExports.QUICK_JUMP_PRESETS) ? metaExports.QUICK_JUMP_PRESETS : null;
    const normalizeQuickJumps = (list) =>
      list.map((q) => ({
        id: q?.id,
        label: q?.label,
        shortLabel: q?.shortLabel,
        trailId: q?.trailId,
        trailheadId: q?.trailheadId,
      }));
    if (
      !metaQuickJumps ||
      JSON.stringify(normalizeQuickJumps(metaQuickJumps)) !==
        JSON.stringify(normalizeQuickJumps(expectedQuickJumps))
    ) {
      errors.push(`src/data/sectorsMeta.ts QUICK_JUMP_PRESETS out of sync with data/sectors/*.json`);
    }

    if (hubsDoc) {
      const normalizeOrigins = (list) =>
        (list || []).map((p) => ({ label: p?.label, lng: p?.lng, lat: p?.lat }));
      const metaPresets = Array.isArray(metaExports.ADDRESS_PRESETS) ? metaExports.ADDRESS_PRESETS : null;
      if (
        !metaPresets ||
        JSON.stringify(normalizeOrigins(metaPresets)) !==
          JSON.stringify(normalizeOrigins(hubsDoc.addressPresets))
      ) {
        errors.push(`src/data/sectorsMeta.ts ADDRESS_PRESETS out of sync with data/hubs.json`);
      }

      const metaLocal = Array.isArray(metaExports.SPOKANE_LOCAL_PLACES)
        ? metaExports.SPOKANE_LOCAL_PLACES
        : null;
      if (
        !metaLocal ||
        JSON.stringify(normalizeOrigins(metaLocal)) !==
          JSON.stringify(normalizeOrigins(hubsDoc.localPlaces))
      ) {
        errors.push(`src/data/sectorsMeta.ts SPOKANE_LOCAL_PLACES out of sync with data/hubs.json`);
      }

      if (
        metaExports.DEFAULT_ORIGIN?.label !== hubsDoc.defaultOrigin?.label ||
        metaExports.DEFAULT_ORIGIN?.lng !== hubsDoc.defaultOrigin?.lng ||
        metaExports.DEFAULT_ORIGIN?.lat !== hubsDoc.defaultOrigin?.lat
      ) {
        errors.push(`src/data/sectorsMeta.ts DEFAULT_ORIGIN out of sync with data/hubs.json`);
      }
    }
  }

  return {
    errors,
    stats: {
      featuredTrails: featuredCount,
      networkTrails: networkCount,
      totalTrails: featuredCount + networkCount,
      trailheads: builtTrailheadIds.size,
      webcams: builtWebcamIds.size,
      privateTrails: privateCount,
      landmarks: landmarkCount,
      benchmarks: benchmarks.length,
      zones: zones.length,
      calendarRows: calendarRows.length,
    },
  };
}
