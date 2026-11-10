import * as turf from '@turf/turf';
import type {
  CameraView,
  ElevationProfilePoint,
  OriginLocation,
  TrailFeature,
} from '../types/trails';

export interface QuickJumpPreset {
  id: string;
  label: string;
  shortLabel: string;
  trailId: string;
  trailheadId: string;
  camera: CameraView;
}

export const QUICK_JUMP_PRESETS: QuickJumpPreset[] = [
  {
    id: 'south-hill',
    label: 'South Hill / Rocket Gulch',
    shortLabel: 'Rocket Gulch',
    trailId: 'rocket-gulch',
    trailheadId: 'rocket-gulch-market',
    camera: {
      center: [-117.4020, 47.6145],
      zoom: 14.6,
      pitch: 62,
      bearing: -105,
    },
  },
  {
    id: 'dishman',
    label: 'Dishman / Iller Creek',
    shortLabel: 'Dishman Hills',
    trailId: 'iller-creek-rocks-of-sharon',
    trailheadId: 'dishman-hills-iller-creek',
    camera: {
      center: [-117.2765, 47.5920],
      zoom: 14.0,
      pitch: 62,
      bearing: 165,
    },
  },
  {
    id: 'beacon',
    label: 'Beacon Hill',
    shortLabel: 'Beacon Hill',
    trailId: 'beacon-hill-esmeralda-spine',
    trailheadId: 'beacon-hill-camp-sekani',
    camera: {
      center: [-117.3260, 47.6915],
      zoom: 14.2,
      pitch: 61,
      bearing: 35,
    },
  },
  {
    id: 'riverside',
    label: 'Riverside / Bowl & Pitcher',
    shortLabel: 'Bowl & Pitcher',
    trailId: 'riverside-bowl-pitcher-loop',
    trailheadId: 'riverside-bowl-and-pitcher',
    camera: {
      center: [-117.5020, 47.7040],
      zoom: 14.4,
      pitch: 60,
      bearing: -35,
    },
  },
  {
    id: 'little-spokane',
    label: 'Little Spokane / Knothead',
    shortLabel: 'Little Spokane',
    trailId: 'little-spokane-knothead-loop',
    trailheadId: 'little-spokane-knothead',
    camera: {
      center: [-117.4980, 47.7910],
      zoom: 13.8,
      pitch: 58,
      bearing: -65,
    },
  },
  {
    id: 'mt-spokane',
    label: 'Mt. Spokane',
    shortLabel: 'Mt. Spokane',
    trailId: 'mt-spokane-trail-140-summit',
    trailheadId: 'mt-spokane-selkirk',
    camera: {
      center: [-117.1140, 47.9235],
      zoom: 13.4,
      pitch: 64,
      bearing: 25,
    },
  },
];

export const DEFAULT_ORIGIN: OriginLocation = {
  label: 'South Hill — Rocket Market (E 43rd & Hatch)',
  sublabel: '1301 E 43rd Ave, Spokane, WA 99203',
  lng: -117.3935,
  lat: 47.6152,
};

export const ADDRESS_PRESETS: OriginLocation[] = [
  DEFAULT_ORIGIN,
  {
    label: 'Manito Park & Japanese Gardens',
    sublabel: '1702 S Grand Blvd, South Hill, Spokane, WA',
    lng: -117.4118,
    lat: 47.6372,
  },
  {
    label: 'Downtown Spokane — Riverfront Park',
    sublabel: '507 N Howard St, Spokane, WA 99201',
    lng: -117.4202,
    lat: 47.6608,
  },
  {
    label: 'Spokane Valley — Sullivan & Sprague',
    sublabel: '15400 E Sprague Ave, Spokane Valley, WA',
    lng: -117.2395,
    lat: 47.6572,
  },
];

export const SPOKANE_LOCAL_PLACES: OriginLocation[] = [
  ...ADDRESS_PRESETS,
  {
    label: 'Manito Golf & Country Club (South Hill)',
    sublabel: '5303 S Hatch Rd, Spokane, WA 99223',
    lng: -117.3995,
    lat: 47.6105,
  },
  {
    label: 'Perry District — S Perry St & 9th Ave',
    sublabel: '1000 S Perry St, South Hill, Spokane, WA',
    lng: -117.3895,
    lat: 47.6468,
  },
  {
    label: 'High Drive & 29th Ave Overlook (South Hill)',
    sublabel: '2900 S High Dr, Spokane, WA 99203',
    lng: -117.4245,
    lat: 47.6278,
  },
  {
    label: 'Kendall Yards & Centennial Trail',
    sublabel: '1335 W Summit Pkwy, Spokane, WA 99201',
    lng: -117.4342,
    lat: 47.6648,
  },
  {
    label: 'Moran Prairie — Palouse Hwy & 57th Ave',
    sublabel: '5701 S Regal St, South Hill, Spokane, WA',
    lng: -117.3690,
    lat: 47.6012,
  },
  {
    label: 'Gonzaga University / University District',
    sublabel: '502 E Boone Ave, Spokane, WA 99258',
    lng: -117.4024,
    lat: 47.6672,
  },
];

export function getTrailStartLngLat(feature: TrailFeature): [number, number] {
  const first = feature.geometry.coordinates[0] || [-117.3935, 47.6152, 700];
  return [first[0], first[1]];
}

export function getTrailMidpointLngLat(feature: TrailFeature): [number, number] {
  const coords = feature.geometry.coordinates;
  if (!coords.length) return [-117.4020, 47.6145];
  const mid = coords[Math.floor(coords.length / 2)];
  return [mid[0], mid[1]];
}

export function computeProximityStats(origin: OriginLocation, targetLngLat: [number, number]) {
  const from = turf.point([origin.lng, origin.lat]);
  const to = turf.point(targetLngLat);
  const straightMiles = turf.distance(from, to, { units: 'miles' });
  const roadMiles = straightMiles * 1.28;
  const driveMins = Math.max(1, Math.round((roadMiles / 26) * 60 + 1));
  const bikeMins = Math.max(2, Math.round((roadMiles / 12) * 60));
  const walkMins = Math.max(3, Math.round((straightMiles * 1.15 / 3.1) * 60));
  return {
    distanceMi: Number(straightMiles.toFixed(1)),
    driveMins,
    bikeMins,
    walkMins,
  };
}

export function buildElevationProfile(feature: TrailFeature): ElevationProfilePoint[] {
  const coords = feature.geometry.coordinates;
  if (!coords || coords.length === 0) return [];

  let cumMeters = 0;
  const points: ElevationProfilePoint[] = [];

  for (let i = 0; i < coords.length; i++) {
    const [lng, lat, elevM = 650] = coords[i];
    let gradePct = 0;
    if (i > 0) {
      const [pLng, pLat, pElevM = elevM] = coords[i - 1];
      const segDistM = turf.distance(turf.point([pLng, pLat]), turf.point([lng, lat]), {
        units: 'meters',
      });
      cumMeters += segDistM;
      if (segDistM > 2) {
        gradePct = Number(
          Math.max(-42, Math.min(42, ((elevM - pElevM) / segDistM) * 100)).toFixed(1)
        );
      }
    }
    points.push({
      index: i,
      distanceMi: Number((cumMeters / 1609.344).toFixed(2)),
      elevationFt: Math.round(elevM * 3.28084),
      elevationM: Number(elevM.toFixed(1)),
      gradePct,
      lng,
      lat,
    });
  }

  return points;
}

export function createRadiusGeoJSON(origin: OriginLocation, radiusMiles: number | null) {
  if (!radiusMiles || radiusMiles >= 50) {
    return {
      type: 'FeatureCollection' as const,
      features: [],
    };
  }
  const circlePoly = turf.circle([origin.lng, origin.lat], radiusMiles, {
    steps: 72,
    units: 'miles',
  });
  return {
    type: 'FeatureCollection' as const,
    features: [circlePoly],
  };
}

export function generateGpxString(feature: TrailFeature): string {
  const { name, description, zone } = feature.properties;
  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const trkpts = feature.geometry.coordinates
    .map(
      ([lng, lat, elevM = 650]) =>
        `      <trkpt lat="${lat.toFixed(6)}" lon="${lng.toFixed(6)}"><ele>${elevM.toFixed(1)}</ele></trkpt>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Spokane Bluff &amp; Basin Trail Explorer" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${esc(name)}</name>
    <desc>${esc(`${zone} — ${description}`)}</desc>
    <time>${new Date().toISOString()}</time>
  </metadata>
  <trk>
    <name>${esc(name)}</name>
    <type>Hiking / MTB Trail</type>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`;
}

export function downloadTrailGpx(feature: TrailFeature) {
  const gpx = generateGpxString(feature);
  const blob = new Blob([gpx], { type: 'application/gpx+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${feature.properties.id}.gpx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
