import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSiblingGlideCamera,
  filterAndSortHubTrails,
  groupTrailheadsByZone,
  stepTrailSelection,
} from '../src/utils/hubTrails.ts';

const sampleTrailheads = [
  {
    id: 'rocket-gulch-market',
    name: 'Rocket Gulch & High Drive Bluff',
    zone: 'South Hill / High Drive Bluff',
  },
  {
    id: 'antoine-peak-west',
    name: 'Antoine Peak West',
    zone: 'Spokane Valley / North',
  },
];

const sampleTrails = [
  {
    properties: {
      id: 'rg-short',
      name: 'Rocket Gulch',
      trailhead_id: 'rocket-gulch-market',
      hero: true,
      length_mi: 1.3,
      elevation_gain_ft: 384,
    },
    geometry: {
      type: 'LineString',
      coordinates: [
        [-117.4, 47.61, 700],
        [-117.41, 47.62, 600],
      ],
    },
  },
  {
    properties: {
      id: 'rg-long-climb',
      name: 'High Drive Spine',
      trailhead_id: 'rocket-gulch-market',
      hero: false,
      length_mi: 4.8,
      elevation_gain_ft: 640,
    },
    geometry: {
      type: 'LineString',
      coordinates: [
        [-117.4, 47.6, 700],
        [-117.42, 47.63, 710],
      ],
    },
  },
  {
    properties: {
      id: 'antoine-net',
      name: 'Antoine Summit Loop',
      trailhead_id: 'antoine-peak-west',
      hero: false,
      length_mi: 5.2,
      elevation_gain_ft: 1120,
    },
    geometry: {
      type: 'LineString',
      coordinates: [
        [-117.18, 47.75, 800],
        [-117.17, 47.76, 950],
      ],
    },
  },
];

test('groupTrailheadsByZone groups hubs by zone with total and featured trail counts', () => {
  const groups = groupTrailheadsByZone(sampleTrailheads, sampleTrails);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].hubs[0].totalCount, 2);
  assert.equal(groups[0].hubs[0].featuredCount, 1);
  assert.equal(groups[1].hubs[0].featuredCount, 0);
});

test('filterAndSortHubTrails filters, sorts, and falls back when a hub has 0 featured trails', () => {
  const rgFeatured = filterAndSortHubTrails({
    trails: sampleTrails,
    trailheadId: 'rocket-gulch-market',
    onlyFeatured: true,
    sortBy: 'featured',
    query: '',
  });
  assert.equal(rgFeatured.effectiveOnlyFeatured, true);
  assert.deepEqual(
    rgFeatured.items.map((t) => t.properties.id),
    ['rg-short']
  );

  // Review Focus #3: hub with 0 hero trails falls back to showing all trails at hub
  const antoineFallback = filterAndSortHubTrails({
    trails: sampleTrails,
    trailheadId: 'antoine-peak-west',
    onlyFeatured: true,
    sortBy: 'featured',
    query: '',
  });
  assert.equal(antoineFallback.effectiveOnlyFeatured, false);
  assert.deepEqual(
    antoineFallback.items.map((t) => t.properties.id),
    ['antoine-net']
  );

  const rgClimb = filterAndSortHubTrails({
    trails: sampleTrails,
    trailheadId: 'rocket-gulch-market',
    onlyFeatured: false,
    sortBy: 'climb',
    query: 'spine',
  });
  assert.deepEqual(
    rgClimb.items.map((t) => t.properties.id),
    ['rg-long-climb']
  );
});

test('stepTrailSelection steps forward/backward and handles missing active trail', () => {
  const ids = ['a', 'b', 'c'];
  assert.equal(stepTrailSelection(ids, 'a', 1), 'b');
  assert.equal(stepTrailSelection(ids, 'c', 1), 'c');
  assert.equal(stepTrailSelection(ids, 'a', -1), 'a');
  assert.equal(stepTrailSelection(ids, 'unknown', 1), 'a');
  assert.equal(stepTrailSelection([], 'a', 1), null);
});

test('buildSiblingGlideCamera moves center to trail midpoint while preserving zoom, pitch, and bearing', () => {
  const cam = buildSiblingGlideCamera(sampleTrails[0], {
    center: [-117.3695, 47.6025],
    zoom: 15.8,
    pitch: 67,
    bearing: 42,
  });
  assert.deepEqual(cam.center, [-117.41, 47.62]);
  assert.equal(cam.zoom, 15.8);
  assert.equal(cam.pitch, 67);
  assert.equal(cam.bearing, 42);
});
