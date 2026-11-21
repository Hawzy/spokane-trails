import fs from 'node:fs';
import path from 'node:path';
import { fetchWithRetry } from './dem.mjs';
import { deriveAuthenticBluffName, haversineMeters } from './metrics.mjs';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const ALLOWED_HIGHWAYS = new Set(['path', 'footway', 'track', 'bridleway', 'cycleway']);
const USER_AGENT = 'SpokaneBluffBasinTrailExplorer/2.0 (https://github.com/spokane-trails)';

const MAIN_OVERPASS_QUERY = `[out:json][timeout:45];(way["highway"~"path|footway|track|cycleway"](47.575,-117.450,47.640,-117.385);way["highway"~"path|footway|track"](47.580,-117.310,47.655,-117.245);way["highway"~"path|footway|track|cycleway"](47.675,-117.350,47.705,-117.300);way["highway"~"path|footway|track|cycleway"](47.690,-117.530,47.740,-117.465);way["highway"~"path|footway|track"](47.775,-117.520,47.810,-117.460);way["highway"~"path|footway|track"](47.735,-117.245,47.768,-117.195);way["highway"~"path|footway|track"](47.600,-117.155,47.655,-117.055);way["highway"~"path|footway|track"](47.905,-117.140,47.945,-117.085);way["name"~"Centennial Trail|Fish Lake Trail|Ben Burr Trail|Children of the Sun"](47.55,-117.55,47.78,-117.15););out body geom;`;

const SOUTHWEST_OVERPASS_QUERY = `[out:json][timeout:60];(
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"](47.640,-117.505,47.692,-117.410);
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"](47.575,-117.470,47.642,-117.405);
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"](47.505,-117.560,47.652,-117.455);
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"](47.445,-117.610,47.530,-117.515);
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"](47.380,-117.610,47.455,-117.480);
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"](47.300,-117.760,47.445,-117.580);
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"](47.550,-117.715,47.595,-117.655);
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"](47.310,-117.900,47.415,-117.765);
    way["highway"~"^(path|footway|track|bridleway|cycleway)$"]["name"~"Fish Lake|Columbia Plateau|Trolley Trail|Palisades|Mystic Falls|Turnbull|Fishtrap|Hog Canyon|Medical Lake|Finch Arboretum|Sandifur|People's|High Bridge"](47.27,-117.92,47.70,-117.40);
  );out body geom;`;

const PALOUSE_FREEMAN_BBOXES = [
  { label: 'Mica Peak West / Belmont / Silicate / California Cr', box: '-117.155,47.560,-117.080,47.595' },
  { label: 'Stevens Creek / Rocks of Sharon South', box: '-117.305,47.565,-117.265,47.595' },
  { label: 'Glenrose / Phillips Creek', box: '-117.322,47.610,-117.265,47.630' },
  { label: 'Slavin Conservation Area (Keeney Rd)', box: '-117.425,47.522,-117.395,47.548' },
  { label: 'Saltese Uplands (Henry Rd)', box: '-117.140,47.620,-117.095,47.650' },
  { label: 'Morrow Park Natural Area', box: '-117.222,47.604,-117.205,47.618' },
  { label: 'Hazels Creek & Ben Burr Park', box: '-117.368,47.608,-117.340,47.622' },
  { label: 'Hamblen & Upper Lincoln Park', box: '-117.386,47.617,-117.368,47.642' },
  { label: 'Prairie View Community Park', box: '-117.362,47.593,-117.348,47.603' },
  { label: 'Valleyford Community Park', box: '-117.258,47.526,-117.245,47.536' },
  { label: 'Rockford Municipal Parks', box: '-117.145,47.448,-117.125,47.456' },
];

const CDA_TEMPLE_BBOXES = [
  { label: 'Tubbs Hill CdA', box: '-116.788,47.661,-116.768,47.675' },
  { label: 'Cougar Bay Preserve BLM', box: '-116.848,47.648,-116.815,47.670' },
  { label: "Post Falls Community Forest & Q'emiln", box: '-116.982,47.685,-116.942,47.712' },
  { label: 'Post Falls Black Bay & Treaty Rock', box: '-116.955,47.702,-116.925,47.724' },
  { label: 'Blossom Mtn & Signal Point ID', box: '-117.002,47.575,-116.945,47.668' },
  { label: 'Heyburn SP — Chatcolet & Indian Cliffs', box: '-116.805,47.335,-116.735,47.382' },
  { label: 'Gateway Regional Park & Stateline', box: '-117.055,47.690,-117.015,47.706' },
  { label: 'Dishman Hills Natural Area / Camp Caro', box: '-117.305,47.640,-117.272,47.659' },
  { label: 'Saltese Flats / Graham Pond', box: '-117.175,47.632,-117.135,47.658' },
  { label: 'Spokane WA Temple / Browns Park', box: '-117.232,47.612,-117.195,47.632' },
];

const SOUTH_HILL_VALLEY_BBOXES = [
  { label: 'Appleway West (Farr to Pines)', box: '-117.280,47.652,-117.225,47.661' },
  { label: 'Appleway Central (Pines to Evergreen)', box: '-117.225,47.652,-117.175,47.661' },
  { label: 'Appleway East (Evergreen to Tschirley)', box: '-117.175,47.652,-117.130,47.661' },
  { label: 'Mirabeau Point & Centennial Valley', box: '-117.235,47.674,-117.205,47.690' },
  { label: 'Ben Burr North / Liberty / Underhill / U-District', box: '-117.402,47.648,-117.362,47.666' },
];

const SOUTHWEST_RURAL_FALLBACK_BBOXES = [
  { label: 'Turnbull National Wildlife Refuge', box: '-117.610,47.380,-117.480,47.455' },
  { label: 'Columbia Plateau Trail South / Amber Lake', box: '-117.760,47.300,-117.580,47.445' },
  { label: 'BLM Fishtrap & Hog Canyon', box: '-117.900,47.310,-117.765,47.415' },
];

async function queryOverpassEndpoints(query, label, filterFn) {
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      console.log(`→ Fetching ${label} from Overpass API (${endpoint})...`);
      const res = await fetchWithRetry(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': USER_AGENT,
          },
          body: `data=${encodeURIComponent(query)}`,
        },
        2,
        1200
      );
      if (!res.ok) {
        console.warn(`  Overpass ${endpoint} returned HTTP ${res.status}; trying next...`);
        continue;
      }
      const json = await res.json();
      const raw = Array.isArray(json?.elements) ? json.elements : [];
      const elements = filterFn ? raw.filter(filterFn) : raw;
      if (elements.length > 0) return elements;
    } catch (err) {
      console.warn(`  Overpass endpoint ${endpoint} failed: ${err.message}`);
    }
  }
  return null;
}

async function fetchSpokaneOverpassWays(cacheDir) {
  const cachePath = path.join(cacheDir, 'overpass-spokane-trails.json');
  if (fs.existsSync(cachePath)) {
    console.log('✓ Using cached OSM Overpass trail data from .cache/overpass-spokane-trails.json');
    return JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  }

  const elements = await queryOverpassEndpoints(MAIN_OVERPASS_QUERY, 'Spokane trails');
  if (elements) {
    const payload = { elements };
    fs.writeFileSync(cachePath, JSON.stringify(payload));
    console.log(`✓ Downloaded and cached ${elements.length} OSM ways.`);
    return payload;
  }

  console.warn('! Overpass endpoints unreachable; falling back to curated Spokane geometry set.');
  return { elements: [] };
}

export async function fetchOsmSupplementByBboxes(
  cacheDir,
  cacheFileName,
  label,
  bboxes,
  { fetchFn = fetchWithRetry } = {}
) {
  const cachePath = path.join(cacheDir, cacheFileName);
  if (fs.existsSync(cachePath)) {
    console.log(`✓ Using cached ${label} OSM supplement from .cache/${cacheFileName}`);
    const cached = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    return cached.elements || [];
  }

  const waysById = new Map();
  for (const item of bboxes) {
    try {
      const url = `https://www.openstreetmap.org/api/0.6/map?bbox=${item.box}`;
      console.log(`→ Fetching OSM supplement: ${item.label}...`);
      const res = await fetchFn(
        url,
        { headers: { Accept: 'application/json', 'User-Agent': USER_AGENT } },
        2,
        1000
      );
      if (!res.ok) {
        console.warn(`  OSM map bbox "${item.label}" returned HTTP ${res.status}; skipping.`);
        continue;
      }
      const data = await res.json();
      const elements = data?.elements || [];
      const nodesById = new Map();
      for (const el of elements) {
        if (el.type === 'node') nodesById.set(el.id, { lon: el.lon, lat: el.lat });
      }
      for (const el of elements) {
        if (el.type !== 'way' || !Array.isArray(el.nodes) || el.nodes.length < 2) continue;
        const tags = el.tags || {};
        if (!ALLOWED_HIGHWAYS.has(tags.highway)) continue;
        const geometry = el.nodes.map((nid) => nodesById.get(nid)).filter(Boolean);
        if (geometry.length >= 2) {
          waysById.set(el.id, { type: 'way', id: el.id, tags, geometry });
        }
      }
    } catch (err) {
      console.warn(`  OSM supplement "${item.label}" failed: ${err.message}`);
    }
  }

  const ways = Array.from(waysById.values());
  if (ways.length > 0) {
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(cachePath, JSON.stringify({ elements: ways }));
    console.log(`✓ Cached ${ways.length} ${label} OSM supplement ways.`);
  } else {
    console.warn(`! No ${label} OSM supplement ways fetched; skipping .cache/${cacheFileName} write.`);
  }
  return ways;
}

async function fetchSouthwestSpokaneOsmSupplement(cacheDir) {
  const cacheFileName = 'osm-southwest-spokane-supplement.json';
  const cachePath = path.join(cacheDir, cacheFileName);
  const isValidWay = (el) =>
    el &&
    el.type === 'way' &&
    ALLOWED_HIGHWAYS.has(el.tags?.highway) &&
    Array.isArray(el.geometry) &&
    el.geometry.length >= 2;

  if (fs.existsSync(cachePath)) {
    console.log(`✓ Using cached Southwest / West Spokane OSM supplement from .cache/${cacheFileName}`);
    const cached = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    return (cached.elements || []).filter((el) => ALLOWED_HIGHWAYS.has(el?.tags?.highway));
  }

  const ways = await queryOverpassEndpoints(
    SOUTHWEST_OVERPASS_QUERY,
    'Southwest / West Spokane trails',
    isValidWay
  );
  if (ways) {
    fs.writeFileSync(cachePath, JSON.stringify({ elements: ways }));
    console.log(`✓ Downloaded and cached ${ways.length} Southwest / West Spokane OSM ways.`);
    return ways;
  }

  console.warn('! Overpass failed for Southwest supplement; falling back to rural OSM /api/0.6 bboxes.');
  return fetchOsmSupplementByBboxes(
    cacheDir,
    cacheFileName,
    'Southwest / West Spokane (rural)',
    SOUTHWEST_RURAL_FALLBACK_BBOXES
  );
}

/**
 * Loads and merges all cached or freshly fetched Overpass & OSM supplement trail ways.
 */
export async function loadAllOsmElements(cacheDir) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const overpassData = await fetchSpokaneOverpassWays(cacheDir);
  const supplementSets = [
    overpassData.elements || [],
    await fetchOsmSupplementByBboxes(cacheDir, 'osm-palouse-freeman-supplement.json', 'Freeman / Palouse', PALOUSE_FREEMAN_BBOXES),
    await fetchOsmSupplementByBboxes(cacheDir, 'osm-cda-temple-supplement.json', 'West CdA / Temple', CDA_TEMPLE_BBOXES),
    await fetchSouthwestSpokaneOsmSupplement(cacheDir),
    await fetchOsmSupplementByBboxes(cacheDir, 'osm-south-hill-valley-supplement.json', 'South Hill / Valley', SOUTH_HILL_VALLEY_BBOXES),
  ];

  const rawById = new Map();
  for (const elements of supplementSets) {
    for (const el of elements) {
      if (el && el.type === 'way' && !rawById.has(el.id)) {
        rawById.set(el.id, el);
      }
    }
  }
  const rawElements = Array.from(rawById.values());
  const osmById = new Map(rawElements.map((el) => [el.id, el]));
  return { rawElements, osmById };
}

/**
 * Stitches an ordered sequence of OSM way IDs into a continuous 2D polyline.
 */
export function stitchOsmWayChain(osmWayIds, osmById, startNear) {
  if (!Array.isArray(osmWayIds) || osmWayIds.length === 0) return null;
  const segments = osmWayIds
    .map((id) => osmById.get(id))
    .filter((el) => el && Array.isArray(el.geometry) && el.geometry.length >= 2)
    .map((el) => el.geometry.map((pt) => [pt.lon, pt.lat]));
  if (segments.length === 0) return null;

  const stitched = [];
  for (let k = 0; k < segments.length; k++) {
    const seg = segments[k];
    if (stitched.length === 0) {
      let ordered = seg;
      if (startNear) {
        const dStart = haversineMeters(seg[0], startNear);
        const dEnd = haversineMeters(seg[seg.length - 1], startNear);
        if (dEnd < dStart) ordered = [...seg].reverse();
      } else if (segments.length > 1) {
        const nextSeg = segments[1];
        const dFromEnd = Math.min(
          haversineMeters(seg[seg.length - 1], nextSeg[0]),
          haversineMeters(seg[seg.length - 1], nextSeg[nextSeg.length - 1])
        );
        const dFromStart = Math.min(
          haversineMeters(seg[0], nextSeg[0]),
          haversineMeters(seg[0], nextSeg[nextSeg.length - 1])
        );
        if (dFromStart < dFromEnd) ordered = [...seg].reverse();
      }
      stitched.push(...ordered);
      continue;
    }

    const lastPt = stitched[stitched.length - 1];
    let entryIdx = 0;
    let minEntryDist = Infinity;
    for (let i = 0; i < seg.length; i++) {
      const d = haversineMeters(lastPt, seg[i]);
      if (d < minEntryDist) {
        minEntryDist = d;
        entryIdx = i;
      }
    }
    if (minEntryDist > 40) {
      entryIdx =
        haversineMeters(lastPt, seg[0]) <= haversineMeters(lastPt, seg[seg.length - 1])
          ? 0
          : seg.length - 1;
    }

    let exitIdx = entryIdx === 0 ? seg.length - 1 : 0;
    if (k + 1 < segments.length) {
      const nextSeg = segments[k + 1];
      let bestExitIdx = exitIdx;
      let bestNextDist = Infinity;
      for (let i = 0; i < seg.length; i++) {
        if (i === entryIdx) continue;
        const d = Math.min(...nextSeg.map((np) => haversineMeters(seg[i], np)));
        if (d < bestNextDist) {
          bestNextDist = d;
          bestExitIdx = i;
        }
      }
      if (bestNextDist < 40) {
        exitIdx = bestExitIdx;
      } else if (entryIdx > 0 && entryIdx < seg.length - 1) {
        const distIfExit0 = Math.min(...nextSeg.map((np) => haversineMeters(seg[0], np)));
        const distIfExitEnd = Math.min(...nextSeg.map((np) => haversineMeters(seg[seg.length - 1], np)));
        exitIdx = distIfExit0 <= distIfExitEnd ? 0 : seg.length - 1;
      }
    }

    const slice =
      entryIdx <= exitIdx
        ? seg.slice(entryIdx, exitIdx + 1)
        : seg.slice(exitIdx, entryIdx + 1).reverse();

    for (const pt of slice) {
      if (haversineMeters(stitched[stitched.length - 1], pt) > 0.4) {
        stitched.push(pt);
      }
    }
  }
  return stitched.length >= 2 ? stitched : null;
}

/**
 * Stitches named multi-segment corridors (e.g. NICT, Trail of the Coeur d'Alenes) west-to-east.
 */
export function stitchNamedCorridorWestToEast(trailName, rawElements) {
  const matching = rawElements
    .filter(
      (el) =>
        el &&
        el.type === 'way' &&
        (el.tags?.name || '').trim().toLowerCase() === trailName.toLowerCase() &&
        Array.isArray(el.geometry) &&
        el.geometry.length >= 2 &&
        el.tags?.highway !== 'crossing'
    )
    .map((el) => {
      let pts = el.geometry.map((p) => [p.lon, p.lat]);
      if (pts[pts.length - 1][0] < pts[0][0]) pts = [...pts].reverse();
      return {
        minLon: Math.min(...pts.map((p) => p[0])),
        maxLon: Math.max(...pts.map((p) => p[0])),
        pts,
      };
    })
    .sort((a, b) => a.minLon - b.minLon);

  if (matching.length < 4) return null;
  const merged = [];
  for (const seg of matching) {
    if (merged.length > 0 && haversineMeters(merged[merged.length - 1], seg.pts[0]) > 1400) {
      continue;
    }
    for (const pt of seg.pts) {
      if (merged.length === 0 || haversineMeters(merged[merged.length - 1], pt) > 0.5) {
        merged.push(pt);
      }
    }
  }
  let totalM = 0;
  for (let i = 1; i < merged.length; i++) totalM += haversineMeters(merged[i - 1], merged[i]);
  return totalM >= 5500 ? merged : null;
}

function matchesPredicate(pred, lng, lat, lowerName) {
  if (!pred || typeof pred !== 'object') return false;
  if (typeof pred.minLat === 'number' && !(lat >= pred.minLat)) return false;
  if (typeof pred.minLatExclusive === 'number' && !(lat > pred.minLatExclusive)) return false;
  if (typeof pred.maxLat === 'number' && !(lat <= pred.maxLat)) return false;
  if (typeof pred.maxLatExclusive === 'number' && !(lat < pred.maxLatExclusive)) return false;
  if (typeof pred.minLng === 'number' && !(lng >= pred.minLng)) return false;
  if (typeof pred.minLngExclusive === 'number' && !(lng > pred.minLngExclusive)) return false;
  if (typeof pred.maxLng === 'number' && !(lng <= pred.maxLng)) return false;
  if (typeof pred.maxLngExclusive === 'number' && !(lng < pred.maxLngExclusive)) return false;
  if (Array.isArray(pred.nameIncludes) && !pred.nameIncludes.some((tok) => lowerName.includes(tok))) {
    return false;
  }
  if (pred.maxDistMetersFrom) {
    const { center, metersExclusive } = pred.maxDistMetersFrom;
    if (!(haversineMeters([lng, lat], center) < metersExclusive)) return false;
  }
  if (Array.isArray(pred.allOf) && !pred.allOf.every((sub) => matchesPredicate(sub, lng, lat, lowerName))) {
    return false;
  }
  if (Array.isArray(pred.anyOf) && !pred.anyOf.some((sub) => matchesPredicate(sub, lng, lat, lowerName))) {
    return false;
  }
  return true;
}

/**
 * Classifies an OSM way coordinate and name using priority-ordered declarative sector rules.
 */
export function classifyZoneAndTrailhead(
  lng,
  lat,
  name = '',
  classificationRules = [],
  osmZoneFallback = { zone: 'South Hill / High Drive Bluff', trailhead_id: 'rocket-gulch-market' }
) {
  const lowerName = name.toLowerCase();
  for (const rule of classificationRules) {
    if (matchesPredicate(rule, lng, lat, lowerName)) {
      return { zone: rule.zone, trailhead_id: rule.trailhead_id };
    }
  }
  return { zone: osmZoneFallback.zone, trailhead_id: osmZoneFallback.trailhead_id };
}

/**
 * Extracts, names, classifies, and deduplicates public OSM trail groups (capped at 355).
 */
export function buildPublicOsmTrailGroups(
  rawElements,
  osmNamingSectors,
  classificationRules,
  osmZoneFallback
) {
  const sectorCounters = new Map();
  const osmCandidates = [];

  for (const el of rawElements) {
    if (el.type !== 'way' || !Array.isArray(el.geometry) || el.geometry.length < 2) continue;
    const tags = el.tags || {};
    if (
      tags.footway === 'sidewalk' ||
      tags.footway === 'crossing' ||
      tags.service ||
      tags.indoor === 'yes' ||
      tags.access === 'private' ||
      tags.access === 'no' ||
      tags.foot === 'private' ||
      tags.foot === 'no' ||
      tags.golf
    ) {
      continue;
    }

    const coords2D = el.geometry.map((pt) => [pt.lon, pt.lat]);
    let lengthM = 0;
    for (let i = 1; i < coords2D.length; i++) {
      lengthM += haversineMeters(coords2D[i - 1], coords2D[i]);
    }

    const mid = coords2D[Math.floor(coords2D.length / 2)];
    const inSouthHillBluff =
      mid[1] >= 47.585 && mid[1] <= 47.638 && mid[0] >= -117.445 && mid[0] <= -117.388;

    const hasName = Boolean(tags.name && tags.name.trim().length > 2);
    if (!hasName && !inSouthHillBluff && lengthM < 220) continue;
    if (lengthM < 120) continue;

    osmCandidates.push({
      osmId: el.id,
      hasExplicitName: hasName,
      name: hasName
        ? tags.name.trim().replace(/#(\d+)/g, 'No. $1')
        : inSouthHillBluff
        ? deriveAuthenticBluffName(mid[0], mid[1], osmNamingSectors, sectorCounters)
        : null,
      surface: tags.surface ? `${tags.surface} singletrack` : 'ponderosa duff & native dirt',
      highway: tags.highway || 'path',
      lengthM,
      coords2D,
      mid,
    });
  }

  osmCandidates.sort((a, b) => {
    if (a.hasExplicitName !== b.hasExplicitName) return a.hasExplicitName ? -1 : 1;
    return b.lengthM - a.lengthM;
  });

  const mergedByNameZone = new Map();
  for (const item of osmCandidates) {
    if (!item.name) continue;
    const { zone, trailhead_id } = classifyZoneAndTrailhead(
      item.mid[0],
      item.mid[1],
      item.name,
      classificationRules,
      osmZoneFallback
    );
    const isSouthBluffSubsector =
      zone === 'South Hill / High Drive Bluff' &&
      item.hasExplicitName &&
      item.mid[1] < 47.6125 &&
      /^(balsamroot|murungu|ponderosa)/i.test(item.name);
    const displayName = isSouthBluffSubsector ? `${item.name} (South Bluff)` : item.name;
    const key = `${zone}::${displayName.toLowerCase()}`;
    if (!mergedByNameZone.has(key)) {
      mergedByNameZone.set(key, {
        name: displayName,
        zone,
        trailhead_id,
        surface: item.surface,
        segments: [item.coords2D],
        totalM: item.lengthM,
      });
    } else {
      const existing = mergedByNameZone.get(key);
      if (existing.segments.length < 4) {
        existing.segments.push(item.coords2D);
        existing.totalM += item.lengthM;
      }
    }
  }

  return Array.from(mergedByNameZone.values()).slice(0, 355);
}

/**
 * Extracts restricted/private OSM ways and appends manual private-property exclusions.
 */
export function extractPrivateOsmWays(
  rawElements,
  classificationRules,
  osmZoneFallback,
  manualPrivateTrails = []
) {
  const privateFeatures = [];

  for (const el of rawElements) {
    if (el.type !== 'way' || !Array.isArray(el.geometry) || el.geometry.length < 2) continue;
    const tags = el.tags || {};
    if (tags.footway === 'sidewalk' || tags.footway === 'crossing' || tags.golf || tags.indoor === 'yes') {
      continue;
    }
    const isRestricted =
      tags.access === 'private' ||
      tags.access === 'no' ||
      tags.foot === 'private' ||
      tags.foot === 'no';
    if (!isRestricted) continue;

    const coords2D = el.geometry.map((pt) => [pt.lon, pt.lat]);
    const mid = coords2D[Math.floor(coords2D.length / 2)];
    const { zone } = classifyZoneAndTrailhead(
      mid[0],
      mid[1],
      tags.name || '',
      classificationRules,
      osmZoneFallback
    );
    const inTuscanRidge =
      mid[1] >= 47.599 && mid[1] <= 47.606 && mid[0] >= -117.402 && mid[0] <= -117.393;

    const name = inTuscanRidge
      ? 'Tuscan Ridge Private Parcel Track'
      : tags.name
      ? `${tags.name} (Private)`
      : 'Private / Restricted Parcel Track';
    const restriction_note = inTuscanRidge
      ? 'Private Property (5600 S Hatch Rd / Tuscan Ridge) — Beyond the 57th & Hatch City dirt lot is private land'
      : tags.access === 'no' || tags.foot === 'no'
      ? 'Closed / No Public Access (OSM access=no)'
      : 'Private Property — No Public Trail Easement (OSM access=private)';

    privateFeatures.push({
      type: 'Feature',
      id: `private-${el.id}`,
      properties: {
        id: `private-${el.id}`,
        osm_id: el.id,
        name,
        zone,
        access_tag: tags.access || tags.foot || 'private',
        restriction_note,
      },
      geometry: {
        type: 'LineString',
        coordinates: coords2D.map(([lng, lat]) => [Number(lng.toFixed(5)), Number(lat.toFixed(5))]),
      },
    });
  }

  privateFeatures.push(...manualPrivateTrails);
  return privateFeatures;
}
