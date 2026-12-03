import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchSpokaneTelemetry } from '../src/utils/telemetry.ts';

test('fetchSpokaneTelemetry deduplicates concurrent in-flight calls and sets low fetch priority', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  let release;
  const gate = new Promise((r) => {
    release = r;
  });

  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    await gate;
    if (String(url).includes('open-meteo')) {
      return {
        ok: true,
        json: async () => ({ current: { us_aqi: 19, pm2_5: 3.4 } }),
      };
    }
    if (String(url).includes('/points/')) {
      return {
        ok: true,
        json: async () => ({
          properties: { forecastHourly: 'https://api.weather.gov/gridpoints/OTX/141,89/forecast/hourly' },
        }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        properties: {
          periods: [{ temperature: 61, windSpeed: '6 mph', windDirection: 'SW', shortForecast: 'Sunny' }],
        },
      }),
    };
  };

  try {
    // Two concurrent calls for South Hill coordinates within the same coarse 0.05-deg / 250ft bucket
    const p1 = fetchSpokaneTelemetry(47.601, -117.394, 2310);
    const p2 = fetchSpokaneTelemetry(47.614, -117.395, 2280);
    await Promise.resolve();
    assert.equal(calls.length, 2, 'Should fire only 1 open-meteo + 1 NWS points request while in flight');
    assert.equal(calls[0].init?.priority, 'low');
    assert.equal(calls[1].init?.priority, 'low');

    release();
    const [r1, r2] = await Promise.all([p1, p2]);
    assert.equal(r1.tempF, 61);
    assert.equal(r2.tempF, 61);
    assert.equal(r1.usAqi, 19);
    assert.equal(calls.length, 3, 'Total requests including hourly forecast should be 3, not 6');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
