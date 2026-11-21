import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  isGuideFetchInFlightForTest,
  loadSpokaneGuide,
  prefetchSpokaneGuide,
  resetGuideCacheForTest,
} from '../src/utils/guideLoader.ts';

function makeSamplePayload(tag = 'default') {
  return {
    MONTH_LABELS: ['Jan', 'Feb'],
    COUNTY_SEASON_NOTE_2026: `note-${tag}`,
    CROSS_CORRIDOR_KPIS: [],
    PRE_TRIP_CHECKLIST_2026: [],
    CROSS_BORDER_COMPARISON_ROWS: [],
    OPERATIONAL_CONDITIONS_2026: [],
    SEASONAL_ACCESS_CALENDAR: [],
    CORRIDOR_BENCHMARK_ROUTES: [],
    MASTER_ZONE_REFERENCE: [],
    MICA_PEAK_SUBTRAILS: [],
    BOUNDARY_REALITIES: [],
    NORTH_IDAHO_SUBTRAILS: [],
    SOUTHWEST_TRANSECTS_AND_SUBTRAILS: [],
    SOUTHWEST_AGENCY_SPLITS: [],
    SOUTH_HILL_VALLEY_SUBTRAILS: [],
  };
}

beforeEach(() => {
  resetGuideCacheForTest();
});

test('concurrent and subsequent loadSpokaneGuide calls share one fetch and return the same cached payload', async () => {
  const payload = makeSamplePayload('cached');
  let calls = 0;
  let seenUrl = null;
  let releaseFetch;
  const gate = new Promise((resolve) => {
    releaseFetch = resolve;
  });

  const mockFetch = async (url) => {
    calls += 1;
    seenUrl = url;
    await gate;
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => payload,
    };
  };

  const p1 = loadSpokaneGuide(mockFetch);
  const p2 = loadSpokaneGuide(mockFetch);
  assert.equal(calls, 1, 'concurrent calls must share one in-flight fetch');
  assert.equal(isGuideFetchInFlightForTest(), true, 'in-flight promise must be tracked while pending');

  releaseFetch();
  const [res1, res2] = await Promise.all([p1, p2]);
  assert.equal(isGuideFetchInFlightForTest(), false, 'in-flight promise must clear after resolve');
  assert.equal(seenUrl, './data/spokane-guide.json');
  assert.equal(res1, payload);
  assert.equal(res2, payload);

  const res3 = await loadSpokaneGuide(mockFetch);
  assert.equal(res3, payload);
  assert.equal(calls, 1, 'subsequent call must hit in-memory cache');
});

test('loadSpokaneGuide clears cache on network error so retry recovers cleanly', async () => {
  const payload = makeSamplePayload('recovered-net');
  let calls = 0;

  const mockFetch = async () => {
    calls += 1;
    if (calls === 1) {
      throw new Error('Network offline');
    }
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => payload,
    };
  };

  await assert.rejects(() => loadSpokaneGuide(mockFetch), /Network offline/);
  assert.equal(calls, 1);

  const recovered = await loadSpokaneGuide(mockFetch);
  assert.equal(calls, 2);
  assert.equal(recovered, payload);
});

test('loadSpokaneGuide clears cache on non-OK HTTP status so retry recovers cleanly', async () => {
  const payload = makeSamplePayload('recovered-http');
  let calls = 0;

  const mockFetch = async () => {
    calls += 1;
    if (calls === 1) {
      return {
        ok: false,
        status: 503,
        statusText: 'Service Unavailable',
        json: async () => ({}),
      };
    }
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => payload,
    };
  };

  await assert.rejects(() => loadSpokaneGuide(mockFetch), /503/);
  assert.equal(calls, 1);

  const recovered = await loadSpokaneGuide(mockFetch);
  assert.equal(calls, 2);
  assert.equal(recovered, payload);
});

test('prefetchSpokaneGuide swallows failures without unhandled rejection and allows subsequent load recovery', async () => {
  const payload = makeSamplePayload('after-prefetch-fail');
  let failCalls = 0;
  let okCalls = 0;

  const failingFetch = async () => {
    failCalls += 1;
    throw new Error('Transient prefetch failure');
  };

  const succeedingFetch = async () => {
    okCalls += 1;
    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => payload,
    };
  };

  assert.doesNotThrow(() => {
    prefetchSpokaneGuide(failingFetch);
  });

  // Allow prefetch promise rejection microtasks to settle cleanly
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(failCalls, 1);

  const recovered = await loadSpokaneGuide(succeedingFetch);
  assert.equal(okCalls, 1);
  assert.equal(recovered, payload);
});
