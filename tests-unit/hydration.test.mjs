import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createStage2NetworkLoader,
  mergeTrailFeatureCollection,
  mergeTrailFeatureCollections,
  resolvePendingFlyCamera,
  resolveSelectedTrail,
  shouldAccelerateNetworkLoad,
} from '../src/utils/trailHydration.ts';

const featuredTrails = [
  { properties: { id: 'rocket-gulch', name: 'Rocket Gulch' } },
  { properties: { id: 'little-spokane-knothead-loop', name: 'Knothead Valley' } },
];

const allTrails = [
  ...featuredTrails,
  { properties: { id: 'iller-creek-loop', name: 'Iller Creek Loop' } },
];

const featuredIds = new Set(featuredTrails.map((t) => t.properties.id));

test('shouldAccelerateNetworkLoad accelerates on non-hero deep link, Explore tab, or All Trails scope', () => {
  // Default hero load with overview/hero scope stays deferred
  assert.equal(
    shouldAccelerateNetworkLoad({
      initialTrailId: 'rocket-gulch',
      featuredIds,
      activeTab: 'overview',
      commandScope: 'hero',
    }),
    false
  );

  // Non-hero ?trail=iller-creek-loop absent from Stage 1 featuredIds accelerates Stage 2
  assert.equal(
    shouldAccelerateNetworkLoad({
      initialTrailId: 'iller-creek-loop',
      featuredIds,
    }),
    true
  );

  // Opening Explore tab in TrailDrawer accelerates Stage 2 even for hero initial trail
  assert.equal(
    shouldAccelerateNetworkLoad({
      initialTrailId: 'rocket-gulch',
      featuredIds,
      activeTab: 'trails-list',
    }),
    true
  );

  // Switching to All Trails in Command Center accelerates Stage 2
  assert.equal(
    shouldAccelerateNetworkLoad({
      initialTrailId: 'rocket-gulch',
      featuredIds,
      commandScope: 'all',
    }),
    true
  );

  // Before Stage 1 populates featuredIds (empty set), hero default does not prematurely accelerate
  assert.equal(
    shouldAccelerateNetworkLoad({
      initialTrailId: 'rocket-gulch',
      featuredIds: new Set(),
    }),
    false
  );
});

test('resolveSelectedTrail preserves requested non-hero ID while Stage 2 is idle or loading', () => {
  for (const status of ['idle', 'loading']) {
    const res = resolveSelectedTrail(featuredTrails, 'iller-creek-loop', status);
    assert.equal(res.displayTrail?.properties.id, 'rocket-gulch');
    assert.equal(res.resolvedId, 'rocket-gulch');
    assert.equal(res.preserveRequestedId, true);
  }
});

test('resolveSelectedTrail resolves non-hero trail once Stage 2 merges it into features', () => {
  const res = resolveSelectedTrail(allTrails, 'iller-creek-loop', 'loaded');
  assert.equal(res.displayTrail?.properties.id, 'iller-creek-loop');
  assert.equal(res.resolvedId, 'iller-creek-loop');
  assert.equal(res.preserveRequestedId, false);
});

test('resolveSelectedTrail stops preserving unknown ID once networkStatus is loaded or error', () => {
  for (const status of ['loaded', 'error']) {
    const res = resolveSelectedTrail(allTrails, 'non-existent', status);
    assert.equal(res.displayTrail?.properties.id, 'rocket-gulch');
    assert.equal(res.resolvedId, 'rocket-gulch');
    assert.equal(res.preserveRequestedId, false);
  }
});

test('resolveSelectedTrail handles empty features cleanly before Stage 1 completes', () => {
  const pending = resolveSelectedTrail([], 'iller-creek-loop', 'idle');
  assert.equal(pending.displayTrail, null);
  assert.equal(pending.resolvedId, 'rocket-gulch');
  assert.equal(pending.preserveRequestedId, true);
});

test('mergeTrailFeatureCollections preserves featured precedence and deduplicates trail IDs', () => {
  const merged = mergeTrailFeatureCollections(featuredTrails, [
    { properties: { id: 'rocket-gulch', name: 'Duplicate Rocket' } },
    { properties: { id: 'iller-creek-loop', name: 'Iller Creek Loop' } },
  ]);
  assert.deepEqual(
    merged.map((t) => t.properties.name),
    ['Rocket Gulch', 'Knothead Valley', 'Iller Creek Loop']
  );
});

test('createStage2NetworkLoader deduplicates concurrent requests and recovers cleanly after failed fetch', async () => {
  const statuses = [];
  let networkCalls = 0;
  let releaseGate;
  const gate = new Promise((resolve) => {
    releaseGate = resolve;
  });

  const networkPayload = { type: 'FeatureCollection', features: [allTrails[2]] };
  const privatePayload = { type: 'FeatureCollection', features: [] };

  const flakyFetch = async (url) => {
    if (url === './data/spokane-network.geojson') {
      networkCalls += 1;
      if (networkCalls === 1) {
        return { ok: false, status: 503, statusText: 'Service Unavailable', json: async () => ({}) };
      }
      await gate;
      return { ok: true, status: 200, statusText: 'OK', json: async () => networkPayload };
    }
    return { ok: true, status: 200, statusText: 'OK', json: async () => privatePayload };
  };

  let loadedCallbackOrder = [];
  const loader = createStage2NetworkLoader(flakyFetch, {
    onStatusChange: (s) => {
      statuses.push(s);
      loadedCallbackOrder.push(`status:${s}`);
    },
    onLoaded: () => {
      loadedCallbackOrder.push('onLoaded');
    },
  });

  // First attempt fails -> status transitions loading -> error, lock cleared
  await assert.rejects(() => loader.load(), /503/);
  assert.equal(loader.getStatus(), 'error');
  assert.deepEqual(statuses, ['loading', 'error']);

  // Retry while concurrent callers invoke load() -> shares one fetch
  const p1 = loader.load();
  const p2 = loader.load();
  assert.equal(loader.getStatus(), 'loading');
  assert.equal(networkCalls, 2);

  releaseGate();
  const [res1, res2] = await Promise.all([p1, p2]);
  assert.equal(res1.networkGeoJSON, networkPayload);
  assert.equal(res2.networkGeoJSON, networkPayload);
  assert.equal(loader.getStatus(), 'loaded');
  assert.deepEqual(statuses, ['loading', 'error', 'loading', 'loaded']);
  // Ensure onLoaded runs before status transitions to 'loaded' so merged features arrive atomically
  assert.deepEqual(loadedCallbackOrder.slice(-2), ['onLoaded', 'status:loaded']);

  // Subsequent load returns cached data without extra fetch
  const res3 = await loader.load();
  assert.equal(res3.networkGeoJSON, networkPayload);
  assert.equal(networkCalls, 2);
});

test('mergeTrailFeatureCollection updates metadata.trail_count and preserves featured precedence', () => {
  const featured = {
    type: 'FeatureCollection',
    metadata: { generated_at: '2026-11-21T00:00:00Z', dem_source: 'terrarium', trail_count: 2, bbox: [0, 0, 1, 1] },
    features: featuredTrails,
  };
  const network = {
    type: 'FeatureCollection',
    metadata: { generated_at: '2026-11-21T00:00:00Z', dem_source: 'terrarium', trail_count: 2, bbox: [0, 0, 1, 1] },
    features: [
      { properties: { id: 'rocket-gulch', name: 'Duplicate Rocket' } },
      { properties: { id: 'iller-creek-loop', name: 'Iller Creek Loop' } },
    ],
  };
  const merged = mergeTrailFeatureCollection(featured, network);
  assert.equal(merged.metadata.trail_count, 3);
  assert.deepEqual(
    merged.features.map((f) => f.properties.name),
    ['Rocket Gulch', 'Knothead Valley', 'Iller Creek Loop']
  );
});

test('resolvePendingFlyCamera defers non-hero Fly 3D selection until Stage 2 arrives, then centers and clears', () => {
  const thCam = { center: [-117.2842, 47.5905], zoom: 14, pitch: 62, bearing: 165 };
  const trailheads = [{ id: 'dishman-hills-iller-creek', camera: thCam }];
  const stage1Features = [
    { properties: { id: 'rocket-gulch', trailhead_id: 'rocket-gulch-market' } },
  ];
  const stage2Features = [
    ...stage1Features,
    { properties: { id: 'iller-creek-tower-mtn-flank', trailhead_id: 'dishman-hills-iller-creek' } },
  ];

  // Before Stage 2 arrives, non-hero Fly 3D request stays pending
  const waiting = resolvePendingFlyCamera({
    pendingTrailId: 'iller-creek-tower-mtn-flank',
    selectedTrailId: 'iller-creek-tower-mtn-flank',
    features: stage1Features,
    trailheads,
    networkStatus: 'loading',
  });
  assert.equal(waiting.nextPendingTrailId, 'iller-creek-tower-mtn-flank');
  assert.equal(waiting.camera, null);

  // Once Stage 2 loads the non-hero feature, camera resolves and pending ref clears
  const resolved = resolvePendingFlyCamera({
    pendingTrailId: waiting.nextPendingTrailId,
    selectedTrailId: 'iller-creek-tower-mtn-flank',
    features: stage2Features,
    trailheads,
    networkStatus: 'loaded',
  });
  assert.equal(resolved.nextPendingTrailId, null);
  assert.deepEqual(resolved.camera, thCam);

  // If user switched to another trail before Stage 2 completed, stale pending fly does not move camera
  const superseded = resolvePendingFlyCamera({
    pendingTrailId: 'iller-creek-tower-mtn-flank',
    selectedTrailId: 'rocket-gulch',
    features: stage2Features,
    trailheads,
    networkStatus: 'loaded',
  });
  assert.equal(superseded.nextPendingTrailId, null);
  assert.equal(superseded.camera, null);

  // Unknown trail ID after Stage 2 loaded clears pending ref cleanly
  const unknown = resolvePendingFlyCamera({
    pendingTrailId: 'missing-trail',
    selectedTrailId: 'missing-trail',
    features: stage2Features,
    trailheads,
    networkStatus: 'loaded',
  });
  assert.equal(unknown.nextPendingTrailId, null);
  assert.equal(unknown.camera, null);
});

test('createStage2NetworkLoader passes priority low for background loads and omits it when urgent', async () => {
  const seenOptions = [];
  const mockFetch = async (_url, init) => {
    seenOptions.push(init);
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => ({ type: 'FeatureCollection', features: [] }),
    };
  };

  const bgLoader = createStage2NetworkLoader(mockFetch);
  await bgLoader.load({ background: true });
  assert.equal(seenOptions.length, 2);
  assert.equal(seenOptions[0]?.priority, 'low');
  assert.equal(seenOptions[1]?.priority, 'low');

  seenOptions.length = 0;
  const urgentLoader = createStage2NetworkLoader(mockFetch);
  await urgentLoader.load();
  assert.equal(seenOptions.length, 2);
  assert.equal(seenOptions[0]?.priority, undefined);
});
