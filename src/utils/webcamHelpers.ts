import type {
  LiveTelemetry,
  TrailFeature,
  TrailheadLinks,
  WebcamInfo,
} from '../types/trails';

const STOP_WORDS = new Set([
  'trailhead',
  'cam',
  'camera',
  'webcams',
  'webcam',
  'parking',
  'conditions',
  'weather',
  'corridor',
  'recon',
  'unit',
  'east',
  'west',
  'north',
  'south',
  'area',
  'conservation',
  'spokane',
  'park',
  'live',
  'road',
  'traffic',
]);

function extractCamKeywords(camTitle?: string): string[] {
  if (!camTitle) return [];
  return camTitle
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
}

export function resolveAssociatedTrails<
  T extends {
    properties: {
      id: string;
      name: string;
      trailhead_id: string;
      hero?: boolean;
      length_mi: number;
      elevation_gain_ft: number;
    };
  }
>(trails: readonly T[], trailheadId: string, camTitle?: string): T[] {
  const keywords = extractCamKeywords(camTitle);
  const matches = trails.filter((t) => t.properties.trailhead_id === trailheadId);

  const scoreTrail = (t: T): number => {
    const lowerName = t.properties.name.toLowerCase();
    let score = 0;
    for (const kw of keywords) {
      if (lowerName.includes(kw)) score += 10;
    }
    if (t.properties.hero) score += 3;
    return score;
  };

  return [...matches].sort((a, b) => {
    const diff = scoreTrail(b) - scoreTrail(a);
    if (diff !== 0) return diff;
    return b.properties.length_mi - a.properties.length_mi;
  });
}

export interface WebcamActionLink {
  label: string;
  href: string;
}

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

export function resolveProviderButtonLabel(provider: string): string {
  const p = provider.toLowerCase();
  if (p.includes('spokane county')) return 'Open Spokane County Live Cam';
  if (p.includes('idaho 511') || p.includes('itd')) return 'Open Idaho 511 Live Cam';
  if (p.includes('wsdot')) return 'Open WSDOT Traffic & Weather Cam';
  if (p.includes('nordic') || p.includes('mt. spokane')) return 'Open Mt. Spokane Live Snow Cam';
  if (p.includes('turnbull') || p.includes('usfws')) return 'Open Turnbull NWR Status';
  if (p.includes('city of spokane')) return 'Open Spokane Corridor Info';
  if (p.includes('cda')) return 'Open Coeur d’Alene Live Cam';
  return 'Open Official Camera Feed';
}

export function buildWebcamActionLinks(
  cam: Pick<WebcamInfo, 'provider' | 'page_url'>,
  trailhead: { links: TrailheadLinks }
): {
  primaryLink: WebcamActionLink;
  secondaryLinks: WebcamActionLink[];
} {
  const seen = new Set<string>();
  const primaryHref = cam.page_url;
  seen.add(normalizeUrl(primaryHref));

  const candidates: WebcamActionLink[] = [
    { label: 'Lot Street View', href: trailhead.links.street_view },
    { label: 'Directions', href: trailhead.links.google_maps },
    { label: 'WTA Reports', href: trailhead.links.wta },
  ];

  const secondaryLinks: WebcamActionLink[] = [];
  for (const candidate of candidates) {
    if (!candidate.href) continue;
    const norm = normalizeUrl(candidate.href);
    if (seen.has(norm)) continue;
    seen.add(norm);
    secondaryLinks.push(candidate);
  }

  return {
    primaryLink: {
      label: resolveProviderButtonLabel(cam.provider),
      href: primaryHref,
    },
    secondaryLinks,
  };
}

export function deriveTrailheadStagingIntel(
  cam: Pick<WebcamInfo, 'status_note' | 'elevation_ft'>,
  trailhead: {
    pass_required: string;
    surface: string;
    shade_pct: number;
    rules: { dogs_allowed: boolean; bikes_allowed: boolean };
  },
  telemetry: LiveTelemetry | null
): {
  cameraFeedNote: string;
  accessSummary: string;
  weatherSurfaceHint: string;
} {
  const cameraFeedNote = cam.status_note;
  const dogsLabel = trailhead.rules.dogs_allowed ? 'Dogs OK (Leash)' : 'NO Dogs';
  const bikesLabel = trailhead.rules.bikes_allowed ? 'Bikes OK' : 'Foot Only';
  const accessSummary = `${trailhead.pass_required} • ${dogsLabel} • ${bikesLabel}`;

  if (!telemetry || telemetry.loading) {
    return {
      cameraFeedNote,
      accessSummary,
      weatherSurfaceHint: `Base tread: ${trailhead.surface} (${trailhead.shade_pct}% canopy)`,
    };
  }

  const tempF = telemetry.tempF;
  const forecast = (telemetry.shortForecast || '').toLowerCase();

  let weatherSurfaceHint: string;
  if (
    forecast.includes('snow') ||
    forecast.includes('flurr') ||
    forecast.includes('blizzard') ||
    forecast.includes('ice') ||
    (tempF !== null && tempF <= 32)
  ) {
    weatherSurfaceHint = `Freeze / Snow Advisory (${tempF ?? '--'}°F) — Expect icy or frozen tread on ${trailhead.surface.toLowerCase()}`;
  } else if (tempF !== null && tempF <= 37) {
    weatherSurfaceHint = `Near-Freezing (${tempF}°F) — Watch early frost or freeze-thaw slick spots on shaded aspects`;
  } else if (
    forecast.includes('rain') ||
    forecast.includes('shower') ||
    forecast.includes('drizzle') ||
    forecast.includes('thunder')
  ) {
    weatherSurfaceHint = `Wet Precip (${telemetry.shortForecast}) — Expect slick granite & mud; avoid rutting soft clay`;
  } else if (tempF !== null && tempF >= 82) {
    weatherSurfaceHint = `Warm Exposure (${tempF}°F, ${trailhead.shade_pct}% shade) — Dry dusty tread; carry extra water`;
  } else {
    weatherSurfaceHint = `NWS ${tempF ?? '--'}°F (${telemetry.shortForecast || 'Clear'}) • Base: ${trailhead.surface}`;
  }

  return {
    cameraFeedNote,
    accessSummary,
    weatherSurfaceHint,
  };
}

export type AssociatedTrailItem = TrailFeature;
