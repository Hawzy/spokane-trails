import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type {
  BasemapMode,
  CameraView,
  ElevationProfilePoint,
  OriginLocation,
  TrailFeature,
  TrailheadMetadata,
  TrailsGeoJSON,
} from '../types/trails';
import { createRadiusGeoJSON, getTrailMidpointLngLat } from '../utils/geo';

interface MapExplorer25DProps {
  trailsGeoJSON: TrailsGeoJSON | null;
  trailheads: TrailheadMetadata[];
  selectedTrail: TrailFeature | null;
  hoveredTrailId: string | null;
  onSelectTrail: (trailId: string) => void;
  onHoverTrail: (trailId: string | null) => void;
  basemapMode: BasemapMode;
  terrainExaggeration: number;
  showContours: boolean;
  origin: OriginLocation;
  radiusMiles: number | null;
  hoverProfilePoint: ElevationProfilePoint | null;
  cameraTarget: { camera: CameraView; timestamp: number } | null;
  isOrbiting: boolean;
  onStopOrbit: () => void;
  onCameraChange?: (view: CameraView) => void;
}

const SOUTH_HILL_LANDMARKS = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      properties: {
        title: 'Rocket Market (E 43rd & Hatch)',
        subtitle: 'Trailhead Start • 2,385 ft',
        kind: 'market',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.3935, 47.6152],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Manito Golf & Country Club',
        subtitle: 'South Rim Fairways • 2,340 ft',
        kind: 'golf',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.3958, 47.6068],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Rocket Gulch Ravine Drop',
        subtitle: 'Steep Basalt Singletrack • -16% Grade',
        kind: 'gulch',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.4038, 47.6099],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Hangman (Latah) Creek Bench',
        subtitle: 'Lower Bluff Spine • 1,890 ft',
        kind: 'creek',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.4152, 47.6082],
      },
    },
    {
      type: 'Feature' as const,
      properties: {
        title: 'Polly Judd Park Overlook',
        subtitle: 'North Bluff Rim • 2,180 ft',
        kind: 'overlook',
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [-117.4312, 47.6285],
      },
    },
  ],
};

export const MapExplorer25D: React.FC<MapExplorer25DProps> = ({
  trailsGeoJSON,
  trailheads,
  selectedTrail,
  hoveredTrailId,
  onSelectTrail,
  onHoverTrail,
  basemapMode,
  terrainExaggeration,
  showContours,
  origin,
  radiusMiles,
  hoverProfilePoint,
  cameraTarget,
  isOrbiting,
  onStopOrbit,
  onCameraChange,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const orbitFrameRef = useRef<number | null>(null);

  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  // Initialize MapLibre 2.5D WebGL Terrain Map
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
        'sky-horizon-blend': 0.45,
        'horizon-color': '#f59e0b',
        'horizon-fog-blend': 0.65,
        'fog-color': '#0f172a',
        'fog-ground-blend': 0.35,
      },
      layers: [
        {
          id: 'bg-basalt',
          type: 'background',
          paint: {
            'background-color': '#0b131b',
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
            'raster-contrast': 0.14,
            'raster-saturation': 0.05,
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
            'raster-contrast': 0.16,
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
            'raster-contrast': 0.12,
            'raster-saturation': 0.1,
          },
        },
        {
          id: 'spokane-3d-hillshade',
          type: 'hillshade',
          source: 'spokane-hillshade-dem',
          paint: {
            'hillshade-exaggeration': showContours ? 0.72 : 0.28,
            'hillshade-illumination-direction': 315,
            'hillshade-highlight-color': '#fef3c7',
            'hillshade-shadow-color': '#020617',
            'hillshade-accent-color': '#f59e0b',
          },
        },
        // Radius Filter Circle
        {
          id: 'origin-radius-fill',
          type: 'fill',
          source: 'origin-radius',
          paint: {
            'fill-color': '#f59e0b',
            'fill-opacity': 0.07,
          },
        },
        {
          id: 'origin-radius-stroke',
          type: 'line',
          source: 'origin-radius',
          paint: {
            'line-color': '#fbbf24',
            'line-width': 2.2,
            'line-dasharray': [3, 3],
            'line-opacity': 0.85,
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
            'line-opacity': 0.88,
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
            'line-width': ['interpolate', ['linear'], ['zoom'], 10, 2, 14, 3.6, 16, 5.5],
            'line-opacity': 0.92,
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
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 10, 14.5, 18, 17, 24],
            'line-blur': 6,
            'line-opacity': 0.68,
          },
        },
        // Selected / Hovered Trail Dark Casing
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
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 6, 14.5, 10.5, 17, 13.5],
            'line-opacity': 0.98,
          },
        },
        // Selected / Hovered Trail High-Luminance Core Ribbon
        {
          id: 'trail-selected-core',
          type: 'line',
          source: 'spokane-trails',
          filter: ['==', ['get', 'id'], 'rocket-gulch'],
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#fde047',
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3.5, 14.5, 5.5, 17, 7.5],
            'line-opacity': 1,
          },
        },
        // Selected Trail Directional Dash Overlay
        {
          id: 'trail-selected-dash',
          type: 'line',
          source: 'spokane-trails',
          filter: ['==', ['get', 'id'], 'rocket-gulch'],
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#ef4444',
            'line-width': 2.5,
            'line-dasharray': [1.5, 3],
            'line-opacity': 0.85,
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
              '#f97316',
              '#38bdf8',
            ],
            'circle-stroke-color': '#090d11',
            'circle-stroke-width': 2,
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
            'text-halo-width': 2.2,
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
        // 3D Elevation Profile Hover Puck
        {
          id: 'hover-puck-halo',
          type: 'circle',
          source: 'hover-puck',
          paint: {
            'circle-radius': 14,
            'circle-color': '#10b981',
            'circle-opacity': 0.35,
          },
        },
        {
          id: 'hover-puck-core',
          type: 'circle',
          source: 'hover-puck',
          paint: {
            'circle-radius': 7,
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
      center: [-117.4002, 47.6142],
      zoom: 14.6,
      pitch: 62,
      bearing: -105,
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

    map.on('load', () => {
      setMapLoaded(true);
    });

    const interactiveLayers = ['trails-core', 'trails-casing', 'trail-selected-core'];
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

    map.on('mousedown', () => {
      onStopOrbit();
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

  // Update Selected / Hovered Trail Filter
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

    for (const lid of [
      'trail-selected-glow',
      'trail-selected-casing',
      'trail-selected-core',
      'trail-selected-dash',
    ]) {
      if (map.getLayer(lid)) {
        map.setFilter(lid, filterExpr);
      }
    }
  }, [mapLoaded, selectedTrail, hoveredTrailId]);

  // Update Basemap Mode (Topo 2.5D / USGS Topo Quad 2.5D / Satellite Hybrid 2.5D)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    if (basemapMode === 'google-3d') return;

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

  // Update Terrain Exaggeration Slider
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    map.setTerrain({
      source: 'spokane-dem',
      exaggeration: terrainExaggeration,
    });
  }, [mapLoaded, terrainExaggeration]);

  // Update Contours / Shaded Relief Toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    if (map.getLayer('spokane-3d-hillshade')) {
      map.setPaintProperty(
        'spokane-3d-hillshade',
        'hillshade-exaggeration',
        showContours ? 0.72 : 0.25
      );
    }
  }, [mapLoaded, showContours]);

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

  // Update 3D Elevation Profile Hover Puck on the mountainside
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

  // Smooth Camera FlyTo when preset or trailhead changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded || !cameraTarget) return;
    const { center, zoom, pitch, bearing } = cameraTarget.camera;
    map.flyTo({
      center,
      zoom,
      pitch,
      bearing,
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
      : ([-117.4020, 47.6145] as [number, number]);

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

  return (
    <div className="relative h-full w-full select-none">
      {/* Main MapLibre 2.5D WebGL Canvas */}
      <div
        ref={mapContainerRef}
        data-testid="maplibre-canvas-container"
        className={`h-full w-full ${basemapMode === 'google-3d' ? 'hidden' : 'block'}`}
      />

      {/* Optional Google Photorealistic 3D Mode (Only unlocked when VITE_GOOGLE_MAPS_API_KEY is supplied) */}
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

      {/* Floating 3D Puck Telemetry Callout when scrubbing Elevation Chart */}
      {hoverProfilePoint && (
        <div
          data-testid="floating-puck-telemetry"
          className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 rounded-full border border-emerald-400/60 bg-basalt-950/95 px-4 py-1.5 text-xs font-mono text-white shadow-xl backdrop-blur-md"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>Dist: {hoverProfilePoint.distanceMi.toFixed(2)} mi</span>
          <span className="text-emerald-300 font-bold">
            Elev: {hoverProfilePoint.elevationFt.toLocaleString()} ft
          </span>
          <span className="text-amber-300 font-bold">
            Grade: {hoverProfilePoint.gradePct > 0 ? `+${hoverProfilePoint.gradePct}%` : `${hoverProfilePoint.gradePct}%`}
          </span>
        </div>
      )}
    </div>
  );
};
