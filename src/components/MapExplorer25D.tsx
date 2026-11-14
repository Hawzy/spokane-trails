import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import maplibregl from 'maplibre-gl';
import mlcontour from 'maplibre-contour';
import 'maplibre-gl/dist/maplibre-gl.css';
import type {
  BasemapMode,
  CameraView,
  ElevationProfilePoint,
  LightingPreset,
  OriginLocation,
  PrivateTrailsGeoJSON,
  TrailFeature,
  TrailheadMetadata,
  TrailsGeoJSON,
} from '../types/trails';
import {
  buildElevationProfile,
  buildSelectedTrailMarkersGeoJSON,
  buildSlopeGradedSegmentsGeoJSON,
  createRadiusGeoJSON,
  getTrailMidpointLngLat,
} from '../utils/geo';

// Register zero-key USGS 3DEP / AWS Terrarium dynamic vector contour generator (20ft minor / 100ft index)
const contourDemSource = new mlcontour.DemSource({
  url: 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
  encoding: 'terrarium',
  maxzoom: 14,
  worker: false,
  cacheSize: 120,
});

try {
  contourDemSource.setupMaplibre(maplibregl);
} catch {
  // Protocol already registered during HMR reload
}

const CONTOUR_TILES_URL = contourDemSource.contourProtocolUrl({
  multiplier: 3.28084,
  overzoom: 1,
  thresholds: {
    11: [200, 1000],
    12: [100, 500],
    13: [40, 200],
    14: [20, 100],
    15: [20, 100],
  },
  elevationKey: 'ele',
  levelKey: 'level',
  contourLayer: 'contours',
});

interface MapExplorer25DProps {
  trailsGeoJSON: TrailsGeoJSON | null;
  privateTrailsGeoJSON: PrivateTrailsGeoJSON | null;
  trailheads: TrailheadMetadata[];
  selectedTrail: TrailFeature | null;
  hoveredTrailId: string | null;
  onSelectTrail: (trailId: string) => void;
  onHoverTrail: (trailId: string | null) => void;
  basemapMode: BasemapMode;
  lightingPreset: LightingPreset;
  terrainExaggeration: number;
  showContours: boolean;
  showBuildings3D: boolean;
  showPrivateTrails: boolean;
  origin: OriginLocation;
  radiusMiles: number | null;
  hoverProfilePoint: ElevationProfilePoint | null;
  cameraTarget: { camera: CameraView; timestamp: number; instant?: boolean } | null;
  isOrbiting: boolean;
  onStopOrbit: () => void;
  isFlyingTrail: boolean;
  onFlyPointUpdate: (pt: ElevationProfilePoint | null) => void;
  onStopFlyTrail: () => void;
  onCameraChange?: (view: CameraView) => void;
}

const ROCKET_GULCH_STAIRCASE_GEOJSON = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      properties: {
        name: '85-Step WTA Timber Box-Step Staircase',
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: [
          [-117.3999322, 47.6137336],
          [-117.4001726, 47.6137729],
          [-117.4004125, 47.6137975],
          [-117.4005060, 47.6137646],
          [-117.4005710, 47.6137181],
        ],
      },
    },
  ],
};

const SOUTH_HILL_LANDMARKS = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      properties: {
        title: 'Rocket Market (726 E 43rd)',
        subtitle: '43rd & Hatch Gateway • 2,345 ft',
        kind: 'market',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.39978, 47.61457],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Manito Golf & Country Club',
        subtitle: 'East of S Hatch Rd • 2,335 ft',
        kind: 'golf',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.39462, 47.60981],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: '57th & Hatch Dirt Lot (25 Cars)',
        subtitle: 'City Lot • Tuscan Ridge West = Private',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.39468, 47.60270],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'W High Drive Rim Pullout',
        subtitle: 'Bernard–29th Flat Entry (No Stairs) • 2,265 ft',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.41442, 47.61818],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Polly Judd Park',
        subtitle: 'North Bluff Trailhead • 1,985 ft',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.43922, 47.64339],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Mica Peak FAA Dome (5,209 ft)',
        subtitle: 'Fenced Federal Summit - Closed / Stop at Windy Pt',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.0846, 47.5715],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Valleyford Park (FSD #358)',
        subtitle: '11418 E Palouse Hwy - Open May 1-Sep 30 Only',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.25199, 47.53042],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Freeman K-12 Campus (SR 27)',
        subtitle: '14626 S Jackson Rd - Closed Campus / No Public Trail',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.19713, 47.51866],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Spokane WA Temple (13710 E 40th)',
        subtitle: 'Browns Park Loop Nearby - E 44th/Bates Unbuilt',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.2243, 47.6216],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Former Painted Hills Golf (Private PRD)',
        subtitle: '4403 S Dishman-Mica - 584-Unit Private Site / No Trail',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.2145, 47.6152],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Qemiln Park TH (No Dogs Allowed)',
        subtitle: '12201 W Parkway Dr - Use Riverview Dr With Dogs',
        kind: 'trailhead',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-116.9495, 47.7010],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Riverview Dr TH (Free + Dogs OK)',
        subtitle: '16093 W Riverview Dr - Post Falls Community Forest',
        kind: 'trailhead',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-116.9732, 47.6959],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Chatcolet Trestle (3,100-ft Bridge)',
        subtitle: 'Trail of the Coeur dAlenes Mile 7.2 Over Lake',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-116.75368, 47.37689],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Meadowlane Rd Bridge (301 E Meadowlane)',
        subtitle: 'Hangman Creek Bluff Link - No Winter Golf Ski (Jan 2026)',
        kind: 'trailhead',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.4059, 47.6033],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Finch Arboretum (NO PETS Allowed)',
        subtitle: '3404 W Woodland Blvd - Free 6am-10pm - Service Dogs Only',
        kind: 'trailhead',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.4628, 47.6435],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Palisades & Mystic Falls Rim',
        subtitle: '700+ ac West Rim - Mar-Apr Trail 122 Flooding Warning',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.4814, 47.6715],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Fish Lake Trail Phase 1-2 Gap',
        subtitle: 'S Milton Cir Toilets - Phase 1 Sep 2026-Feb 2027',
        kind: 'trailhead',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.4534, 47.6475],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Queen Lucas RR Fence Detour',
        subtitle: 'Use 2.0-mi Cheney-Spokane Rd Shoulder to Fish Lake',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.5078, 47.5346],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Turnbull NWR HQ (Free - No Trail Bikes)',
        subtitle: '26010 S Smith Rd - Bikes Auto Tour Only - Nesting Stay On Trail',
        kind: 'trailhead',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.5325, 47.4156],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'South Hill Hub - 57th & Regal',
        subtitle: 'Central Command Reference - 6301 S Regal Dog Park 0.4 mi S',
        kind: 'market',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.3695, 47.6025],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'South Hill Dog Park (63rd & Regal)',
        subtitle: '1.80 ac Fenced Off-Leash - Opened Oct 2024',
        kind: 'trailhead',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.3695, 47.5964],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Liberty Park $8M I-90 Land Bridge',
        subtitle: '32.40 ac Park - Ben Burr & Underhill (19.29 ac) Connector',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.3887, 47.6520],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Appleway Trail Valley Greenway',
        subtitle: '5.8 mi ($9.0M) - Class 1 & 2 E-Bikes OK - Restrooms Oct 16-Apr 14 Shut',
        kind: 'trailhead',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.2618, 47.6562],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Mirabeau Point & Centennial East',
        subtitle: '55.51 ac Free TH (Zero Discover Pass) - Class 1 & 3 OK',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.2228, 47.6819],
      },
    },
  ],
};

export const MapExplorer25D: React.FC<MapExplorer25DProps> = ({
  trailsGeoJSON,
  privateTrailsGeoJSON,
  trailheads,
  selectedTrail,
  hoveredTrailId,
  onSelectTrail,
  onHoverTrail,
  basemapMode,
  lightingPreset,
  terrainExaggeration,
  showContours,
  showBuildings3D,
  showPrivateTrails,
  origin,
  radiusMiles,
  hoverProfilePoint,
  cameraTarget,
  isOrbiting,
  onStopOrbit,
  isFlyingTrail,
  onFlyPointUpdate,
  onStopFlyTrail,
  onCameraChange,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [hoveredPrivateTrail, setHoveredPrivateTrail] = useState<{
    name: string;
    restrictionNote: string;
  } | null>(null);
  const orbitFrameRef = useRef<number | null>(null);
  const flyFrameRef = useRef<number | null>(null);

  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initialStyle: maplibregl.StyleSpecification = {
      version: 8,
      glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
      sources: {
        'spokane-dem': {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          encoding: 'terrarium',
          tileSize: 256,
          maxzoom: 14,
        },
        'spokane-hillshade-dem': {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          encoding: 'terrarium',
          tileSize: 256,
          maxzoom: 14,
        },
        'contour-source': {
          type: 'vector',
          tiles: [CONTOUR_TILES_URL],
          minzoom: 12,
          maxzoom: 16,
        },
        openmaptiles: {
          type: 'vector',
          url: 'https://tiles.openfreemap.org/planet',
        },
        'world-topo-raster': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 18,
          attribution: 'Esri, USGS, NOAA, OpenStreetMap',
        },
        'usgs-topo-raster': {
          type: 'raster',
          tiles: [
            'https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 15,
          attribution: 'USGS The National Map',
        },
        'satellite-raster': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 18,
          attribution: 'Esri / USGS World Imagery',
        },
        'origin-radius': {
          type: 'geojson',
          data: createRadiusGeoJSON(origin, radiusMiles),
        },
        'origin-point': {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: { label: origin.label },
                geometry: { type: 'Point', coordinates: [origin.lng, origin.lat] },
              },
            ],
          },
        },
        'spokane-trails': {
          type: 'geojson',
          data: trailsGeoJSON || { type: 'FeatureCollection', features: [] },
        },
        'spokane-private-trails': {
          type: 'geojson',
          data: privateTrailsGeoJSON || { type: 'FeatureCollection', features: [] },
        },
        'selected-trail-segments': {
          type: 'geojson',
          data: buildSlopeGradedSegmentsGeoJSON(selectedTrail),
        },
        'selected-trail-markers': {
          type: 'geojson',
          data: buildSelectedTrailMarkersGeoJSON(selectedTrail),
        },
        'rocket-gulch-staircase': {
          type: 'geojson',
          data: ROCKET_GULCH_STAIRCASE_GEOJSON,
        },
        'south-hill-landmarks': {
          type: 'geojson',
          data: SOUTH_HILL_LANDMARKS,
        },
        'spokane-trailheads': {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: trailheads.map((th) => ({
              type: 'Feature' as const,
              properties: {
                id: th.id,
                name: th.name,
                zone: th.zone,
                pass_type: th.pass_type,
              },
              geometry: {
                type: 'Point' as const,
                coordinates: th.coordinates,
              },
            })),
          },
        },
        'hover-puck': {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
      },
      terrain: {
        source: 'spokane-dem',
        exaggeration: terrainExaggeration,
      },
      sky: {
        'sky-color': '#0b1528',
        'sky-horizon-blend': 0.48,
        'horizon-color': '#f59e0b',
        'horizon-fog-blend': 0.68,
        'fog-color': '#1e293b',
        'fog-ground-blend': 0.38,
      },
      layers: [
        {
          id: 'bg-basalt',
          type: 'background',
          paint: {
            'background-color': '#cfc8b8',
          },
        },
        {
          id: 'basemap-topo',
          type: 'raster',
          source: 'world-topo-raster',
          layout: {
            visibility: 'visible',
          },
          paint: {
            'raster-opacity': 0.96,
            'raster-brightness-max': 0.6,
            'raster-brightness-min': 0.03,
            'raster-contrast': 0.34,
            'raster-saturation': 0.26,
            'raster-hue-rotate': -10,
          },
        },
        {
          id: 'basemap-usgs',
          type: 'raster',
          source: 'usgs-topo-raster',
          layout: {
            visibility: 'none',
          },
          paint: {
            'raster-opacity': 0.96,
            'raster-brightness-max': 0.9,
            'raster-contrast': 0.18,
          },
        },
        {
          id: 'basemap-satellite',
          type: 'raster',
          source: 'satellite-raster',
          layout: {
            visibility: 'none',
          },
          paint: {
            'raster-opacity': 0.98,
            'raster-contrast': 0.14,
            'raster-saturation': 0.12,
          },
        },
        {
          id: 'spokane-3d-hillshade',
          type: 'hillshade',
          source: 'spokane-hillshade-dem',
          paint: {
            'hillshade-exaggeration': showContours ? 0.82 : 0.35,
            'hillshade-illumination-direction': 308,
            'hillshade-highlight-color': '#fde68a',
            'hillshade-shadow-color': '#020617',
            'hillshade-accent-color': '#d97706',
          },
        },
        // Dynamic 20-ft Minor & 100-ft Index Vector Elevation Contours (USGS 3DEP DEM)
        {
          id: 'topo-contour-casing',
          type: 'line',
          source: 'contour-source',
          'source-layer': 'contours',
          layout: {
            visibility: showContours ? 'visible' : 'none',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#090d11',
            'line-width': ['match', ['get', 'level'], 1, 2.7, 1.3],
            'line-opacity': ['match', ['get', 'level'], 1, 0.52, 0.25],
          },
        },
        {
          id: 'topo-contour-lines',
          type: 'line',
          source: 'contour-source',
          'source-layer': 'contours',
          layout: {
            visibility: showContours ? 'visible' : 'none',
            'line-join': 'round',
          },
          paint: {
            'line-color': ['match', ['get', 'level'], 1, '#fcd34d', '#f59e0b'],
            'line-width': ['match', ['get', 'level'], 1, 1.55, 0.85],
            'line-opacity': ['match', ['get', 'level'], 1, 0.86, 0.45],
          },
        },
        {
          id: 'topo-contour-labels',
          type: 'symbol',
          source: 'contour-source',
          'source-layer': 'contours',
          filter: ['>', ['get', 'level'], 0],
          layout: {
            visibility: showContours ? 'visible' : 'none',
            'symbol-placement': 'line',
            'symbol-spacing': 260,
            'text-field': ['concat', ['number-format', ['get', 'ele'], {}], ' ft'],
            'text-font': ['Open Sans Semibold'],
            'text-size': 10,
            'text-max-angle': 30,
          },
          paint: {
            'text-color': '#fef3c7',
            'text-halo-color': '#090d11',
            'text-halo-width': 2.1,
            'text-opacity': 0.92,
          },
        },
        // Real 3D Extruded Residential Houses & Parcels (OpenFreeMap Building Footprints)
        {
          id: '3d-buildings',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 13.6,
          layout: {
            visibility: showBuildings3D ? 'visible' : 'none',
          },
          paint: {
            'fill-extrusion-color': [
              'interpolate',
              ['linear'],
              ['coalesce', ['get', 'render_height'], 6.5],
              0,
              '#d6d3d1',
              9,
              '#e7e5e4',
              22,
              '#fafaf9',
            ],
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6.5],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': 0.78,
          },
        },
        // Radius Filter Circle
        {
          id: 'origin-radius-fill',
          type: 'fill',
          source: 'origin-radius',
          paint: {
            'fill-color': '#f59e0b',
            'fill-opacity': 0.08,
          },
        },
        {
          id: 'origin-radius-stroke',
          type: 'line',
          source: 'origin-radius',
          paint: {
            'line-color': '#fbbf24',
            'line-width': 2.4,
            'line-dasharray': [3, 3],
            'line-opacity': 0.88,
          },
        },
        // Restricted / Private Property OSM Tracks (Dashed Hazard Pattern + Explicit Label)
        {
          id: 'private-trails-casing',
          type: 'line',
          source: 'spokane-private-trails',
          layout: {
            visibility: showPrivateTrails ? 'visible' : 'none',
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#3b0712',
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3.8, 14.5, 6.6, 17, 9.2],
            'line-opacity': 0.92,
          },
        },
        {
          id: 'private-trails-dashed',
          type: 'line',
          source: 'spokane-private-trails',
          layout: {
            visibility: showPrivateTrails ? 'visible' : 'none',
            'line-cap': 'butt',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#fb7185',
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.2, 14.5, 3.8, 17, 5.4],
            'line-dasharray': [1.5, 1.25],
            'line-opacity': 0.98,
          },
        },
        {
          id: 'private-trails-labels',
          type: 'symbol',
          source: 'spokane-private-trails',
          minzoom: 13.8,
          layout: {
            visibility: showPrivateTrails ? 'visible' : 'none',
            'symbol-placement': 'line',
            'symbol-spacing': 190,
            'text-field': 'PRIVATE - NO ACCESS',
            'text-font': ['Open Sans Semibold'],
            'text-size': 10,
            'text-max-angle': 35,
          },
          paint: {
            'text-color': '#ffe4e6',
            'text-halo-color': '#2a040c',
            'text-halo-width': 2.2,
          },
        },
        // All Spokane Trails — Casing
        {
          id: 'trails-casing',
          type: 'line',
          source: 'spokane-trails',
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#090d11',
            'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3.5, 14, 6.5, 16, 9],
            'line-opacity': 0.85,
          },
        },
        // All Spokane Trails — Core Color by Difficulty
        {
          id: 'trails-core',
          type: 'line',
          source: 'spokane-trails',
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': [
              'match',
              ['get', 'difficulty'],
              'Easy',
              '#10b981',
              'Moderate',
              '#38bdf8',
              'Steep / Tech',
              '#f97316',
              '#fbbf24',
            ],
            'line-width': ['interpolate', ['linear'], ['zoom'], 10, 2, 14, 3.4, 16, 5.2],
            'line-opacity': 0.88,
          },
        },
        // Selected / Hovered Trail Outer Neon Glow
        {
          id: 'trail-selected-glow',
          type: 'line',
          source: 'spokane-trails',
          filter: ['==', ['get', 'id'], 'rocket-gulch'],
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#fbbf24',
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 12, 14.5, 20, 17, 26],
            'line-blur': 6,
            'line-opacity': 0.72,
          },
        },
        // Selected / Hovered Trail Bold Obsidian Casing
        {
          id: 'trail-selected-casing',
          type: 'line',
          source: 'spokane-trails',
          filter: ['==', ['get', 'id'], 'rocket-gulch'],
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#090d11',
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 7, 14.5, 11.5, 17, 15],
            'line-opacity': 0.98,
          },
        },
        // FATMAP-Style Slope-Graded Selected Trail Ribbon (Green <6%, Amber 6-13%, Rose 13%+)
        {
          id: 'trail-selected-slope-segments',
          type: 'line',
          source: 'selected-trail-segments',
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4, 14.5, 6.2, 17, 8.5],
            'line-opacity': 1,
          },
        },
        // Engineered 85-Box-Step WTA Timber Staircase Treads (Right Next to Rim Houses)
        {
          id: 'rocket-gulch-stairs-rails',
          type: 'line',
          source: 'rocket-gulch-staircase',
          minzoom: 14.6,
          layout: {
            'line-cap': 'butt',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#451a03',
            'line-width': ['interpolate', ['linear'], ['zoom'], 14.6, 8, 16.5, 14],
            'line-opacity': 0.95,
          },
        },
        {
          id: 'rocket-gulch-stairs-treads',
          type: 'line',
          source: 'rocket-gulch-staircase',
          minzoom: 14.6,
          layout: {
            'line-cap': 'butt',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#fef08a',
            'line-width': ['interpolate', ['linear'], ['zoom'], 14.6, 6, 16.5, 11],
            'line-dasharray': [0.45, 0.75],
            'line-opacity': 0.98,
          },
        },
        // Trailhead Points
        {
          id: 'trailhead-circles',
          type: 'circle',
          source: 'spokane-trailheads',
          paint: {
            'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 5, 14, 8],
            'circle-color': [
              'match',
              ['get', 'pass_type'],
              'free',
              '#10b981',
              'discover_pass_strict',
              '#f43f5e',
              '#f59e0b',
            ],
            'circle-stroke-color': '#090d11',
            'circle-stroke-width': 2.5,
          },
        },
        // Selected Trail Start / End / Waypoint Dots & 3D Labels
        {
          id: 'selected-trail-marker-dots',
          type: 'circle',
          source: 'selected-trail-markers',
          paint: {
            'circle-radius': ['match', ['get', 'role'], 'waypoint', 6, 'stairs', 7, 8],
            'circle-color': [
              'match',
              ['get', 'role'],
              'start',
              '#10b981',
              'end',
              '#f43f5e',
              'stairs',
              '#fbbf24',
              '#fde047',
            ],
            'circle-stroke-color': '#090d11',
            'circle-stroke-width': 2.4,
          },
        },
        {
          id: 'selected-trail-marker-labels',
          type: 'symbol',
          source: 'selected-trail-markers',
          layout: {
            'text-field': ['get', 'label'],
            'text-font': ['Open Sans Semibold'],
            'text-size': ['match', ['get', 'role'], 'waypoint', 10.5, 11.5],
            'text-variable-anchor': ['bottom', 'right', 'left', 'top'],
            'text-radial-offset': 0.95,
            'symbol-sort-key': ['get', 'sortKey'],
            'text-padding': 3,
            'text-allow-overlap': false,
          },
          paint: {
            'text-color': [
              'match',
              ['get', 'role'],
              'start',
              '#6ee7b7',
              'end',
              '#fda4af',
              '#fef08a',
            ],
            'text-halo-color': '#090d11',
            'text-halo-width': 2.4,
          },
        },
        // South Hill Hero Landmarks (Rocket Market, Manito Golf, Rocket Gulch Drop)
        {
          id: 'south-hill-landmark-dots',
          type: 'circle',
          source: 'south-hill-landmarks',
          paint: {
            'circle-radius': 6.5,
            'circle-color': [
              'match',
              ['get', 'kind'],
              'market',
              '#fbbf24',
              'golf',
              '#34d399',
              'gulch',
              '#f43f5e',
              '#38bdf8',
            ],
            'circle-stroke-color': '#090d11',
            'circle-stroke-width': 2.2,
          },
        },
        {
          id: 'south-hill-landmark-labels',
          type: 'symbol',
          source: 'south-hill-landmarks',
          layout: {
            'text-field': ['concat', ['get', 'title'], '\n', ['get', 'subtitle']],
            'text-font': ['Open Sans Semibold'],
            'text-size': 11.5,
            'text-offset': [0, 1.25],
            'text-anchor': 'top',
            'text-max-width': 16,
            'text-padding': 10,
            'text-allow-overlap': false,
          },
          paint: {
            'text-color': '#ffffff',
            'text-halo-color': '#090d11',
            'text-halo-width': 2.4,
          },
        },
        // Origin Home Base Pin
        {
          id: 'origin-pin-halo',
          type: 'circle',
          source: 'origin-point',
          paint: {
            'circle-radius': 15,
            'circle-color': '#f59e0b',
            'circle-opacity': 0.28,
            'circle-stroke-width': 1.5,
            'circle-stroke-color': '#fbbf24',
          },
        },
        {
          id: 'origin-pin-core',
          type: 'circle',
          source: 'origin-point',
          paint: {
            'circle-radius': 7,
            'circle-color': '#fbbf24',
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#090d11',
          },
        },
        // 3D Elevation Profile / Fly-Through Puck
        {
          id: 'hover-puck-halo',
          type: 'circle',
          source: 'hover-puck',
          paint: {
            'circle-radius': 16,
            'circle-color': '#10b981',
            'circle-opacity': 0.38,
          },
        },
        {
          id: 'hover-puck-core',
          type: 'circle',
          source: 'hover-puck',
          paint: {
            'circle-radius': 7.5,
            'circle-color': '#10b981',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2.5,
          },
        },
      ],
    };

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: initialStyle,
      center: [-117.4058, 47.6136],
      zoom: 15.1,
      pitch: 64,
      bearing: -112,
      maxPitch: 78,
      attributionControl: false,
      ...({ preserveDrawingBuffer: true } as Partial<maplibregl.MapOptions>),
    });

    map.addControl(
      new maplibregl.NavigationControl({
        visualizePitch: true,
        showZoom: true,
        showCompass: true,
      }),
      'bottom-right'
    );

    if (map.isStyleLoaded()) {
      setMapLoaded(true);
    }
    map.once('styledata', () => {
      setMapLoaded(true);
    });
    map.on('style.load', () => {
      setMapLoaded(true);
    });
    map.on('load', () => {
      setMapLoaded(true);
    });

    const interactiveLayers = [
      'trails-core',
      'trails-casing',
      'trail-selected-slope-segments',
    ];
    for (const layerId of interactiveLayers) {
      map.on('click', layerId, (e) => {
        const feat = e.features?.[0];
        const id = feat?.properties?.id;
        if (id) {
          onSelectTrail(String(id));
        }
      });

      map.on('mouseenter', layerId, (e) => {
        map.getCanvas().style.cursor = 'pointer';
        const feat = e.features?.[0];
        const id = feat?.properties?.id;
        if (id) onHoverTrail(String(id));
      });

      map.on('mouseleave', layerId, () => {
        map.getCanvas().style.cursor = '';
        onHoverTrail(null);
      });
    }

    for (const privLayerId of ['private-trails-dashed', 'private-trails-casing']) {
      map.on('mouseenter', privLayerId, (e) => {
        map.getCanvas().style.cursor = 'not-allowed';
        const feat = e.features?.[0];
        if (feat?.properties) {
          setHoveredPrivateTrail({
            name: String(feat.properties.name || 'Private / Restricted Track'),
            restrictionNote: String(
              feat.properties.restriction_note || 'Private Property — No Public Access'
            ),
          });
        }
      });

      map.on('click', privLayerId, (e) => {
        const feat = e.features?.[0];
        if (feat?.properties) {
          setHoveredPrivateTrail({
            name: String(feat.properties.name || 'Private / Restricted Track'),
            restrictionNote: String(
              feat.properties.restriction_note || 'Private Property — No Public Access'
            ),
          });
        }
      });

      map.on('mouseleave', privLayerId, () => {
        map.getCanvas().style.cursor = '';
        setHoveredPrivateTrail(null);
      });
    }

    map.on('mousedown', () => {
      onStopOrbit();
      onStopFlyTrail();
    });

    map.on('moveend', () => {
      if (onCameraChange) {
        const c = map.getCenter();
        onCameraChange({
          center: [Number(c.lng.toFixed(4)), Number(c.lat.toFixed(4))],
          zoom: Number(map.getZoom().toFixed(2)),
          pitch: Math.round(map.getPitch()),
          bearing: Math.round(map.getBearing()),
        });
      }
    });

    mapRef.current = map;

    return () => {
      if (orbitFrameRef.current) cancelAnimationFrame(orbitFrameRef.current);
      if (flyFrameRef.current) cancelAnimationFrame(flyFrameRef.current);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update GeoJSON data when loaded
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || !trailsGeoJSON) return;
    const src = map.getSource('spokane-trails') as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData(trailsGeoJSON as unknown as GeoJSON.FeatureCollection);
    }
  }, [mapLoaded, trailsGeoJSON]);

  // Update Private / Restricted Trails GeoJSON data when loaded
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || !privateTrailsGeoJSON) return;
    const src = map.getSource('spokane-private-trails') as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData(privateTrailsGeoJSON as unknown as GeoJSON.FeatureCollection);
    }
  }, [mapLoaded, privateTrailsGeoJSON]);

  // Update Trailheads GeoJSON
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || !trailheads.length) return;
    const src = map.getSource('spokane-trailheads') as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData({
        type: 'FeatureCollection',
        features: trailheads.map((th) => ({
          type: 'Feature' as const,
          properties: {
            id: th.id,
            name: th.name,
            zone: th.zone,
            pass_type: th.pass_type,
          },
          geometry: {
            type: 'Point' as const,
            coordinates: th.coordinates,
          },
        })),
      });
    }
  }, [mapLoaded, trailheads]);

  // Update Selected Slope-Graded Ribbon & Start/End Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const activeIds = [
      selectedTrail?.properties.id || 'rocket-gulch',
      hoveredTrailId || '',
    ].filter(Boolean);

    const filterExpr: maplibregl.FilterSpecification = [
      'in',
      ['get', 'id'],
      ['literal', activeIds],
    ];

    for (const lid of ['trail-selected-glow', 'trail-selected-casing']) {
      if (map.getLayer(lid)) {
        map.setFilter(lid, filterExpr);
      }
    }

    const segSrc = map.getSource('selected-trail-segments') as maplibregl.GeoJSONSource | undefined;
    if (segSrc) {
      segSrc.setData(
        buildSlopeGradedSegmentsGeoJSON(selectedTrail) as unknown as GeoJSON.FeatureCollection
      );
    }

    const mkSrc = map.getSource('selected-trail-markers') as maplibregl.GeoJSONSource | undefined;
    if (mkSrc) {
      mkSrc.setData(
        buildSelectedTrailMarkersGeoJSON(selectedTrail) as unknown as GeoJSON.FeatureCollection
      );
    }
  }, [mapLoaded, selectedTrail, hoveredTrailId]);

  // Update Basemap Mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || basemapMode === 'google-3d') return;

    const showTopo = basemapMode === 'topo-25d';
    const showUsgs = basemapMode === 'usgs-quad-25d';
    const showSat = basemapMode === 'satellite-25d';

    if (map.getLayer('basemap-topo')) {
      map.setLayoutProperty('basemap-topo', 'visibility', showTopo ? 'visible' : 'none');
    }
    if (map.getLayer('basemap-usgs')) {
      map.setLayoutProperty('basemap-usgs', 'visibility', showUsgs ? 'visible' : 'none');
    }
    if (map.getLayer('basemap-satellite')) {
      map.setLayoutProperty('basemap-satellite', 'visibility', showSat ? 'visible' : 'none');
    }
  }, [mapLoaded, basemapMode]);

  // Update Sun & Atmosphere Lighting Preset (Eliminates Stark White Glare!)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const config =
      lightingPreset === 'twilight-relief'
        ? {
            maxBright: 0.54,
            contrast: 0.35,
            sat: 0.08,
            hue: -14,
            dir: 260,
            highlight: '#fb923c',
            accent: '#7c2d12',
          }
        : lightingPreset === 'alpine-noon'
        ? {
            maxBright: 0.92,
            contrast: 0.18,
            sat: 0.12,
            hue: 0,
            dir: 315,
            highlight: '#ffffff',
            accent: '#0284c7',
          }
        : {
            maxBright: 0.6,
            contrast: 0.34,
            sat: 0.26,
            hue: -10,
            dir: 285,
            highlight: '#fbbf24',
            accent: '#b45309',
          };

    if (map.getLayer('basemap-topo')) {
      map.setPaintProperty('basemap-topo', 'raster-brightness-max', config.maxBright);
      map.setPaintProperty('basemap-topo', 'raster-contrast', config.contrast);
      map.setPaintProperty('basemap-topo', 'raster-saturation', config.sat);
      map.setPaintProperty('basemap-topo', 'raster-hue-rotate', config.hue);
    }
    if (map.getLayer('spokane-3d-hillshade')) {
      map.setPaintProperty('spokane-3d-hillshade', 'hillshade-illumination-direction', config.dir);
      map.setPaintProperty('spokane-3d-hillshade', 'hillshade-highlight-color', config.highlight);
      map.setPaintProperty('spokane-3d-hillshade', 'hillshade-accent-color', config.accent);
    }
  }, [mapLoaded, lightingPreset]);

  // Update Terrain Exaggeration
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    map.setTerrain({
      source: 'spokane-dem',
      exaggeration: terrainExaggeration,
    });
  }, [mapLoaded, terrainExaggeration]);

  // Update 20ft/100ft Vector Contours & Relief Shading Toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    if (map.getLayer('spokane-3d-hillshade')) {
      map.setPaintProperty(
        'spokane-3d-hillshade',
        'hillshade-exaggeration',
        showContours ? 0.82 : 0.35
      );
    }
    const vis = showContours ? 'visible' : 'none';
    for (const lid of ['topo-contour-casing', 'topo-contour-lines', 'topo-contour-labels']) {
      if (map.getLayer(lid)) {
        map.setLayoutProperty(lid, 'visibility', vis);
      }
    }
  }, [mapLoaded, showContours]);

  // Update 3D Extruded Houses & Buildings Toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    if (map.getLayer('3d-buildings')) {
      map.setLayoutProperty(
        '3d-buildings',
        'visibility',
        showBuildings3D ? 'visible' : 'none'
      );
    }
  }, [mapLoaded, showBuildings3D]);

  // Update Private / Restricted Trails Overlay Toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const vis = showPrivateTrails ? 'visible' : 'none';
    for (const lid of ['private-trails-casing', 'private-trails-dashed', 'private-trails-labels']) {
      if (map.getLayer(lid)) {
        map.setLayoutProperty(lid, 'visibility', vis);
      }
    }
    if (!showPrivateTrails) {
      setHoveredPrivateTrail(null);
    }
  }, [mapLoaded, showPrivateTrails]);

  // Update Origin Pin & Radius Ring
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const radiusSrc = map.getSource('origin-radius') as maplibregl.GeoJSONSource | undefined;
    if (radiusSrc) {
      radiusSrc.setData(createRadiusGeoJSON(origin, radiusMiles));
    }
    const pointSrc = map.getSource('origin-point') as maplibregl.GeoJSONSource | undefined;
    if (pointSrc) {
      pointSrc.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: { label: origin.label },
            geometry: { type: 'Point', coordinates: [origin.lng, origin.lat] },
          },
        ],
      });
    }
  }, [mapLoaded, origin, radiusMiles]);

  // Update 3D Puck on the mountainside
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const puckSrc = map.getSource('hover-puck') as maplibregl.GeoJSONSource | undefined;
    if (!puckSrc) return;

    if (!hoverProfilePoint) {
      puckSrc.setData({ type: 'FeatureCollection', features: [] });
    } else {
      puckSrc.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: {
              elevationFt: hoverProfilePoint.elevationFt,
              gradePct: hoverProfilePoint.gradePct,
            },
            geometry: {
              type: 'Point',
              coordinates: [hoverProfilePoint.lng, hoverProfilePoint.lat],
            },
          },
        ],
      });
    }
  }, [mapLoaded, hoverProfilePoint]);

  // Smooth Camera FlyTo when preset, 180° flip, or bearing slider changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || !cameraTarget) return;
    const { center, zoom, pitch, bearing } = cameraTarget.camera;
    if (cameraTarget.instant) {
      map.easeTo({
        center,
        zoom,
        pitch,
        bearing,
        duration: 110,
        essential: true,
      });
      return;
    }
    const isMobile = window.innerWidth < 1024;
    map.flyTo({
      center,
      zoom: isMobile ? Math.max(12.2, zoom - 0.65) : zoom,
      pitch: isMobile ? Math.min(pitch, 58) : pitch,
      bearing,
      padding: isMobile
        ? { top: 88, bottom: 340, left: 16, right: 16 }
        : { top: 0, bottom: 0, left: 0, right: 0 },
      duration: 1350,
      essential: true,
    });
  }, [mapLoaded, cameraTarget]);

  // Cinematic 3D Hillside Camera Orbit
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || !isOrbiting) {
      if (orbitFrameRef.current) {
        cancelAnimationFrame(orbitFrameRef.current);
        orbitFrameRef.current = null;
      }
      return;
    }

    const pivot = selectedTrail
      ? getTrailMidpointLngLat(selectedTrail)
      : ([-117.4002, 47.6142] as [number, number]);

    map.easeTo({
      center: pivot,
      pitch: 64,
      duration: 600,
    });

    let bearing = map.getBearing();
    const step = () => {
      if (!mapRef.current) return;
      bearing = (bearing + 0.22) % 360;
      mapRef.current.rotateTo(bearing, { duration: 0 });
      orbitFrameRef.current = requestAnimationFrame(step);
    };
    orbitFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (orbitFrameRef.current) {
        cancelAnimationFrame(orbitFrameRef.current);
        orbitFrameRef.current = null;
      }
    };
  }, [mapLoaded, isOrbiting, selectedTrail]);

  // "▶ Fly the Trail" 3D Recon Animation (Strava Relive / Slopes style)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || !isFlyingTrail || !selectedTrail) {
      if (flyFrameRef.current) {
        cancelAnimationFrame(flyFrameRef.current);
        flyFrameRef.current = null;
      }
      return;
    }

    const profilePts = buildElevationProfile(selectedTrail);
    if (profilePts.length < 2) {
      onStopFlyTrail();
      return;
    }

    // Immediately show 3D puck telemetry on frame 0 so UI responds instantaneously
    onFlyPointUpdate(profilePts[0]);

    const durationMs = 8500;
    let startTime: number | null = null;

    const animateFly = (now: number) => {
      if (!mapRef.current) return;
      if (startTime === null) startTime = now;
      const elapsed = Math.max(0, now - startTime);
      const t = Math.max(0, Math.min(1, elapsed / durationMs));
      const floatIdx = t * (profilePts.length - 1);
      const idx = Math.max(0, Math.min(profilePts.length - 1, Math.floor(floatIdx)));
      const pt = profilePts[idx];
      if (!pt) return;

      onFlyPointUpdate(pt);

      // Gently pan & rotate camera along the trailside
      const baseBearing = mapRef.current.getBearing();
      mapRef.current.easeTo({
        center: [pt.lng, pt.lat],
        pitch: 65,
        bearing: baseBearing + 0.08,
        duration: 60,
        easing: (x) => x,
      });

      if (t < 1) {
        flyFrameRef.current = requestAnimationFrame(animateFly);
      } else {
        onStopFlyTrail();
      }
    };

    flyFrameRef.current = requestAnimationFrame(animateFly);

    return () => {
      if (flyFrameRef.current) {
        cancelAnimationFrame(flyFrameRef.current);
        flyFrameRef.current = null;
      }
    };
  }, [mapLoaded, isFlyingTrail, selectedTrail]);

  return (
    <div className="relative h-full w-full select-none">
      <div
        ref={mapContainerRef}
        data-testid="maplibre-canvas-container"
        className={`h-full w-full ${basemapMode === 'google-3d' ? 'hidden' : 'block'}`}
      />

      {basemapMode === 'google-3d' && googleMapsApiKey && (
        <div
          data-testid="google-3d-basemap-container"
          className="h-full w-full flex flex-col items-center justify-center bg-basalt-950 text-slate-200 p-6"
        >
          {React.createElement('gmp-map-3d', {
            center: `${selectedTrail?.geometry.coordinates[0]?.[1] ?? 47.6145},${
              selectedTrail?.geometry.coordinates[0]?.[0] ?? -117.402
            },750`,
            tilt: '62',
            heading: '-105',
            range: '2200',
            style: { width: '100%', height: '100%' },
          })}
        </div>
      )}

      {/* Floating 3D Puck Telemetry HUD Pill */}
      {hoverProfilePoint && !hoveredPrivateTrail && (
        <div
          data-testid="floating-puck-telemetry"
          className="pointer-events-none absolute bottom-7 left-1/2 lg:left-[calc(50%+100px)] -translate-x-1/2 z-20 flex items-center gap-3 rounded-full border border-emerald-400/70 bg-basalt-950/95 px-4 py-1.5 text-xs font-mono text-white shadow-2xl backdrop-blur-md"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-slate-300">
            {isFlyingTrail ? '3D RECON' : 'SCRUB'} • {hoverProfilePoint.distanceMi.toFixed(2)} mi
          </span>
          <span className="text-emerald-300 font-bold">
            {hoverProfilePoint.elevationFt.toLocaleString()} ft
          </span>
          <span
            className={`font-bold ${
              Math.abs(hoverProfilePoint.gradePct) >= 13
                ? 'text-rose-400'
                : Math.abs(hoverProfilePoint.gradePct) >= 6
                ? 'text-amber-300'
                : 'text-emerald-300'
            }`}
          >
            {hoverProfilePoint.gradePct > 0
              ? `+${hoverProfilePoint.gradePct}%`
              : `${hoverProfilePoint.gradePct}%`}
          </span>
        </div>
      )}
      {/* Hovered / Clicked Private Property Trail Warning Pill */}
      {hoveredPrivateTrail && (
        <div
          data-testid="private-trail-warning-pill"
          className="pointer-events-none absolute bottom-7 left-1/2 lg:left-[calc(50%+100px)] -translate-x-1/2 z-20 flex items-center gap-2.5 rounded-xl border border-rose-500/80 bg-basalt-950/95 px-4 py-2 text-xs text-rose-100 shadow-2xl backdrop-blur-md max-w-[540px]"
        >
          <ShieldAlert aria-hidden="true" className="h-4 w-4 text-rose-400 shrink-0" />
          <div>
            <div className="font-bold text-rose-300">
              PRIVATE / RESTRICTED: {hoveredPrivateTrail.name}
            </div>
            <div className="text-[11px] text-slate-300">{hoveredPrivateTrail.restrictionNote}</div>
          </div>
        </div>
      )}
    </div>
  );
};
