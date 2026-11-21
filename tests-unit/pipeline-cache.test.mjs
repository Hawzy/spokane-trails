import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fetchOsmSupplementByBboxes } from '../scripts/pipeline/osm.mjs';
import { sampleElevationMeters } from '../scripts/pipeline/dem.mjs';
import { allocateUniqueTrailSlug } from '../scripts/pipeline/metrics.mjs';

const tempDirs = [];

function makeTempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('pipeline cache guards and slug allocation', () => {
  it('fetchOsmSupplementByBboxes does not write empty cache file on 0-way failed fetch', async () => {
    const cacheDir = path.join(makeTempDir('trails-osm-cache-'), '.cache');
    const cacheFileName = 'osm-test-supplement.json';
    const cachePath = path.join(cacheDir, cacheFileName);

    const failingFetch = async () => ({
      ok: false,
      status: 503,
      json: async () => ({ elements: [] }),
    });

    const ways = await fetchOsmSupplementByBboxes(
      cacheDir,
      cacheFileName,
      'Test Supplement',
      [{ label: 'Test Box', box: '-117.42,47.60,-117.39,47.62' }],
      { fetchFn: failingFetch }
    );

    assert.deepEqual(ways, []);
    assert.equal(fs.existsSync(cachePath), false, 'Must not freeze empty { elements: [] } cache file');
  });

  it('fetchOsmSupplementByBboxes writes and reuses cache when valid ways are returned', async () => {
    const cacheDir = makeTempDir('trails-osm-ok-');
    const cacheFileName = 'osm-test-ok.json';
    const cachePath = path.join(cacheDir, cacheFileName);

    let fetchCalls = 0;
    const okFetch = async () => {
      fetchCalls += 1;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          elements: [
            { type: 'node', id: 1, lon: -117.4, lat: 47.61 },
            { type: 'node', id: 2, lon: -117.401, lat: 47.611 },
            { type: 'way', id: 100, nodes: [1, 2], tags: { highway: 'path', name: 'Test Rim' } },
          ],
        }),
      };
    };

    const first = await fetchOsmSupplementByBboxes(
      cacheDir,
      cacheFileName,
      'Test OK',
      [{ label: 'Box 1', box: '-117.42,47.60,-117.39,47.62' }],
      { fetchFn: okFetch }
    );
    assert.equal(first.length, 1);
    assert.equal(fetchCalls, 1);
    assert.equal(fs.existsSync(cachePath), true);

    const throwingFetch = async () => {
      throw new Error('Should not hit network when cache exists');
    };
    const second = await fetchOsmSupplementByBboxes(
      cacheDir,
      cacheFileName,
      'Test OK',
      [{ label: 'Box 1', box: '-117.42,47.60,-117.39,47.62' }],
      { fetchFn: throwingFetch }
    );
    assert.equal(second.length, 1);
    assert.equal(second[0].id, 100);
  });

  it('sampleElevationMeters does not create cacheDir when tile exists in memory cache', async () => {
    const missingCacheDir = path.join(makeTempDir('trails-dem-'), 'nested-terrarium-never-created');
    const tileCache = new Map();
    // Terrarium pixel for 650.0m: 650 + 32768 = 33418 -> R=130 (33280), G=138, B=0
    const rgba = Buffer.alloc(256 * 256 * 4);
    for (let i = 0; i < 256 * 256; i++) {
      rgba[i * 4] = 130;
      rgba[i * 4 + 1] = 138;
      rgba[i * 4 + 2] = 0;
      rgba[i * 4 + 3] = 255;
    }

    // Tile coordinates for (-117.4, 47.61) at z=14
    const n = 2 ** 14;
    const tileX = Math.floor(((-117.4 + 180) / 360) * n);
    const latRad = (47.61 * Math.PI) / 180;
    const tileY = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
    tileCache.set(`14-${tileX}-${tileY}`, { width: 256, height: 256, data: rgba });

    const elev = await sampleElevationMeters(-117.4, 47.61, 14, {
      cacheDir: missingCacheDir,
      tileCache,
    });
    assert.equal(elev, 650);
    assert.equal(fs.existsSync(missingCacheDir), false, 'Should not create cacheDir on memory cache hit');
  });

  it('allocateUniqueTrailSlug handles empty slugs and chained collisions cleanly', () => {
    const usedIds = new Set(['pine-ridge', 'pine-ridge-2']);
    assert.equal(allocateUniqueTrailSlug('---🌲---', 1, usedIds), 'trail-1');
    assert.equal(allocateUniqueTrailSlug('---🌲---', 2, usedIds), 'trail-2');
    assert.equal(allocateUniqueTrailSlug('Pine Ridge', 2, usedIds), 'pine-ridge-3');
    assert.equal(allocateUniqueTrailSlug('Cedar Creek', 3, usedIds), 'cedar-creek');
  });
});
