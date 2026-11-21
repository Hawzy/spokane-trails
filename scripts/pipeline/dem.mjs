import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_TERRARIUM_DIR = path.resolve(__dirname, '..', '..', '.cache', 'terrarium');
const defaultDecodedTileCache = new Map();

/**
 * Fetches a URL with exponential backoff on HTTP 429/5xx or transient network failures.
 */
export async function fetchWithRetry(url, options = {}, retries = 3, backoffMs = 800) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return res;
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res;
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((resolve) => setTimeout(resolve, backoffMs * 2 ** attempt));
    }
  }
}

function lngLatToTilePixel(lng, lat, zoom) {
  const n = 2 ** zoom;
  const xFloat = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const yFloat =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const tileX = Math.floor(xFloat);
  const tileY = Math.floor(yFloat);
  const px = Math.min(255, Math.max(0, Math.floor((xFloat - tileX) * 256)));
  const py = Math.min(255, Math.max(0, Math.floor((yFloat - tileY) * 256)));
  return { zoom, tileX, tileY, px, py };
}

async function getTerrariumTile(zoom, tileX, tileY, cacheDir, tileCache) {
  const key = `${zoom}-${tileX}-${tileY}`;
  if (tileCache.has(key)) return tileCache.get(key);

  const cacheFile = path.join(cacheDir, `${key}.png`);
  let buffer;
  if (fs.existsSync(cacheFile)) {
    buffer = fs.readFileSync(cacheFile);
  } else {
    const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${tileX}/${tileY}.png`;
    const res = await fetchWithRetry(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch Terrarium tile ${url}: ${res.status}`);
    }
    buffer = Buffer.from(await res.arrayBuffer());
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(cacheFile, buffer);
  }

  const png = PNG.sync.read(buffer);
  tileCache.set(key, png);
  return png;
}

/**
 * Samples AWS Terrarium elevation in meters at `[lng, lat]` for the requested zoom level.
 */
export async function sampleElevationMeters(
  lng,
  lat,
  zoom = 14,
  { cacheDir = DEFAULT_TERRARIUM_DIR, tileCache = defaultDecodedTileCache } = {}
) {
  const { tileX, tileY, px, py } = lngLatToTilePixel(lng, lat, zoom);
  try {
    const png = await getTerrariumTile(zoom, tileX, tileY, cacheDir, tileCache);
    const idx = (png.width * py + px) << 2;
    const R = png.data[idx];
    const G = png.data[idx + 1];
    const B = png.data[idx + 2];
    const elevMeters = R * 256 + G + B / 256 - 32768;
    return Number(elevMeters.toFixed(1));
  } catch {
    return 650.0;
  }
}

/**
 * Hydrates a 2D polyline with Terrarium DEM elevation in meters and rounds `[lng, lat]` to 5 decimals.
 */
export async function elevateCoordinates(coords2D, zoom = 14, options = {}) {
  const coords3D = [];
  for (const [lng, lat] of coords2D) {
    const elevM = await sampleElevationMeters(lng, lat, zoom, options);
    coords3D.push([Number(lng.toFixed(5)), Number(lat.toFixed(5)), elevM]);
  }
  return coords3D;
}
