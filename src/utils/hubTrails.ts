import type { CameraView, TrailFeature, TrailheadMetadata } from '../types/trails.ts';

export type HubSortMode = 'featured' | 'short' | 'climb';

export interface ZoneHubGroup {
  zone: string;
  hubs: Array<{
    id: string;
    name: string;
    totalCount: number;
    featuredCount: number;
  }>;
}

export function groupTrailheadsByZone<
  TH extends Pick<TrailheadMetadata, 'id' | 'name' | 'zone'>,
  TF extends { properties: Pick<TrailFeature['properties'], 'trailhead_id' | 'hero'> }
>(trailheads: readonly TH[], trails: readonly TF[]): ZoneHubGroup[] {
  const counts = new Map<string, { total: number; featured: number }>();
  for (const trail of trails) {
    const thId = trail.properties.trailhead_id;
    const prev = counts.get(thId) || { total: 0, featured: 0 };
    prev.total += 1;
    if (trail.properties.hero) prev.featured += 1;
    counts.set(thId, prev);
  }

  const byZone = new Map<string, ZoneHubGroup['hubs']>();
  for (const th of trailheads) {
    const c = counts.get(th.id) || { total: 0, featured: 0 };
    let list = byZone.get(th.zone);
    if (!list) {
      list = [];
      byZone.set(th.zone, list);
    }
    list.push({
      id: th.id,
      name: th.name,
      totalCount: c.total,
      featuredCount: c.featured,
    });
  }

  const groups: ZoneHubGroup[] = [];
  for (const [zone, hubs] of byZone.entries()) {
    groups.push({ zone, hubs });
  }
  return groups;
}

export function filterAndSortHubTrails<
  TF extends {
    properties: Pick<
      TrailFeature['properties'],
      'id' | 'name' | 'trailhead_id' | 'hero' | 'length_mi' | 'elevation_gain_ft'
    > & { surface?: string; difficulty?: string };
  }
>(opts: {
  trails: readonly TF[];
  trailheadId: string;
  onlyFeatured: boolean;
  sortBy: HubSortMode;
  query: string;
}): {
  items: TF[];
  totalAtHub: number;
  featuredAtHub: number;
  effectiveOnlyFeatured: boolean;
} {
  const { trails, trailheadId, onlyFeatured, sortBy, query } = opts;
  const hubTrails = trails.filter((t) => t.properties.trailhead_id === trailheadId);
  const featuredTrails = hubTrails.filter((t) => Boolean(t.properties.hero));
  const effectiveOnlyFeatured = onlyFeatured && featuredTrails.length > 0;

  let pool = effectiveOnlyFeatured ? featuredTrails : hubTrails;
  const q = query.trim().toLowerCase();
  if (q) {
    pool = pool.filter((t) => {
      const hay = `${t.properties.name} ${t.properties.surface || ''} ${
        t.properties.difficulty || ''
      }`.toLowerCase();
      return hay.includes(q);
    });
  }

  const items = [...pool].sort((a, b) => {
    if (sortBy === 'short') {
      return a.properties.length_mi - b.properties.length_mi;
    }
    if (sortBy === 'climb') {
      return b.properties.elevation_gain_ft - a.properties.elevation_gain_ft;
    }
    const heroDiff = Number(Boolean(b.properties.hero)) - Number(Boolean(a.properties.hero));
    if (heroDiff !== 0) return heroDiff;
    return b.properties.length_mi - a.properties.length_mi;
  });

  return {
    items,
    totalAtHub: hubTrails.length,
    featuredAtHub: featuredTrails.length,
    effectiveOnlyFeatured,
  };
}

export function stepTrailSelection(
  trailIds: readonly string[],
  currentTrailId: string,
  delta: 1 | -1
): string | null {
  if (trailIds.length === 0) return null;
  const idx = trailIds.indexOf(currentTrailId);
  if (idx === -1) {
    return delta > 0 ? trailIds[0] : trailIds[trailIds.length - 1];
  }
  const nextIdx = Math.max(0, Math.min(trailIds.length - 1, idx + delta));
  return trailIds[nextIdx];
}

export function buildSiblingGlideCamera(
  trail: Pick<TrailFeature, 'geometry'>,
  currentCamera: CameraView
): CameraView {
  const coords = trail.geometry.coordinates;
  if (!coords || coords.length === 0) {
    return currentCamera;
  }
  const mid = coords[Math.floor(coords.length / 2)];
  return {
    center: [mid[0], mid[1]],
    zoom: currentCamera.zoom,
    pitch: currentCamera.pitch,
    bearing: currentCamera.bearing,
  };
}
