import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  ChevronDown,
  Compass,
  Layers,
  MapPin,
  Moon,
  Mountain,
  Sliders,
  Sun,
  Sunset,
} from 'lucide-react';
import type {
  BasemapMode,
  CameraView,
  ElevationProfilePoint,
  LightingPreset,
  LiveTelemetry,
  OriginLocation,
  TrailFeature,
  TrailheadMetadata,
  TrailsGeoJSON,
} from './types/trails';
import {
  computeProximityStats,
  DEFAULT_ORIGIN,
  getTrailStartLngLat,
  QUICK_JUMP_PRESETS,
} from './utils/geo';
import { computeSpokaneGoldenHour, fetchSpokaneTelemetry } from './utils/telemetry';
import { MapExplorer25D } from './components/MapExplorer25D';
import { TrailDrawer } from './components/TrailDrawer';
import { AddressSearchModal } from './components/AddressSearchModal';
import { WebcamModal } from './components/WebcamModal';

function parseInitialUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const trail = params.get('trail') || 'rocket-gulch';
  const lat = Number(params.get('lat'));
  const lng = Number(params.get('lng'));
  const pitch = Number(params.get('pitch'));
  const bearing = Number(params.get('bearing'));
  const radiusParam = params.get('radius');
  const basemapParam = params.get('basemap') as BasemapMode | null;
  const lightingParam = params.get('lighting') as LightingPreset | null;

  return {
    trailId: trail,
    originLat: !Number.isNaN(lat) && lat > 46 && lat < 49 ? lat : DEFAULT_ORIGIN.lat,
    originLng: !Number.isNaN(lng) && lng > -119 && lng < -115 ? lng : DEFAULT_ORIGIN.lng,
    pitch: !Number.isNaN(pitch) && pitch >= 0 && pitch <= 80 ? pitch : 62,
    bearing: !Number.isNaN(bearing) ? bearing : -105,
    radiusMiles: radiusParam ? Number(radiusParam) : null,
    basemapMode:
      basemapParam && ['topo-25d', 'usgs-quad-25d', 'satellite-25d', 'google-3d'].includes(basemapParam)
        ? basemapParam
        : ('topo-25d' as BasemapMode),
    lightingPreset:
      lightingParam && ['golden-hour', 'alpine-noon', 'twilight-relief'].includes(lightingParam)
        ? lightingParam
        : ('golden-hour' as LightingPreset),
  };
}

export const App: React.FC = () => {
  const initial = useMemo(() => parseInitialUrlParams(), []);

  const [trailsGeoJSON, setTrailsGeoJSON] = useState<TrailsGeoJSON | null>(null);
  const [trailheads, setTrailheads] = useState<TrailheadMetadata[]>([]);
  const [selectedTrailId, setSelectedTrailId] = useState<string>(initial.trailId);
  const [hoveredTrailId, setHoveredTrailId] = useState<string | null>(null);

  const [origin, setOrigin] = useState<OriginLocation>({
    ...DEFAULT_ORIGIN,
    lat: initial.originLat,
    lng: initial.originLng,
  });
  const [radiusMiles, setRadiusMiles] = useState<number | null>(initial.radiusMiles);
  const [basemapMode, setBasemapMode] = useState<BasemapMode>(initial.basemapMode);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>(initial.lightingPreset);
  const [terrainExaggeration, setTerrainExaggeration] = useState<number>(1.45);
  const [showContours, setShowContours] = useState<boolean>(true);
  const [hoverProfilePoint, setHoverProfilePoint] = useState<ElevationProfilePoint | null>(null);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState<boolean>(false);
  const [isWebcamModalOpen, setIsWebcamModalOpen] = useState<boolean>(false);
  const [webcamModalTrailheadId, setWebcamModalTrailheadId] = useState<string | undefined>(
    undefined
  );
  const [isOrbiting, setIsOrbiting] = useState<boolean>(false);
  const [isFlyingTrail, setIsFlyingTrail] = useState<boolean>(false);
  const [cameraTarget, setCameraTarget] = useState<{
    camera: CameraView;
    timestamp: number;
  } | null>(null);
  const [currentCamera, setCurrentCamera] = useState<CameraView>({
    center: [-117.4020, 47.6145],
    zoom: 14.6,
    pitch: initial.pitch,
    bearing: initial.bearing,
  });
  const [headerTelemetry, setHeaderTelemetry] = useState<LiveTelemetry | null>(null);
  const goldenHourInfo = useMemo(() => computeSpokaneGoldenHour(), []);

  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  useEffect(() => {
    fetchSpokaneTelemetry(origin.lat, origin.lng, 2350).then(setHeaderTelemetry);
  }, [origin.lat, origin.lng]);

  // Load static 3D trails GeoJSON and trailheads metadata (relative paths for GitHub Pages)
  useEffect(() => {
    Promise.all([
      fetch('./data/spokane-trails.geojson').then((r) => r.json()),
      fetch('./data/spokane-trailheads.json').then((r) => r.json()),
    ])
      .then(([geojson, ths]) => {
        setTrailsGeoJSON(geojson);
        setTrailheads(ths);
      })
      .catch((err) => {
        console.error('Failed to load Spokane trail data:', err);
      });
  }, []);

  // Sync URL query parameters (GitHub Pages static routing compatibility — no SPA 404s)
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('trail', selectedTrailId);
    params.set('lat', origin.lat.toFixed(4));
    params.set('lng', origin.lng.toFixed(4));
    params.set('pitch', String(currentCamera.pitch));
    params.set('bearing', String(currentCamera.bearing));
    if (radiusMiles) params.set('radius', String(radiusMiles));
    if (basemapMode !== 'topo-25d') params.set('basemap', basemapMode);
    if (lightingPreset !== 'golden-hour') params.set('lighting', lightingPreset);

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', newUrl);
  }, [
    selectedTrailId,
    origin,
    currentCamera.pitch,
    currentCamera.bearing,
    radiusMiles,
    basemapMode,
    lightingPreset,
  ]);

  // Compute sorted trails by proximity from active Origin pin + filter by radius
  const trailsWithDistance = useMemo(() => {
    const features = trailsGeoJSON?.features || [];
    const mapped = features.map((trail) => {
      const startPt = getTrailStartLngLat(trail);
      const stats = computeProximityStats(origin, startPt);
      return {
        trail,
        ...stats,
      };
    });

    mapped.sort((a, b) => a.distanceMi - b.distanceMi);

    if (radiusMiles && radiusMiles > 0) {
      const filtered = mapped.filter((item) => item.distanceMi <= radiusMiles);
      return filtered.length > 0 ? filtered : mapped.slice(0, 8);
    }
    return mapped;
  }, [trailsGeoJSON, origin, radiusMiles]);

  const selectedTrail: TrailFeature | null = useMemo(() => {
    const features = trailsGeoJSON?.features || [];
    return (
      features.find((f) => f.properties.id === selectedTrailId) ||
      features.find((f) => f.properties.id === 'rocket-gulch') ||
      features[0] ||
      null
    );
  }, [trailsGeoJSON, selectedTrailId]);

  const selectedTrailhead: TrailheadMetadata | null = useMemo(() => {
    if (!trailheads.length) return null;
    if (selectedTrail) {
      const match = trailheads.find((t) => t.id === selectedTrail.properties.trailhead_id);
      if (match) return match;
    }
    return trailheads[0];
  }, [trailheads, selectedTrail]);

  const handleQuickJump = (preset: (typeof QUICK_JUMP_PRESETS)[number]) => {
    setIsOrbiting(false);
    setIsFlyingTrail(false);
    setHoverProfilePoint(null);
    setSelectedTrailId(preset.trailId);
    setCameraTarget({
      camera: preset.camera,
      timestamp: Date.now(),
    });
  };

  const handleSelectTrail = (trailId: string) => {
    setIsOrbiting(false);
    setIsFlyingTrail(false);
    setHoverProfilePoint(null);
    setSelectedTrailId(trailId);
    const feat = trailsGeoJSON?.features.find((f) => f.properties.id === trailId);
    if (feat) {
      const th = trailheads.find((t) => t.id === feat.properties.trailhead_id);
      if (th) {
        setCameraTarget({
          camera: th.camera,
          timestamp: Date.now(),
        });
      }
    }
  };

  const handleSelectOrigin = (newOrigin: OriginLocation) => {
    setIsOrbiting(false);
    setIsFlyingTrail(false);
    setHoverProfilePoint(null);
    setOrigin(newOrigin);
    // Re-sort trails and fly smoothly toward the closest trailhead to the new origin
    const features = trailsGeoJSON?.features || [];
    if (features.length > 0) {
      let closest = features[0];
      let bestDist = Infinity;
      for (const f of features) {
        const d = computeProximityStats(newOrigin, getTrailStartLngLat(f)).distanceMi;
        if (d < bestDist) {
          bestDist = d;
          closest = f;
        }
      }
      setSelectedTrailId(closest.properties.id);
      setCameraTarget({
        camera: {
          center: [newOrigin.lng, newOrigin.lat],
          zoom: 14.1,
          pitch: 60,
          bearing: -95,
        },
        timestamp: Date.now(),
      });
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-basalt-950 text-slate-100">
      {/* TOP FLOATING NAVIGATION, DOORDASH ADDRESS PILL & NEIGHBOURHOOD PRESETS */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex flex-col gap-2 p-2.5 lg:px-3.5">
        <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-2">
          {/* Brand Logo + DoorDash-Style "Explore Near Address" Pill + Live Sunset/AQI */}
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-slate-700/80 bg-basalt-900/95 p-1.5 shadow-2xl backdrop-blur-xl shrink-0">
            <div className="flex items-center gap-2 px-2 py-0.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-emerald-500 text-basalt-950 shadow-md">
                <Mountain className="h-4 w-4 stroke-[2.5]" />
              </div>
              <div className="hidden sm:block">
                <div className="text-[11.5px] font-extrabold tracking-tight text-white leading-none">
                  SPOKANE BLUFF &amp; BASIN
                </div>
                <div className="text-[9.5px] font-mono text-emerald-400 mt-0.5">
                  2.5D TOPO EXPLORER
                </div>
              </div>
            </div>

            {/* DoorDash-Style Location Search Pill */}
            <button
              type="button"
              data-testid="explore-near-address-pill"
              onClick={() => setIsAddressModalOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-basalt-950/90 px-2.5 py-1 text-left hover:border-amber-400 hover:bg-basalt-950 transition group"
            >
              <MapPin className="h-3.5 w-3.5 text-amber-400 shrink-0 group-hover:scale-110 transition-transform" />
              <div className="min-w-0 max-w-[175px] sm:max-w-[195px]">
                <div className="text-[9.5px] uppercase tracking-wider font-semibold text-amber-300/90 leading-none">
                  Explore Near {radiusMiles ? `• ≤${radiusMiles} mi` : 'Address'}
                </div>
                <div
                  data-testid="active-origin-label"
                  className="text-[11.5px] font-bold text-white truncate mt-0.5"
                >
                  {origin.label}
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            </button>

            {/* Live Spokane Weather, Smoke AQI & Golden Hour Sunset Pill */}
            <button
              type="button"
              data-testid="header-live-conditions-pill"
              onClick={() => {
                setWebcamModalTrailheadId(selectedTrailhead?.id);
                setIsWebcamModalOpen(true);
              }}
              className="hidden xl:flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-basalt-950/90 px-2.5 py-1 text-left hover:border-emerald-400/60 transition shrink-0"
              title="Spokane Live Trailhead Weather, Smoke AQI & Golden Hour Sunset"
            >
              <Sunset className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <div className="leading-tight">
                <div className="text-[10px] font-mono font-bold text-emerald-300 whitespace-nowrap">
                  {headerTelemetry?.tempF ?? 51}°F • AQI {headerTelemetry?.usAqi ?? 24}
                </div>
                <div className="text-[9.5px] font-mono text-amber-200/90 whitespace-nowrap">
                  Sunset {goldenHourInfo.sunsetStr}
                </div>
              </div>
            </button>
          </div>

          {/* Quick-Jump Spokane Neighbourhood Presets */}
          <nav
            aria-label="Spokane Trail Zone Quick-Jump Presets"
            className="pointer-events-auto flex items-center gap-1 overflow-x-auto max-w-full rounded-2xl border border-slate-700/80 bg-basalt-900/95 p-1.5 shadow-2xl backdrop-blur-xl"
          >
            {QUICK_JUMP_PRESETS.map((preset) => {
              const isActive =
                selectedTrail?.properties.trailhead_id === preset.trailheadId ||
                selectedTrailId === preset.trailId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`preset-pill-${preset.id}`}
                  onClick={() => handleQuickJump(preset)}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1 text-[11.5px] font-bold transition ${
                    isActive
                      ? 'bg-amber-500 text-basalt-950 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Compass className="h-3 w-3 shrink-0" />
                  <span>{preset.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* FLOATING RIGHT-SIDE 2.5D BASEMAP, SUN LIGHTING, TERRAIN EXAGGERATION & CONTOUR DOCK */}
      <div
        data-testid="terrain-control-dock"
        className="fixed top-20 right-3 z-20 hidden sm:flex flex-col gap-2.5 rounded-2xl border border-slate-700/80 bg-basalt-900/95 p-3 shadow-2xl backdrop-blur-xl w-60"
      >
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300">
          <span className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-amber-400" />
            2.5D Basemap Mode
          </span>
          <span className="font-mono text-[10px] text-emerald-400">DEM z13</span>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          <button
            type="button"
            data-testid="basemap-btn-topo-25d"
            onClick={() => setBasemapMode('topo-25d')}
            className={`flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold transition border ${
              basemapMode === 'topo-25d'
                ? 'bg-amber-500 text-basalt-950 border-amber-400 font-bold'
                : 'bg-basalt-950/70 text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            <span>2.5D Topo Terrain</span>
            <span className="text-[10px] opacity-80">Hillshade</span>
          </button>

          <button
            type="button"
            data-testid="basemap-btn-usgs-quad-25d"
            onClick={() => setBasemapMode('usgs-quad-25d')}
            className={`flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold transition border ${
              basemapMode === 'usgs-quad-25d'
                ? 'bg-amber-500 text-basalt-950 border-amber-400 font-bold'
                : 'bg-basalt-950/70 text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            <span>2.5D USGS Topo Quad</span>
            <span className="text-[10px] opacity-80">Contours</span>
          </button>

          <button
            type="button"
            data-testid="basemap-btn-satellite-25d"
            onClick={() => setBasemapMode('satellite-25d')}
            className={`flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold transition border ${
              basemapMode === 'satellite-25d'
                ? 'bg-amber-500 text-basalt-950 border-amber-400 font-bold'
                : 'bg-basalt-950/70 text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            <span>2.5D Satellite Hybrid</span>
            <span className="text-[10px] opacity-80">3D Imagery</span>
          </button>

          {/* Optional Google Photorealistic 3D Toggle (Only rendered when VITE_GOOGLE_MAPS_API_KEY is supplied) */}
          {googleMapsApiKey && (
            <button
              type="button"
              data-testid="basemap-btn-google-3d"
              onClick={() => setBasemapMode('google-3d')}
              className={`flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold transition border ${
                basemapMode === 'google-3d'
                  ? 'bg-emerald-500 text-basalt-950 border-emerald-400 font-bold'
                  : 'bg-basalt-950/70 text-emerald-300 border-emerald-500/40 hover:border-emerald-400'
              }`}
            >
              <span>Google Photorealistic 3D</span>
              <span className="text-[10px]">Tiles</span>
            </button>
          )}
        </div>

        {/* Sun & Atmosphere Lighting Switcher */}
        <div className="pt-2 border-t border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <span>Sun &amp; Atmosphere</span>
            <span className="font-mono text-amber-300">
              {lightingPreset === 'golden-hour'
                ? '285° NW'
                : lightingPreset === 'alpine-noon'
                ? '315° NW'
                : '260° W'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              data-testid="lighting-btn-golden-hour"
              onClick={() => setLightingPreset('golden-hour')}
              className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1 text-[10px] font-bold transition ${
                lightingPreset === 'golden-hour'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                  : 'border-slate-800 bg-basalt-950/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sunset className="h-3 w-3 shrink-0" />
              <span>Golden</span>
            </button>
            <button
              type="button"
              data-testid="lighting-btn-alpine-noon"
              onClick={() => setLightingPreset('alpine-noon')}
              className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1 text-[10px] font-bold transition ${
                lightingPreset === 'alpine-noon'
                  ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                  : 'border-slate-800 bg-basalt-950/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="h-3 w-3 shrink-0" />
              <span>Noon</span>
            </button>
            <button
              type="button"
              data-testid="lighting-btn-twilight-relief"
              onClick={() => setLightingPreset('twilight-relief')}
              className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1 text-[10px] font-bold transition ${
                lightingPreset === 'twilight-relief'
                  ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200'
                  : 'border-slate-800 bg-basalt-950/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Moon className="h-3 w-3 shrink-0" />
              <span>Dusk</span>
            </button>
          </div>
        </div>

        {/* Terrain Exaggeration Slider (1.0x to 2.0x) */}
        <div className="pt-2 border-t border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="terrain-exag-slider"
              className="font-semibold text-slate-300 flex items-center gap-1"
            >
              <Sliders className="h-3.5 w-3.5 text-amber-400" />
              3D Bluff Relief
            </label>
            <span className="font-mono text-amber-400 font-bold">
              {terrainExaggeration.toFixed(2)}x
            </span>
          </div>
          <input
            id="terrain-exag-slider"
            data-testid="terrain-exaggeration-slider"
            type="range"
            min="1.0"
            max="2.0"
            step="0.05"
            value={terrainExaggeration}
            onChange={(e) => setTerrainExaggeration(parseFloat(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
        </div>

        {/* Contour Relief & Webcam Quick Triggers */}
        <div className="flex items-center gap-1.5 pt-1">
          <button
            type="button"
            data-testid="toggle-contours-btn"
            onClick={() => setShowContours((v) => !v)}
            className={`flex-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              showContours
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-basalt-950 text-slate-400'
            }`}
          >
            {showContours ? 'Relief Shading: ON' : 'Relief Shading: OFF'}
          </button>
          <button
            type="button"
            data-testid="dock-webcam-btn"
            onClick={() => {
              setWebcamModalTrailheadId(selectedTrailhead?.id);
              setIsWebcamModalOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-basalt-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-amber-400 hover:text-white transition"
          >
            <Camera className="h-3 w-3 text-amber-400" />
            <span>Cams</span>
          </button>
        </div>
      </div>

      {/* 2.5D MAPLIBRE TOPOGRAPHIC VIEWPORT */}
      <main className="h-full w-full">
        <MapExplorer25D
          trailsGeoJSON={trailsGeoJSON}
          trailheads={trailheads}
          selectedTrail={selectedTrail}
          hoveredTrailId={hoveredTrailId}
          onSelectTrail={handleSelectTrail}
          onHoverTrail={setHoveredTrailId}
          basemapMode={basemapMode}
          lightingPreset={lightingPreset}
          terrainExaggeration={terrainExaggeration}
          showContours={showContours}
          origin={origin}
          radiusMiles={radiusMiles}
          hoverProfilePoint={hoverProfilePoint}
          cameraTarget={cameraTarget}
          isOrbiting={isOrbiting}
          onStopOrbit={() => setIsOrbiting(false)}
          isFlyingTrail={isFlyingTrail}
          onFlyPointUpdate={setHoverProfilePoint}
          onStopFlyTrail={() => setIsFlyingTrail(false)}
          onCameraChange={setCurrentCamera}
        />
      </main>

      {/* INTERACTIVE TRAIL DRAWER / MOBILE BOTTOM SHEET */}
      <TrailDrawer
        trailsWithDistance={trailsWithDistance}
        allTrailheads={trailheads}
        selectedTrail={selectedTrail}
        selectedTrailhead={selectedTrailhead}
        onSelectTrail={handleSelectTrail}
        origin={origin}
        radiusMiles={radiusMiles}
        onOpenAddressModal={() => setIsAddressModalOpen(true)}
        onOpenWebcamModal={(thId) => {
          setWebcamModalTrailheadId(thId);
          setIsWebcamModalOpen(true);
        }}
        hoverProfilePoint={hoverProfilePoint}
        onHoverProfilePoint={setHoverProfilePoint}
        onFocusWaypoint={(pt) => {
          setIsOrbiting(false);
          setIsFlyingTrail(false);
          setCameraTarget({
            camera: {
              center: [pt.lng, pt.lat],
              zoom: 15.6,
              pitch: 65,
              bearing: currentCamera.bearing,
            },
            timestamp: Date.now(),
          });
        }}
        isOrbiting={isOrbiting}
        onToggleOrbit={() => {
          setIsFlyingTrail(false);
          setIsOrbiting((v) => !v);
        }}
        isFlyingTrail={isFlyingTrail}
        onToggleFlyTrail={() => {
          setIsOrbiting(false);
          setIsFlyingTrail((v) => !v);
        }}
      />

      {/* DOORDASH-STYLE ADDRESS SEARCH MODAL */}
      <AddressSearchModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        currentOrigin={origin}
        onSelectOrigin={handleSelectOrigin}
        radiusMiles={radiusMiles}
        onSelectRadius={setRadiusMiles}
      />

      {/* SPOKANE COUNTY & MT. SPOKANE TRAILHEAD WEBCAM MODAL */}
      <WebcamModal
        isOpen={isWebcamModalOpen}
        onClose={() => setIsWebcamModalOpen(false)}
        trailheads={trailheads}
        initialTrailheadId={webcamModalTrailheadId || selectedTrailhead?.id}
      />
    </div>
  );
};

export default App;
