import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGroupedSlopePaths,
  createHoverProfileStore,
  interpolateElevationProfile,
} from '../src/utils/hoverStore.ts';

test('createHoverProfileStore notifies subscribers on change and skips identical snapshots', () => {
  const store = createHoverProfileStore();
  let notifications = 0;
  const unsub = store.subscribe(() => {
    notifications += 1;
  });

  assert.equal(store.getSnapshot(), null);
  const pt = {
    index: 3,
    distanceMi: 0.42,
    elevationFt: 2150,
    gradePct: -11.2,
    lng: -117.401,
    lat: 47.614,
  };
  store.setPoint(pt);
  assert.equal(store.getSnapshot(), pt);
  assert.equal(notifications, 1);

  // Setting identical reference does not notify again
  store.setPoint(pt);
  assert.equal(notifications, 1);

  store.setPoint(null);
  assert.equal(store.getSnapshot(), null);
  assert.equal(notifications, 2);

  unsub();
  store.setPoint(pt);
  assert.equal(notifications, 2);
});

test('interpolateElevationProfile smoothly interpolates coordinates, distance, and elevation', () => {
  const pts = [
    { index: 0, distanceMi: 0, elevationFt: 2000, elevationM: 610, gradePct: 4, lng: -117.4, lat: 47.6 },
    { index: 1, distanceMi: 1, elevationFt: 2200, elevationM: 671, gradePct: 16, lng: -117.38, lat: 47.62 },
  ];
  const mid = interpolateElevationProfile(pts, 0.5);
  assert.ok(mid);
  assert.ok(Math.abs(mid.distanceMi - 0.5) < 1e-6);
  assert.equal(mid.elevationFt, 2100);
  assert.ok(Math.abs(mid.lng - -117.39) < 1e-6);
  assert.ok(Math.abs(mid.lat - 47.61) < 1e-6);
  assert.equal(mid.index, 1);
});

test('buildGroupedSlopePaths collapses per-vertex segments into at most 3 grade-bucket SVG paths', () => {
  const pts = [
    { index: 0, distanceMi: 0, elevationFt: 2000, gradePct: 0, lng: 0, lat: 0 },
    { index: 1, distanceMi: 0.2, elevationFt: 2010, gradePct: 3, lng: 0, lat: 0 },
    { index: 2, distanceMi: 0.4, elevationFt: 2040, gradePct: 9, lng: 0, lat: 0 },
    { index: 3, distanceMi: 0.6, elevationFt: 2120, gradePct: 18, lng: 0, lat: 0 },
    { index: 4, distanceMi: 0.8, elevationFt: 2130, gradePct: 4, lng: 0, lat: 0 },
  ];
  const groups = buildGroupedSlopePaths(
    pts,
    (d) => d * 100,
    (e) => e - 2000
  );
  assert.equal(groups.length, 3);
  assert.ok(groups.every((g) => g.d.startsWith('M ')));
});
