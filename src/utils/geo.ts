import * as turf from '@turf/turf';
import type {
  ActivityMode,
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
      center: [-117.4058, 47.6136],
      zoom: 15.1,
      pitch: 64,
      bearing: -112,
    },
  },
  {
    id: 'dishman',
    label: 'Dishman / Iller Creek',
    shortLabel: 'Dishman Hills',
    trailId: 'iller-creek-rocks-of-sharon',
    trailheadId: 'dishman-hills-iller-creek',
    camera: {
      center: [-117.2842, 47.5905],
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
      center: [-117.3425, 47.6922],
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
      center: [-117.5009, 47.7002],
      zoom: 14.5,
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
      center: [-117.5120, 47.7855],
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
      center: [-117.1235, 47.9218],
      zoom: 13.6,
      pitch: 64,
      bearing: 70,
    },
  },
  {
    id: 'mica-peak',
    label: 'Mica Peak / Freeman SD #358',
    shortLabel: 'Mica / Freeman',
    trailId: 'mica-peak-california-saltese-loop',
    trailheadId: 'mica-peak-belmont',
    camera: {
      center: [-117.1180, 47.5780],
      zoom: 13.3,
      pitch: 62,
      bearing: 52,
    },
  },
  {
    id: 'post-falls-id',
    label: 'Post Falls Forest & Gorge (ID)',
    shortLabel: 'Post Falls / ID',
    trailId: 'post-falls-forest-yellow-red-loop',
    trailheadId: 'post-falls-community-forest',
    camera: {
      center: [-116.9605, 47.6985],
      zoom: 13.7,
      pitch: 60,
      bearing: 38,
    },
  },
  {
    id: 'tubbs-cougar-cda',
    label: "Tubbs Hill & Cougar Bay (CdA, ID)",
    shortLabel: 'Tubbs / CdA',
    trailId: 'tubbs-hill-perimeter-loop',
    trailheadId: 'tubbs-hill-cda',
    camera: {
      center: [-116.7785, 47.6675],
      zoom: 14.3,
      pitch: 60,
      bearing: 155,
    },
  },
  {
    id: 'palisades-west-rim',
    label: 'Palisades, Indian Canyon & Sunset Rim',
    shortLabel: 'West Rim / Palisades',
    trailId: 'palisades-rimrock-outer-loop',
    trailheadId: 'palisades-indian-canyon',
    camera: {
      center: [-117.4876, 47.6672],
      zoom: 13.8,
      pitch: 60,
      bearing: 75,
    },
  },
  {
    id: 'turnbull-scablands',
    label: 'Turnbull NWR, Cheney & Scablands',
    shortLabel: 'Turnbull / Scablands',
    trailId: 'turnbull-stubblefield-pine-blackhorse',
    trailheadId: 'turnbull-nwr-cheney',
    camera: {
      center: [-117.5325, 47.4156],
      zoom: 13.4,
      pitch: 56,
      bearing: 25,
    },
  },
];

export const DEFAULT_ORIGIN: OriginLocation = {
  label: 'South Hill — Rocket Market (E 43rd & Hatch)',
  sublabel: '726 E 43rd Ave, Spokane, WA 99203',
  lng: -117.39955,
  lat: 47.61445,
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
    lng: -117.3946,
    lat: 47.6098,
  },
  {
    label: '57th & Hatch Dirt Pullout (South Bluff / Tuscan Ridge)',
    sublabel: '5600 S Hatch Rd & E 57th Ave, Spokane, WA 99223',
    lng: -117.3947,
    lat: 47.6027,
  },
  {
    label: 'Mica Peak Conservation Area — Belmont Rd TH',
    sublabel: '20002 E Belmont Rd, Mica, WA 99023 (Freeman SD #358)',
    lng: -117.1355,
    lat: 47.5744,
  },
  {
    label: 'Stevens Creek Trailhead — Rocks of Sharon',
    sublabel: '9102 S Stevens Creek Rd, Spokane, WA 99223 (Freeman SD #358)',
    lng: -117.2897,
    lat: 47.5720,
  },
  {
    label: 'Wilson Conservation Area (Dishman Hills Conservancy)',
    sublabel: '6712 E Willow Springs Rd, Spokane, WA 99223 (Mon–Thu 9am–3pm)',
    lng: -117.31414,
    lat: 47.56981,
  },
  {
    label: 'Valleyford Community Park (FSD #358)',
    sublabel: '11418 E Palouse Hwy, Valleyford, WA 99036 (Open May 1–Sep 30)',
    lng: -117.25199,
    lat: 47.53042,
  },
  {
    label: 'Freeman K–12 School Campus (SR 27)',
    sublabel: '14626 S Jackson Rd / SR 27, Rockford, WA 99030 (Closed Campus)',
    lng: -117.19713,
    lat: 47.51866,
  },
  {
    label: 'Shelley Altmeyer Park & Rockford Town Park',
    sublabel: '300 W Emma St / 100 S First St, Rockford, WA 99030',
    lng: -117.1371,
    lat: 47.4514,
  },
  {
    label: 'Dishman Hills — Glenrose Unit West TH',
    sublabel: '3701 / 3707 S Thierman Rd, Spokane, WA 99223',
    lng: -117.3149,
    lat: 47.6210,
  },
  {
    label: 'Dishman Hills — Phillips Creek TH (Flying L)',
    sublabel: '4102 S Sunderland Dr, Spokane, WA 99206',
    lng: -117.2736,
    lat: 47.6194,
  },
  {
    label: "Hazel's Creek Conservation Facility",
    sublabel: '42nd Ave & S Ray St, Spokane, WA 99223 (Pedestrian Only)',
    lng: -117.36327,
    lat: 47.61684,
  },
  {
    label: 'Ben Burr Park & Prairie View Community Park',
    sublabel: '4401 S Havana St / 3724 E 61st Ave, Moran Prairie, WA 99223',
    lng: -117.34641,
    lat: 47.61407,
  },
  {
    label: 'James T. Slavin Conservation Area',
    sublabel: '12806 / 12900 S Keeney Rd, Spokane, WA 99224 (Liberty SD #362)',
    lng: -117.41285,
    lat: 47.53714,
  },
  {
    label: 'Morrow Park Natural Area',
    sublabel: '5799 S Morrow Park Rd off SR 27 & 46th Ave (CVSD #356)',
    lng: -117.21453,
    lat: 47.60968,
  },
  {
    label: 'Saltese Uplands & Doris Morrison Learning Center',
    sublabel: '1305 S Henry Rd, Spokane Valley, WA 99016 (CVSD #356)',
    lng: -117.11793,
    lat: 47.63886,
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
  {
    label: "Tubbs Hill & McEuen Park (Downtown Coeur d'Alene)",
    sublabel: '210 S 3rd St, Coeur d’Alene, ID 83814',
    lng: -116.7827,
    lat: 47.6715,
  },
  {
    label: 'Cougar Bay Preserve / BLM Pointner Sanctuary',
    sublabel: 'US-95 S & W Horned Owl Rd, Coeur d’Alene, ID 83814',
    lng: -116.83574,
    lat: 47.65999,
  },
  {
    label: 'Post Falls Community Forest — Upper TH (Free + Dogs OK)',
    sublabel: '16093 W Riverview Dr, Post Falls, ID 83854',
    lng: -116.9732,
    lat: 47.6959,
  },
  {
    label: "Q'emiln Park Trailhead (No Dogs Allowed)",
    sublabel: '12201 W Parkway Dr, Post Falls, ID 83854',
    lng: -116.9495,
    lat: 47.7010,
  },
  {
    label: "Heyburn State Park & Trail of the Coeur d'Alenes",
    sublabel: '57 Chatcolet Rd, Plummer, ID 83851',
    lng: -116.77194,
    lat: 47.35333,
  },
  {
    label: 'Gateway Regional Park & Laughing Dog Park (State Line)',
    sublabel: '26715 E Appleway Ave, Liberty Lake, WA 99019',
    lng: -117.0415,
    lat: 47.6968,
  },
  {
    label: 'Spokane WA Temple & Browns Park Gateway',
    sublabel: '13710 E 40th Ave / 3101 S Pines Rd, Spokane Valley, WA 99206',
    lng: -117.2248,
    lat: 47.6265,
  },
  {
    label: 'Camp Caro & Dishman Hills Natural Area',
    sublabel: '625 S Sargent Rd, Spokane Valley, WA 99212',
    lng: -117.2895,
    lat: 47.6547,
  },
  {
    label: 'John A. Finch Arboretum (NO PETS)',
    sublabel: '3404 W Woodland Blvd, Spokane, WA 99224 (Service Animals Only)',
    lng: -117.4608,
    lat: 47.6352,
  },
  {
    label: 'Palisades Park / Rimrock CA & Mystic Falls',
    sublabel: '2–198 S Rimrock Dr / 4812 W Canyon Dr, Spokane, WA 99224',
    lng: -117.4876,
    lat: 47.6672,
  },
  {
    label: "High Bridge Park & People's Park (Sandifur)",
    sublabel: '136 S A St / 330 S A St (9.3-ac Dog Park), Spokane, WA 99224',
    lng: -117.4425,
    lat: 47.6562,
  },
  {
    label: 'Thorpe Natural Area (Westwood) & Trolley Trail',
    sublabel: 'W Thorpe Rd Shoulder / S Assembly Rd & 35th Ave, Spokane, WA 99224',
    lng: -117.4498,
    lat: 47.6291,
  },
  {
    label: 'Fish Lake Trailhead — S Milton Circle',
    sublabel: 'S Milton Cir off S Lindeke & W 16th Ave (Only Trail Toilets), Spokane, WA',
    lng: -117.4534,
    lat: 47.6475,
  },
  {
    label: 'Fish Lake Regional Park & Columbia Plateau MP 365',
    sublabel: '14314 S Myers Park Rd, Cheney, WA 99004 (Free County / Pass at State CPT)',
    lng: -117.5157,
    lat: 47.5228,
  },
  {
    label: 'Cheney Tertiary Wetlands & State CPT Cheney TH',
    sublabel: '19087 S Cheney-Spangle Rd, Cheney, WA 99004 (Discover Pass Shared TH)',
    lng: -117.5608,
    lat: 47.4797,
  },
  {
    label: 'Turnbull National Wildlife Refuge HQ (Free / No Pass)',
    sublabel: '26010 S Smith Rd, Cheney, WA 99004 (Bikes Auto Tour Only)',
    lng: -117.5325,
    lat: 47.4156,
  },
  {
    label: 'BLM Fishtrap Recreation Area & Hog Canyon (Free)',
    sublabel: 'Folsom Farm TH / Miller Ranch Rd (I-90 Exit 254, No E-Bikes)',
    lng: -117.8303,
    lat: 47.3674,
  },
];

export function getTrailStartLngLat(feature: TrailFeature): [number, number] {
  const first = feature.geometry.coordinates[0] || [-117.39927, 47.61374, 711];
  return [first[0], first[1]];
}

export function getTrailMidpointLngLat(feature: TrailFeature): [number, number] {
  const coords = feature.geometry.coordinates;
  if (!coords.length) return [-117.4058, 47.6136];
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
  const walkMins = Math.max(3, Math.round(((straightMiles * 1.15) / 3.1) * 60));
  return {
    distanceMi: Number(straightMiles.toFixed(1)),
    driveMins,
    bikeMins,
    walkMins,
  };
}

export function estimateActivityStats(
  feature: TrailFeature,
  mode: ActivityMode,
  bikesAllowed: boolean
): {
  minutes: number;
  formattedTime: string;
  kcal: number;
  effortScore: string;
  paceLabel: string;
  allowed: boolean;
} {
  const mi = feature.properties.length_mi;
  const gainFt = feature.properties.elevation_gain_ft;
  const maxGrade = feature.properties.max_grade_pct;
  const rawEffort = Math.min(
    9.9,
    Math.max(1.8, mi * 1.15 + gainFt / 210 + maxGrade * 0.14)
  );
  const effortScore = `${rawEffort.toFixed(1)}/10`;

  if (mode === 'mtb' && !bikesAllowed) {
    return {
      minutes: 0,
      formattedTime: 'No Bikes',
      kcal: 0,
      effortScore,
      paceLabel: 'Foot-only sanctuary',
      allowed: false,
    };
  }

  let rawMins = 20;
  let kcal = 120;
  let paceLabel = '';

  if (mode === 'hike') {
    // Naismith's Rule: ~19 min/mi + 1 min per 33 ft vertical change
    rawMins = mi * 19.5 + gainFt / 33;
    kcal = Math.round(mi * 88 + gainFt * 0.16);
    paceLabel = 'Naismith Hike Pace';
  } else if (mode === 'run') {
    // Trail running grade-adjusted pace: ~10.2 min/mi + 1 min per 55 ft vertical change
    rawMins = mi * 10.2 + gainFt / 55;
    kcal = Math.round(mi * 112 + gainFt * 0.19);
    paceLabel = 'GAP Trail Run Pace';
  } else {
    // MTB singletrack pace: ~6.5 min/mi + 1 min per 85 ft climb
    rawMins = mi * 6.5 + gainFt / 85;
    kcal = Math.round(mi * 64 + gainFt * 0.15);
    paceLabel = 'Singletrack MTB Pace';
  }

  const minutes = Math.max(4, Math.round(rawMins));
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  const formattedTime = hrs > 0 ? `${hrs}h ${rem}m` : `${minutes} min`;

  return {
    minutes,
    formattedTime,
    kcal,
    effortScore,
    paceLabel,
    allowed: true,
  };
}

export function getSlopeGradeColor(gradePct: number): string {
  const abs = Math.abs(gradePct);
  if (abs >= 13) return '#f43f5e'; // Steep Chute Rose/Flame
  if (abs >= 6) return '#fbbf24'; // Moderate Punchy Amber
  return '#10b981'; // Cruiser Emerald
}

export function buildElevationProfile(feature: TrailFeature): ElevationProfilePoint[] {
  const coords = feature.geometry.coordinates;
  if (!coords || coords.length === 0) return [];

  // Lightly smooth elevation for realistic per-vertex grade display
  const smoothedM = coords.map((pt, idx) => {
    const s = Math.max(0, idx - 1);
    const e = Math.min(coords.length - 1, idx + 1);
    let sum = 0;
    for (let k = s; k <= e; k++) sum += coords[k][2] ?? 650;
    return sum / (e - s + 1);
  });

  let cumMeters = 0;
  const points: ElevationProfilePoint[] = [];

  for (let i = 0; i < coords.length; i++) {
    const [lng, lat] = coords[i];
    const elevM = smoothedM[i];
    let gradePct = 0;
    if (i > 0) {
      const [pLng, pLat] = coords[i - 1];
      const pElevM = smoothedM[i - 1];
      const segDistM = turf.distance(turf.point([pLng, pLat]), turf.point([lng, lat]), {
        units: 'meters',
      });
      cumMeters += segDistM;
      if (segDistM > 3) {
        gradePct = Number(
          Math.max(-26, Math.min(26, ((elevM - pElevM) / segDistM) * 100)).toFixed(1)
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

// FATMAP / Strava 3D Style Slope-Graded Trail Segments for MapLibre
export function buildSlopeGradedSegmentsGeoJSON(feature: TrailFeature | null) {
  if (!feature || feature.geometry.coordinates.length < 2) {
    return { type: 'FeatureCollection' as const, features: [] };
  }
  const pts = buildElevationProfile(feature);
  const segFeatures = [];
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const absGrade = Math.abs(curr.gradePct);
    const gradeBand = absGrade >= 13 ? 'steep' : absGrade >= 6 ? 'moderate' : 'gentle';
    segFeatures.push({
      type: 'Feature' as const,
      properties: {
        grade_band: gradeBand,
        grade_pct: curr.gradePct,
        color: getSlopeGradeColor(curr.gradePct),
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: [
          [prev.lng, prev.lat],
          [curr.lng, curr.lat],
        ],
      },
    });
  }
  return {
    type: 'FeatureCollection' as const,
    features: segFeatures,
  };
}

export function buildSelectedTrailMarkersGeoJSON(feature: TrailFeature | null) {
  if (!feature || feature.geometry.coordinates.length < 2) {
    return { type: 'FeatureCollection' as const, features: [] };
  }
  const coords = feature.geometry.coordinates;
  const first = coords[0];
  const last = coords[coords.length - 1];
  const isLoop =
    turf.distance(turf.point([first[0], first[1]]), turf.point([last[0], last[1]]), {
      units: 'meters',
    }) < 95;
  const isConnector = Boolean(feature.properties.is_connector);

  const markers: GeoJSON.Feature[] = [
    {
      type: 'Feature',
      properties: {
        label: isLoop
          ? 'A • LOOP START'
          : isConnector
          ? 'A • TRAIL JCT'
          : 'A • START',
        role: 'start',
        sortKey: 1,
      },
      geometry: {
        type: 'Point',
        coordinates: [first[0], first[1]],
      },
    },
  ];

  if (!isLoop) {
    markers.push({
      type: 'Feature',
      properties: {
        label: isConnector ? 'B • TRAIL JCT' : 'B • END',
        role: 'end',
        sortKey: 2,
      },
      geometry: {
        type: 'Point',
        coordinates: [last[0], last[1]],
      },
    });
  }

  for (const wp of feature.properties.waypoints || []) {
    if (wp.vertexIndex > 0 && wp.vertexIndex < coords.length - 1) {
      markers.push({
        type: 'Feature',
        properties: {
          label: `${wp.shortLabel} (${wp.elevationFt}')`,
          role: wp.kind === 'stairs' ? 'stairs' : 'waypoint',
          sortKey: wp.kind === 'stairs' ? 2 : 5,
        },
        geometry: {
          type: 'Point',
          coordinates: [wp.lng, wp.lat],
        },
      });
    }
  }

  return {
    type: 'FeatureCollection' as const,
    features: markers,
  };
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

export function lngLatToTileXY(lng: number, lat: number, zoom: number) {
  const n = 2 ** zoom;
  const x = Math.floor(((lng + 180) / 360) * n);
  const latRad = (lat * Math.PI) / 180;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return { x, y, zoom };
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
