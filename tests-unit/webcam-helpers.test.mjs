import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWebcamActionLinks,
  deriveTrailheadStagingIntel,
  resolveAssociatedTrails,
} from '../src/utils/webcamHelpers.ts';

const sampleTrails = [
  {
    properties: {
      id: 'glenrose-cliff-loop',
      name: 'Glenrose Cliff Trail (Thierman Access)',
      trailhead_id: 'dishman-glenrose-phillips',
      hero: true,
      length_mi: 4.4,
      elevation_gain_ft: 820,
    },
  },
  {
    properties: {
      id: 'phillips-creek-loop',
      name: 'Phillips Creek Loop (Sunderland Dr)',
      trailhead_id: 'dishman-glenrose-phillips',
      hero: false,
      length_mi: 3.1,
      elevation_gain_ft: 540,
    },
  },
  {
    properties: {
      id: 'other-trail',
      name: 'Rocket Gulch',
      trailhead_id: 'rocket-gulch-market',
      hero: true,
      length_mi: 1.3,
      elevation_gain_ft: 384,
    },
  },
];

test('resolveAssociatedTrails filters by trailhead_id and prioritizes camera sub-unit keyword matches', () => {
  const phillipsMatches = resolveAssociatedTrails(
    sampleTrails,
    'dishman-glenrose-phillips',
    'Phillips Creek East Trailhead Cam (Sunderland Dr)'
  );
  assert.equal(phillipsMatches.length, 2);
  assert.equal(phillipsMatches[0].properties.id, 'phillips-creek-loop');
  assert.equal(phillipsMatches[1].properties.id, 'glenrose-cliff-loop');

  const glenroseMatches = resolveAssociatedTrails(
    sampleTrails,
    'dishman-glenrose-phillips',
    'Glenrose Unit West Trailhead Cam (Thierman Rd)'
  );
  assert.equal(glenroseMatches[0].properties.id, 'glenrose-cliff-loop');
});

test('buildWebcamActionLinks labels provider accurately and strictly deduplicates URLs', () => {
  const countyCam = {
    id: 'phillips-creek-cam',
    title: 'Phillips Creek East Trailhead Cam',
    provider: 'Spokane County Parks',
    page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
    status_note: 'Live parking cam',
    elevation_ft: 2290,
  };
  const trailhead = {
    links: {
      street_view: 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=47.6194,-117.2736',
      google_maps: 'https://www.google.com/maps/dir/?api=1&destination=47.6194,-117.2736',
      wta: 'https://www.wta.org/go-hiking/hikes/glenrose-trail',
      trailforks: 'https://www.trailforks.com/',
      alltrails: 'https://www.alltrails.com/',
    },
  };

  const countyActions = buildWebcamActionLinks(countyCam, trailhead);
  assert.equal(countyActions.primaryLink.label, 'Open Spokane County Live Cam');
  const allUrls = [
    countyActions.primaryLink.href,
    ...countyActions.secondaryLinks.map((l) => l.href),
  ];
  assert.equal(new Set(allUrls).size, allUrls.length, 'Must never emit duplicate action URLs');

  const idahoCam = {
    ...countyCam,
    id: 'itd-us95-plummer-cam',
    provider: 'Idaho 511 (ITD)',
    page_url: 'https://511.idaho.gov/',
  };
  const idahoActions = buildWebcamActionLinks(idahoCam, trailhead);
  assert.equal(idahoActions.primaryLink.label, 'Open Idaho 511 Live Cam');
});

test('deriveTrailheadStagingIntel uses real cam status_note, rules, and NWS freeze/precip conditions without fake % Full math', () => {
  const cam = {
    id: 'phillips-creek-cam',
    title: 'Phillips Creek East Trailhead Cam',
    provider: 'Spokane County Parks',
    page_url: 'https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List',
    status_note: 'Spokane County Sunderland Dr trailhead lot & lower draw camera',
    elevation_ft: 2290,
  };
  const trailhead = {
    pass_required: 'Free ($0 — County Conservation Futures)',
    surface: 'Granite singletrack & pine duff',
    shade_pct: 58,
    rules: {
      dogs_allowed: true,
      bikes_allowed: true,
    },
  };
  const coldTelemetry = {
    loading: false,
    tempF: 34,
    windMph: '4 mph',
    windDir: 'NE',
    shortForecast: 'Mostly Cloudy',
    usAqi: 26,
    pm25: 5.1,
    aqiLabel: 'Clear Air',
    aqiColor: '',
    hourly: [],
    updatedAt: 'Live',
  };

  const intel = deriveTrailheadStagingIntel(cam, trailhead, coldTelemetry);
  assert.equal(intel.cameraFeedNote, cam.status_note);
  assert.doesNotMatch(intel.cameraFeedNote, /% Full/i);
  assert.doesNotMatch(intel.accessSummary, /% Full/i);
  assert.doesNotMatch(intel.weatherSurfaceHint, /Tacky Hero Dirt/i);
  assert.match(intel.weatherSurfaceHint, /34°F/);
  assert.match(intel.weatherSurfaceHint, /frost|freeze/i);
});
