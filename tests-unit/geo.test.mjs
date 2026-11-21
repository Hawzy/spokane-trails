import test from 'node:test';
import assert from 'node:assert/strict';
import {
  haversineDistanceMiles,
  initialBearingDegrees,
  createCirclePolygonFeature,
} from '../src/utils/geodesic.ts';

const REGAL_57TH = [-117.3695, 47.6025];
const ROCKET_GULCH = [-117.39927, 47.61374];

test('haversineDistanceMiles matches @turf/turf for Spokane landmarks and returns 0 for identical coords', () => {
  const dist = haversineDistanceMiles(REGAL_57TH, ROCKET_GULCH);
  // Known @turf/turf v7.1.0 distance: 1.5894148835160076 mi
  assert.ok(Math.abs(dist - 1.58941488) < 0.001, `expected ~1.5894 mi, got ${dist}`);
  assert.equal(haversineDistanceMiles(REGAL_57TH, REGAL_57TH), 0);
});

test('initialBearingDegrees matches @turf/turf (~299 deg NW) and cardinal bearings', () => {
  const bearing = initialBearingDegrees(REGAL_57TH, ROCKET_GULCH);
  // Known @turf/turf v7.1.0 bearing: -60.73949667 -> normalized 299.2605033 deg
  assert.ok(Math.abs(bearing - 299.2605) < 0.1, `expected ~299.26 deg, got ${bearing}`);
  assert.equal(Math.round(bearing) % 360, 299);

  assert.ok(Math.abs(initialBearingDegrees([0, 0], [0, 1]) - 0) < 1e-6);
  assert.ok(Math.abs(initialBearingDegrees([0, 0], [1, 0]) - 90) < 1e-6);
  assert.ok(Math.abs(initialBearingDegrees([0, 0], [0, -1]) - 180) < 1e-6);
  assert.ok(Math.abs(initialBearingDegrees([0, 0], [-1, 0]) - 270) < 1e-6);
});

test('createCirclePolygonFeature builds a closed 72-step (73-vertex) 5-mile polygon', () => {
  const feature = createCirclePolygonFeature(REGAL_57TH, 5);
  assert.equal(feature.type, 'Feature');
  assert.deepEqual(feature.properties, {});
  assert.equal(feature.geometry.type, 'Polygon');
  assert.equal(feature.geometry.coordinates.length, 1);

  const ring = feature.geometry.coordinates[0];
  assert.equal(ring.length, 73);
  assert.deepEqual(ring[0], ring[ring.length - 1]);

  // First vertex is due north (~47.674866) matching @turf/turf circle
  assert.ok(Math.abs(ring[0][0] - REGAL_57TH[0]) < 1e-6);
  assert.ok(Math.abs(ring[0][1] - 47.674866) < 1e-4);

  // Every vertex on the ring should be ~5 miles from center
  for (const pt of ring) {
    const d = haversineDistanceMiles(REGAL_57TH, pt);
    assert.ok(Math.abs(d - 5) < 0.005, `expected vertex radius ~5 mi, got ${d}`);
  }
});
