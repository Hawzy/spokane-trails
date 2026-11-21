const EARTH_RADIUS_MILES = 3958.7613;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export const METERS_PER_MILE = 1609.344;

export type LngLat = [number, number];

export function haversineDistanceMiles(from: LngLat, to: LngLat): number {
  if (from[0] === to[0] && from[1] === to[1]) return 0;

  const lat1 = from[1] * DEG_TO_RAD;
  const lat2 = to[1] * DEG_TO_RAD;
  const dLat = (to[1] - from[1]) * DEG_TO_RAD;
  const dLng = (to[0] - from[0]) * DEG_TO_RAD;

  const sinHalfLat = Math.sin(dLat / 2);
  const sinHalfLng = Math.sin(dLng / 2);
  const a =
    sinHalfLat * sinHalfLat +
    Math.cos(lat1) * Math.cos(lat2) * sinHalfLng * sinHalfLng;

  return (
    2 *
    EARTH_RADIUS_MILES *
    Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)))
  );
}

export function initialBearingDegrees(from: LngLat, to: LngLat): number {
  const lat1 = from[1] * DEG_TO_RAD;
  const lat2 = to[1] * DEG_TO_RAD;
  const dLng = (to[0] - from[0]) * DEG_TO_RAD;

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

  return (Math.atan2(y, x) * RAD_TO_DEG + 360) % 360;
}

export function createCirclePolygonFeature(
  center: LngLat,
  radiusMiles: number,
  steps = 72
): {
  type: 'Feature';
  properties: Record<string, never>;
  geometry: {
    type: 'Polygon';
    coordinates: [number, number][][];
  };
} {
  const lat1 = center[1] * DEG_TO_RAD;
  const lng1 = center[0] * DEG_TO_RAD;
  const angularDist = radiusMiles / EARTH_RADIUS_MILES;
  const sinLat1 = Math.sin(lat1);
  const cosLat1 = Math.cos(lat1);
  const sinAng = Math.sin(angularDist);
  const cosAng = Math.cos(angularDist);

  const ring: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const bearingRad = (i * -2 * Math.PI) / steps;
    const lat2 = Math.asin(
      sinLat1 * cosAng + cosLat1 * sinAng * Math.cos(bearingRad)
    );
    const lng2 =
      lng1 +
      Math.atan2(
        Math.sin(bearingRad) * sinAng * cosLat1,
        cosAng - sinLat1 * Math.sin(lat2)
      );
    ring.push([lng2 * RAD_TO_DEG, lat2 * RAD_TO_DEG]);
  }
  ring.push([ring[0][0], ring[0][1]]);

  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [ring],
    },
  };
}
