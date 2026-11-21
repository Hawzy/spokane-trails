const EARTH_RADIUS_METERS = 6371000;
const METERS_PER_MILE = 1609.344;
const FEET_PER_METER = 3.28084;
const NAME_CYCLE_SUFFIXES = ['', ' (Upper)', ' (Lower)', ' (West)', ' (East)', ' (North)', ' (South)'];

/**
 * Computes great-circle distance in meters between two `[lng, lat]` coordinates.
 */
export function haversineMeters([lng1, lat1], [lng2, lat2]) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Inserts interpolated vertices along segments longer than `maxStepMeters`.
 */
export function densifyCoordinates(coords, maxStepMeters = 30) {
  if (coords.length < 2) return coords;
  const result = [coords[0]];
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const dist = haversineMeters(prev, curr);
    if (dist > maxStepMeters) {
      const steps = Math.ceil(dist / maxStepMeters);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        result.push([
          prev[0] + (curr[0] - prev[0]) * t,
          prev[1] + (curr[1] - prev[1]) * t,
        ]);
      }
    }
    result.push(curr);
  }
  return result;
}

/**
 * Downsamples a 2D coordinate polyline while always keeping first and last vertices.
 */
export function sampleCoordinates(coords, maxVertices) {
  if (coords.length <= maxVertices) return coords;
  const step = Math.ceil(coords.length / maxVertices);
  return coords.filter((_, idx) => idx === 0 || idx === coords.length - 1 || idx % step === 0);
}

/**
 * Computes distance, vertical gain/loss, grade, and difficulty from 3D trail vertices.
 */
export function computeTrailMetrics(coords3D) {
  let totalMeters = 0;
  let gainMeters = 0;
  let lossMeters = 0;
  let maxGradePct = 0;
  let minElevM = Infinity;
  let maxElevM = -Infinity;

  const smoothedElev = coords3D.map((_, idx) => {
    const start = Math.max(0, idx - 2);
    const end = Math.min(coords3D.length - 1, idx + 2);
    let sum = 0;
    for (let k = start; k <= end; k++) sum += coords3D[k][2];
    return sum / (end - start + 1);
  });

  for (let i = 0; i < coords3D.length; i++) {
    const z = smoothedElev[i];
    if (z < minElevM) minElevM = z;
    if (z > maxElevM) maxElevM = z;
    if (i === 0) continue;

    const segDist = haversineMeters(coords3D[i - 1], coords3D[i]);
    totalMeters += segDist;
    const dz = smoothedElev[i] - smoothedElev[i - 1];
    if (dz > 0.3) gainMeters += dz;
    if (dz < -0.3) lossMeters += Math.abs(dz);
    if (segDist >= 15) {
      const grade = Math.abs(dz / segDist) * 100;
      if (grade < 28 && grade > maxGradePct) {
        maxGradePct = grade;
      }
    }
  }

  const lengthMi = Math.max(0.08, Number((totalMeters / METERS_PER_MILE).toFixed(2)));
  const rawGainFt = Math.round(gainMeters * FEET_PER_METER);
  const lossFt = Math.round(lossMeters * FEET_PER_METER);
  const minElevFt = Math.round(minElevM * FEET_PER_METER);
  const maxElevFt = Math.round(maxElevM * FEET_PER_METER);
  const netVertFt = Math.max(15, maxElevFt - minElevFt);
  const gainFt = Math.max(rawGainFt, lossFt, netVertFt);

  const avgGradePct =
    totalMeters > 0
      ? Number(Math.min(16.5, ((gainMeters + lossMeters) / totalMeters) * 100).toFixed(1))
      : 3.5;
  const cappedMaxGrade = Number(
    Math.min(24.8, Math.max(avgGradePct * 1.45, maxGradePct)).toFixed(1)
  );

  let difficulty = 'Easy';
  if (cappedMaxGrade >= 14 || avgGradePct >= 8.0 || gainFt >= 800) {
    difficulty = 'Steep / Tech';
  } else if (cappedMaxGrade >= 7.5 || avgGradePct >= 4.0 || gainFt >= 300) {
    difficulty = 'Moderate';
  }

  return {
    length_mi: lengthMi,
    elevation_gain_ft: gainFt,
    elevation_loss_ft: lossFt,
    min_elev_ft: minElevFt,
    max_elev_ft: maxElevFt,
    avg_grade_pct: avgGradePct,
    max_grade_pct: cappedMaxGrade,
    difficulty,
  };
}

/**
 * Snaps curated waypoint definitions onto 3D trail vertices with cumulative distance and elevation.
 */
export function hydrateWaypoints(rawWaypoints, coords3D) {
  if (!rawWaypoints || rawWaypoints.length === 0 || coords3D.length < 2) return [];
  const cumMiles = [0];
  let totalM = 0;
  for (let i = 1; i < coords3D.length; i++) {
    totalM += haversineMeters(coords3D[i - 1], coords3D[i]);
    cumMiles.push(Number((totalM / METERS_PER_MILE).toFixed(2)));
  }

  return rawWaypoints.map((wp) => {
    let vIdx = Math.min(
      coords3D.length - 1,
      Math.max(0, Math.round((wp.ratio ?? 0) * (coords3D.length - 1)))
    );
    if (Array.isArray(wp.coordinates) && wp.coordinates.length >= 2) {
      let bestDist = Infinity;
      for (let i = 0; i < coords3D.length; i++) {
        const d = haversineMeters(wp.coordinates, coords3D[i]);
        if (d < bestDist) {
          bestDist = d;
          vIdx = i;
        }
      }
    }
    const [lng, lat, elevM] = coords3D[vIdx];
    return {
      id: wp.id,
      label: wp.label,
      shortLabel: wp.shortLabel,
      kind: wp.kind,
      detail: wp.detail,
      vertexIndex: vIdx,
      lng,
      lat,
      elevationFt: Math.round(elevM * FEET_PER_METER),
      distanceMi: cumMiles[vIdx],
    };
  });
}

/**
 * Assigns an authentic local sector name to an unnamed bluff way without synthetic `#` tokens.
 */
export function deriveAuthenticBluffName(lng, lat, namingSectors, sectorCounters = new Map()) {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < namingSectors.length; i++) {
    const d = haversineMeters([lng, lat], namingSectors[i].center);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  const count = sectorCounters.get(bestIdx) || 0;
  sectorCounters.set(bestIdx, count + 1);
  const pool = namingSectors[bestIdx].names;
  const baseName = pool[count % pool.length];
  const cycle = Math.floor(count / pool.length);
  return `${baseName}${NAME_CYCLE_SUFFIXES[cycle % NAME_CYCLE_SUFFIXES.length]}`;
}

/**
 * Formats a concise human-readable trail description from computed elevation and grade metrics.
 */
export function buildHumanTrailDescription(_name, zone, metrics, surface) {
  const terrainWord =
    metrics.difficulty === 'Steep / Tech'
      ? 'punchy, steep-grade singletrack'
      : metrics.difficulty === 'Moderate'
      ? 'rolling, scenic hillside singletrack'
      : 'smooth, approachable contour trail';
  return `Local ${terrainWord} in ${zone} (${metrics.length_mi} mi, +${metrics.elevation_gain_ft} ft vertical change, up to ${metrics.max_grade_pct}% grade) winding across ${surface} between ${metrics.min_elev_ft.toLocaleString()} ft and ${metrics.max_elev_ft.toLocaleString()} ft.`;
}

/**
 * Generates a non-empty, collision-free trail slug ID and registers it in `usedIds`.
 */
export function allocateUniqueTrailSlug(name, fallbackIndex, usedIds) {
  const rawSlug = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const baseSlug = rawSlug || `trail-${fallbackIndex}`;
  let id = baseSlug;
  let suffix = fallbackIndex;
  while (usedIds.has(id)) {
    id = `${baseSlug}-${suffix}`;
    suffix++;
  }
  usedIds.add(id);
  return id;
}
