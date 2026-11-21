import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateBuiltArtifacts, validateRegistry } from '../scripts/pipeline/validate.mjs';

const SECTOR_IDS = [
  'south_hill_core',
  'dishman_tower_east',
  'valley_saltese_liberty',
  'mica_freeman_palouse',
  'west_rim_fishlake',
  'scablands_turnbull_sw',
  'north_basin_mt_spokane',
  'idaho_stateline_cda',
];

const tempDirs = [];

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function createValidFixtureRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'trails-validate-'));
  tempDirs.push(root);

  for (let i = 0; i < SECTOR_IDS.length; i++) {
    const id = SECTOR_IDS[i];
    const isFirst = i === 0;
    writeJson(path.join(root, 'data', 'sectors', `${id}.json`), {
      sector: {
        id,
        shortLabel: `Short ${id}`,
        label: `Label ${id}`,
        compassHint: '0-5m • N',
        summary: `Summary for ${id}`,
        quickJumps: isFirst
          ? [
              {
                id: 'jump-1',
                label: 'Jump One',
                shortLabel: 'Jump 1',
                trailId: 'trail-1',
                trailheadId: 'th-1',
                camera: { center: [-117.4, 47.61], zoom: 14, pitch: 60, bearing: 0 },
                order: 0,
              },
            ]
          : [],
      },
      trailheads: isFirst
        ? [
            {
              id: 'th-1',
              name: 'Trailhead One',
              zone: 'Zone One',
              area_id: id,
              hero: true,
              coordinates: [-117.4, 47.61],
              webcams: [
                {
                  id: 'cam-1',
                  title: 'Cam One',
                  provider: 'County',
                  page_url: 'https://example.com',
                  status_note: 'OK',
                  elevation_ft: 2300,
                  coordinates: [-117.4, 47.61],
                },
              ],
            },
          ]
        : [],
      curatedTrails: isFirst
        ? [
            {
              id: 'trail-1',
              name: 'Rocket Gulch Trail',
              zone: 'Zone One',
              trailhead_id: 'th-1',
              hero: true,
              surface: 'dirt',
              description: 'Test hero trail',
              insider_tip: 'Tip',
              coordinates: [
                [-117.4, 47.61],
                [-117.41, 47.62],
              ],
              rawWaypoints: [],
            },
          ]
        : [],
      landmarks: isFirst
        ? [
            {
              type: 'Feature',
              properties: {
                title: 'Landmark One',
                subtitle: 'Gateway',
                kind: 'trailhead',
              },
              geometry: {
                type: 'Point',
                coordinates: [-117.4, 47.61],
              },
              order: 0,
            },
          ]
        : [],
    });
  }

  const defaultOrigin = {
    label: 'South Hill Hub — 57th & Regal',
    sublabel: 'E 57th Ave & S Regal St',
    lng: -117.3695,
    lat: 47.6025,
  };
  writeJson(path.join(root, 'data', 'hubs.json'), {
    defaultOrigin,
    addressPresets: [defaultOrigin],
    localPlaces: [defaultOrigin],
  });

  writeJson(path.join(root, 'data', 'osm-naming-sectors.json'), [
    { center: [-117.4, 47.61], names: ['Rim Connector'] },
  ]);

  writeJson(path.join(root, 'data', 'private-trails.json'), [
    {
      type: 'Feature',
      id: 'private-1',
      properties: {
        id: 'private-1',
        osm_id: 1001,
        name: 'Private Gate',
        zone: 'Zone One',
        access_tag: 'private',
        restriction_note: 'Private property',
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-117.401, 47.611],
          [-117.402, 47.612],
        ],
      },
    },
  ]);

  const overview = {
    MONTH_LABELS: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    COUNTY_SEASON_NOTE_2026: 'Seasonal note',
    CROSS_CORRIDOR_KPIS: [{ id: 'kpi-1', value: '10 mi', label: 'KPI', sublabel: 'Sub' }],
    PRE_TRIP_CHECKLIST_2026: [{ id: 'check-1', title: 'Check 1', detail: 'Detail' }],
    CROSS_BORDER_COMPARISON_ROWS: [
      { id: 'cb-1', category: 'Fees', washingtonPolicy: 'Free', idahoPolicy: 'Free', practicalTakeaway: 'Free' },
    ],
    OPERATIONAL_CONDITIONS_2026: [{ id: 'op-1', badge: 'Free', tone: 'emerald', title: 'Title', detail: 'Detail' }],
    SEASONAL_ACCESS_CALENDAR: [
      {
        id: 'cal-1',
        name: 'Cal Row 1',
        subtitle: 'Open',
        trailheadId: 'th-1',
        trailId: 'trail-1',
        months: Array.from({ length: 12 }, () => ({ status: 'open', code: 'OPEN', detail: 'Open' })),
      },
    ],
  };

  const benchmarks = {
    CORRIDOR_BENCHMARK_ROUTES: [
      {
        id: 'bm-1',
        trailId: 'trail-1',
        trailheadId: 'th-1',
        name: 'Benchmark 1',
        shortName: 'BM 1',
        tier: 'old_palouse_gateway',
        tierLabel: 'Gateway',
        distanceMiles: 1.5,
        elevationGainFt: 200,
        bikesAllowed: true,
        equestrianFriendly: false,
        accessSummary: 'Free',
      },
    ],
  };

  const zones = {
    MASTER_ZONE_REFERENCE: [
      {
        id: 'mz-1',
        zone: 1,
        zoneLabel: 'Zone 1',
        name: 'Site One',
        communityAndAddress: 'Spokane',
        acreageAndManager: 'City',
        distanceSummary: '1.5 mi',
        elevationSummary: '200 ft',
        allowedUses: 'Hike',
        passAndSeasonalNotes: 'Free',
        trailId: 'trail-1',
        trailheadId: 'th-1',
      },
    ],
    MICA_PEAK_SUBTRAILS: [
      {
        id: 'sub-1',
        name: 'Sub 1',
        distanceAndProfile: '1 mi',
        trailTypeAndDirection: 'Loop',
        accessRulesAndHighlights: 'Open',
        trailId: 'trail-1',
      },
    ],
    BOUNDARY_REALITIES: [{ id: 'br-1', title: 'Boundary', summary: 'Summary', trailId: 'trail-1' }],
    NORTH_IDAHO_SUBTRAILS: [],
    SOUTHWEST_TRANSECTS_AND_SUBTRAILS: [],
    SOUTHWEST_AGENCY_SPLITS: [],
    SOUTH_HILL_VALLEY_SUBTRAILS: [],
  };

  writeJson(path.join(root, 'data', 'guide', 'overview.json'), overview);
  writeJson(path.join(root, 'data', 'guide', 'benchmarks.json'), benchmarks);
  writeJson(path.join(root, 'data', 'guide', 'zones.json'), zones);

  writeJson(path.join(root, 'public', 'data', 'spokane-featured.geojson'), {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        id: 'trail-1',
        properties: {
          id: 'trail-1',
          name: 'Rocket Gulch Trail',
          zone: 'Zone One',
          trailhead_id: 'th-1',
          hero: true,
          length_mi: 1.5,
          elevation_gain_ft: 200,
        },
        geometry: {
          type: 'LineString',
          coordinates: [
            [-117.4, 47.61, 700],
            [-117.41, 47.62, 761],
          ],
        },
      },
    ],
  });

  writeJson(path.join(root, 'public', 'data', 'spokane-network.geojson'), {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        id: 'trail-2',
        properties: {
          id: 'trail-2',
          name: 'Polly Judd Rim Connector',
          zone: 'Zone One',
          trailhead_id: 'th-1',
          hero: false,
          length_mi: 0.8,
          elevation_gain_ft: 50,
        },
        geometry: {
          type: 'LineString',
          coordinates: [
            [-117.42, 47.63, 610],
            [-117.425, 47.632, 625],
          ],
        },
      },
    ],
  });

  writeJson(path.join(root, 'public', 'data', 'spokane-trailheads.json'), [
    {
      id: 'th-1',
      name: 'Trailhead One',
      zone: 'Zone One',
      area_id: 'south_hill_core',
      coordinates: [-117.4, 47.61],
      webcams: [
        {
          id: 'cam-1',
          title: 'Cam One',
        },
      ],
    },
  ]);

  writeJson(path.join(root, 'public', 'data', 'spokane-private-trails.geojson'), {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        id: 'private-1',
        properties: { id: 'private-1', name: 'Private Gate' },
        geometry: {
          type: 'LineString',
          coordinates: [
            [-117.401, 47.611],
            [-117.402, 47.612],
          ],
        },
      },
    ],
  });

  writeJson(path.join(root, 'public', 'data', 'spokane-landmarks.geojson'), {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { title: 'Landmark One', subtitle: 'Gateway', kind: 'trailhead' },
        geometry: { type: 'Point', coordinates: [-117.4, 47.61] },
      },
    ],
  });

  writeJson(path.join(root, 'public', 'data', 'spokane-guide.json'), {
    ...overview,
    ...benchmarks,
    ...zones,
  });

  const sectorsMetaContent = `
import type { OriginLocation } from '../types/trails';

export const SOUTH_HILL_AREAS = ${JSON.stringify(
    SECTOR_IDS.map((id) => ({
      id,
      shortLabel: `Short ${id}`,
      label: `Label ${id}`,
      compassHint: '0-5m • N',
      summary: `Summary for ${id}`,
    })),
    null,
    2
  )};

export const QUICK_JUMP_PRESETS = ${JSON.stringify(
    [
      {
        id: 'jump-1',
        label: 'Jump One',
        shortLabel: 'Jump 1',
        trailId: 'trail-1',
        trailheadId: 'th-1',
        camera: { center: [-117.4, 47.61], zoom: 14, pitch: 60, bearing: 0 },
      },
    ],
    null,
    2
  )};

export const DEFAULT_ORIGIN: OriginLocation = ${JSON.stringify(defaultOrigin, null, 2)};
export const ADDRESS_PRESETS: OriginLocation[] = ${JSON.stringify([defaultOrigin], null, 2)};
export const SPOKANE_LOCAL_PLACES: OriginLocation[] = ${JSON.stringify([defaultOrigin], null, 2)};
`;
  fs.mkdirSync(path.join(root, 'src', 'data'), { recursive: true });
  fs.writeFileSync(path.join(root, 'src', 'data', 'sectorsMeta.ts'), sectorsMetaContent);

  return root;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('pipeline data & artifact validator', () => {
  it('passes validateRegistry and validateBuiltArtifacts on a valid synthetic fixture', () => {
    const root = createValidFixtureRoot();
    const reg = validateRegistry(root);
    assert.deepEqual(reg.errors, []);
    assert.equal(reg.stats.sectors, 8);
    assert.equal(reg.stats.trailheads, 1);
    assert.equal(reg.stats.curatedTrails, 1);

    const built = validateBuiltArtifacts(root);
    assert.deepEqual(built.errors, []);
    assert.equal(built.stats.featuredTrails, 1);
    assert.equal(built.stats.networkTrails, 1);
    assert.equal(built.stats.totalTrails, 2);
  });

  it('rejects duplicate trailhead, curated trail, or webcam IDs', () => {
    const rootDupTh = createValidFixtureRoot();
    const dishmanPath = path.join(rootDupTh, 'data', 'sectors', 'dishman_tower_east.json');
    const dishman = JSON.parse(fs.readFileSync(dishmanPath, 'utf8'));
    dishman.trailheads.push({
      id: 'th-1',
      name: 'Duplicate TH',
      zone: 'Zone Two',
      area_id: 'dishman_tower_east',
      coordinates: [-117.3, 47.6],
      webcams: [],
    });
    writeJson(dishmanPath, dishman);
    const resTh = validateRegistry(rootDupTh);
    assert.ok(resTh.errors.length > 0, 'Expected duplicate trailhead ID error');

    const rootDupTrail = createValidFixtureRoot();
    const dishman2Path = path.join(rootDupTrail, 'data', 'sectors', 'dishman_tower_east.json');
    const dishman2 = JSON.parse(fs.readFileSync(dishman2Path, 'utf8'));
    dishman2.curatedTrails.push({
      id: 'trail-1',
      name: 'Duplicate Trail',
      zone: 'Zone Two',
      trailhead_id: 'th-1',
      hero: true,
      coordinates: [
        [-117.3, 47.6],
        [-117.31, 47.61],
      ],
    });
    writeJson(dishman2Path, dishman2);
    const resTrail = validateRegistry(rootDupTrail);
    assert.ok(resTrail.errors.length > 0, 'Expected duplicate trail ID error');

    const rootDupCam = createValidFixtureRoot();
    const corePath = path.join(rootDupCam, 'data', 'sectors', 'south_hill_core.json');
    const core = JSON.parse(fs.readFileSync(corePath, 'utf8'));
    core.trailheads[0].webcams.push({
      id: 'cam-1',
      title: 'Duplicate Cam',
      provider: 'County',
      page_url: 'https://example.com',
      status_note: 'OK',
      elevation_ft: 2300,
      coordinates: [-117.4, 47.61],
    });
    writeJson(corePath, core);
    const resCam = validateRegistry(rootDupCam);
    assert.ok(resCam.errors.length > 0, 'Expected duplicate webcam ID error');
  });

  it('rejects dangling benchmark or calendar trailId / trailheadId', () => {
    const rootBm = createValidFixtureRoot();
    const bmPath = path.join(rootBm, 'data', 'guide', 'benchmarks.json');
    const bm = JSON.parse(fs.readFileSync(bmPath, 'utf8'));
    bm.CORRIDOR_BENCHMARK_ROUTES[0].trailId = 'missing-trail-id';
    writeJson(bmPath, bm);
    assert.ok(validateRegistry(rootBm).errors.length > 0, 'Expected dangling benchmark trailId error');

    const rootCal = createValidFixtureRoot();
    const ovPath = path.join(rootCal, 'data', 'guide', 'overview.json');
    const ov = JSON.parse(fs.readFileSync(ovPath, 'utf8'));
    ov.SEASONAL_ACCESS_CALENDAR[0].trailheadId = 'missing-th-id';
    writeJson(ovPath, ov);
    assert.ok(validateRegistry(rootCal).errors.length > 0, 'Expected dangling calendar trailheadId error');
  });

  it('rejects missing sector files when any of the 8 required sectors is absent', () => {
    const root = createValidFixtureRoot();
    fs.unlinkSync(path.join(root, 'data', 'sectors', 'idaho_stateline_cda.json'));
    const res = validateRegistry(root);
    assert.ok(res.errors.length > 0);
    assert.match(res.errors.join('\n'), /idaho_stateline_cda/);
  });

  it('rejects /#\\d+/ inside built trail names and < 2 or non-finite coordinate vertices', () => {
    const rootName = createValidFixtureRoot();
    const netPath = path.join(rootName, 'public', 'data', 'spokane-network.geojson');
    const net = JSON.parse(fs.readFileSync(netPath, 'utf8'));
    net.features[0].properties.name = 'Unnamed Bluff Trail #577';
    writeJson(netPath, net);
    assert.ok(validateBuiltArtifacts(rootName).errors.length > 0, 'Expected /#\\d+/ trail name error');

    const rootShort = createValidFixtureRoot();
    const featPath = path.join(rootShort, 'public', 'data', 'spokane-featured.geojson');
    const feat = JSON.parse(fs.readFileSync(featPath, 'utf8'));
    feat.features[0].geometry.coordinates = [[-117.4, 47.61, 700]];
    writeJson(featPath, feat);
    assert.ok(validateBuiltArtifacts(rootShort).errors.length > 0, 'Expected < 2 coordinates error');

    const rootNan = createValidFixtureRoot();
    const featNanPath = path.join(rootNan, 'public', 'data', 'spokane-featured.geojson');
    const featNan = JSON.parse(fs.readFileSync(featNanPath, 'utf8'));
    featNan.features[0].geometry.coordinates = [
      [-117.4, 47.61, 700],
      [-117.41, null, 720],
    ];
    writeJson(featNanPath, featNan);
    assert.ok(validateBuiltArtifacts(rootNan).errors.length > 0, 'Expected non-finite coordinate error');
  });

  it('rejects out-of-sync src/data/sectorsMeta.ts quick-jump or sector IDs', () => {
    const rootQuickJump = createValidFixtureRoot();
    const metaPath1 = path.join(rootQuickJump, 'src', 'data', 'sectorsMeta.ts');
    const original = fs.readFileSync(metaPath1, 'utf8');
    fs.writeFileSync(metaPath1, original.replace('"jump-1"', '"jump-drifted"'));
    assert.ok(
      validateBuiltArtifacts(rootQuickJump).errors.length > 0,
      'Expected out-of-sync QUICK_JUMP_PRESETS error'
    );

    const rootSector = createValidFixtureRoot();
    const metaPath2 = path.join(rootSector, 'src', 'data', 'sectorsMeta.ts');
    fs.writeFileSync(metaPath2, original.replace('"idaho_stateline_cda"', '"wrong_sector_id"'));
    assert.ok(
      validateBuiltArtifacts(rootSector).errors.length > 0,
      'Expected out-of-sync SOUTH_HILL_AREAS error'
    );
  });

  it('rejects legacy public/data/spokane-trails.geojson if present', () => {
    const rootLegacy = createValidFixtureRoot();
    writeJson(path.join(rootLegacy, 'public', 'data', 'spokane-trails.geojson'), {
      type: 'FeatureCollection',
      features: [],
    });
    const res = validateBuiltArtifacts(rootLegacy);
    assert.ok(res.errors.length > 0, 'Expected legacy spokane-trails.geojson error');
    assert.match(res.errors.join('\n'), /spokane-trails\.geojson/);
  });

  it('validates zoneClassification rules (zone + predicates) and single-sector osmZoneFallback', () => {
    const rootValid = createValidFixtureRoot();
    const corePath = path.join(rootValid, 'data', 'sectors', 'south_hill_core.json');
    const coreDoc = JSON.parse(fs.readFileSync(corePath, 'utf8'));
    coreDoc.zoneClassification = {
      rules: [
        {
          priority: 10,
          zone: 'Zone One',
          trailhead_id: 'th-1',
          minLat: 47.6,
          maxLat: 47.65,
        },
      ],
      osmZoneFallback: {
        zone: 'Zone One',
        trailhead_id: 'th-1',
      },
    };
    writeJson(corePath, coreDoc);
    assert.deepEqual(validateRegistry(rootValid).errors, []);

    // Missing rule.zone & missing predicate condition
    const rootBadRule = createValidFixtureRoot();
    const badCorePath = path.join(rootBadRule, 'data', 'sectors', 'south_hill_core.json');
    const badCore = JSON.parse(fs.readFileSync(badCorePath, 'utf8'));
    badCore.zoneClassification = {
      rules: [
        {
          priority: 10,
          zone: '   ',
          trailhead_id: 'th-1',
        },
      ],
    };
    writeJson(badCorePath, badCore);
    const badRuleRes = validateRegistry(rootBadRule);
    assert.ok(badRuleRes.errors.some((e) => /missing non-empty zone/.test(e)));
    assert.ok(badRuleRes.errors.some((e) => /predicate condition/.test(e)));

    // Invalid osmZoneFallback trailhead_id + empty zone
    const rootBadFallback = createValidFixtureRoot();
    const badFbPath = path.join(rootBadFallback, 'data', 'sectors', 'south_hill_core.json');
    const badFb = JSON.parse(fs.readFileSync(badFbPath, 'utf8'));
    badFb.zoneClassification = {
      osmZoneFallback: {
        zone: '',
        trailhead_id: 'missing-th',
      },
    };
    writeJson(badFbPath, badFb);
    const badFbRes = validateRegistry(rootBadFallback);
    assert.ok(badFbRes.errors.some((e) => /osmZoneFallback: missing non-empty zone/.test(e)));
    assert.ok(badFbRes.errors.some((e) => /osmZoneFallback: unknown trailhead_id/.test(e)));

    // Multiple sectors defining osmZoneFallback
    const rootDupFallback = createValidFixtureRoot();
    for (const secId of ['south_hill_core', 'dishman_tower_east']) {
      const p = path.join(rootDupFallback, 'data', 'sectors', `${secId}.json`);
      const d = JSON.parse(fs.readFileSync(p, 'utf8'));
      d.zoneClassification = {
        osmZoneFallback: { zone: 'Zone One', trailhead_id: 'th-1' },
      };
      writeJson(p, d);
    }
    const dupFbRes = validateRegistry(rootDupFallback);
    assert.ok(dupFbRes.errors.some((e) => /Multiple sectors define zoneClassification\.osmZoneFallback/.test(e)));
  });

  it('rejects built landmarks missing properties.title, subtitle, or kind and surfaces sectorErrors in validateBuiltArtifacts', () => {
    const rootBadLandmark = createValidFixtureRoot();
    const lmPath = path.join(rootBadLandmark, 'public', 'data', 'spokane-landmarks.geojson');
    const lmDoc = JSON.parse(fs.readFileSync(lmPath, 'utf8'));
    lmDoc.features[0].properties = { title: 'Only Title', subtitle: '', kind: 'trailhead' };
    writeJson(lmPath, lmDoc);
    const lmRes = validateBuiltArtifacts(rootBadLandmark);
    assert.ok(
      lmRes.errors.some((e) => /spokane-landmarks\.geojson\[0\]: missing properties\.title, subtitle, or kind/.test(e))
    );

    const rootMissingHubs = createValidFixtureRoot();
    fs.unlinkSync(path.join(rootMissingHubs, 'data', 'hubs.json'));
    const builtRes = validateBuiltArtifacts(rootMissingHubs);
    assert.ok(
      builtRes.errors.some((e) => /data\/hubs\.json/.test(e)),
      'Expected validateBuiltArtifacts to surface sectorErrors into errors'
    );
  });
});
