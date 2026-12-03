import type { ElevationProfilePoint } from '../types/trails';

export interface HoverProfileStore {
  getSnapshot: () => ElevationProfilePoint | null;
  setPoint: (pt: ElevationProfilePoint | null) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createHoverProfileStore(): HoverProfileStore {
  let current: ElevationProfilePoint | null = null;
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => current,
    setPoint: (next: ElevationProfilePoint | null) => {
      if (current === next) return;
      current = next;
      for (const listener of listeners) {
        listener();
      }
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export const hoverProfileStore = createHoverProfileStore();

export function slopeGradeHex(gradePct: number): string {
  const abs = Math.abs(gradePct);
  if (abs >= 13) return '#f43f5e';
  if (abs >= 6) return '#fbbf24';
  return '#10b981';
}

/**
 * Collapses N elevation profile segments into <= 3 SVG <path> strings grouped by slope color,
 * cutting ~160 <line> DOM nodes down to at most 3 <path> nodes.
 */
export function buildGroupedSlopePaths(
  points: readonly ElevationProfilePoint[],
  toX: (distMi: number) => number,
  toY: (elevFt: number) => number
): Array<{ stroke: string; d: string }> {
  const buckets = new Map<string, string[]>();
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const pt = points[i];
    const stroke = slopeGradeHex(pt.gradePct);
    let parts = buckets.get(stroke);
    if (!parts) {
      parts = [];
      buckets.set(stroke, parts);
    }
    parts.push(
      `M ${toX(prev.distanceMi).toFixed(1)},${toY(prev.elevationFt).toFixed(1)} L ${toX(
        pt.distanceMi
      ).toFixed(1)},${toY(pt.elevationFt).toFixed(1)}`
    );
  }
  const result: Array<{ stroke: string; d: string }> = [];
  for (const [stroke, parts] of buckets.entries()) {
    if (parts.length > 0) {
      result.push({ stroke, d: parts.join(' ') });
    }
  }
  return result;
}

/**
 * Smoothly interpolates between adjacent vertices along an elevation profile for 60fps Fly 3D.
 */
export function interpolateElevationProfile(
  points: readonly ElevationProfilePoint[],
  t: number
): ElevationProfilePoint | null {
  if (points.length === 0) return null;
  if (points.length === 1) return points[0];
  const clamped = Math.max(0, Math.min(1, t));
  const floatIdx = clamped * (points.length - 1);
  const i0 = Math.floor(floatIdx);
  const i1 = Math.min(points.length - 1, i0 + 1);
  const frac = floatIdx - i0;
  const a = points[i0];
  const b = points[i1];
  if (frac === 0 || i0 === i1) return a;

  return {
    index: Math.round(floatIdx),
    distanceMi: a.distanceMi + (b.distanceMi - a.distanceMi) * frac,
    elevationFt: Math.round(a.elevationFt + (b.elevationFt - a.elevationFt) * frac),
    elevationM: Math.round(a.elevationM + (b.elevationM - a.elevationM) * frac),
    gradePct: Number((a.gradePct + (b.gradePct - a.gradePct) * frac).toFixed(1)),
    lng: a.lng + (b.lng - a.lng) * frac,
    lat: a.lat + (b.lat - a.lat) * frac,
  };
}
