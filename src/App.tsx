import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Camera,
  ChevronDown,
  Compass,
  Layers,
  MapPin,
  Moon,
  Mountain,
  Radar,
  RotateCw,
  ShieldAlert,
  Sliders,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import type {
  BasemapMode,
  CameraView,
  ElevationProfilePoint,
  LandmarksGeoJSON,
  LightingPreset,
  LiveTelemetry,
  OriginLocation,
  PrivateTrailsGeoJSON,
  TrailFeature,
  TrailheadMetadata,
  TrailsGeoJSON,
} from './types/trails';
import {
  buildElevationProfile,
  computeProximityStats,
  DEFAULT_ORIGIN,
  getTrailMidpointLngLat,
  getTrailStartLngLat,
  QUICK_JUMP_PRESETS,
} from './utils/geo';
import { prefetchSpokaneGuide } from './utils/guideLoader';
import { hoverProfileStore } from './utils/hoverStore';
import { buildSiblingGlideCamera } from './utils/hubTrails';
import {
  getMobileCameraBottomPadding,
  resolveSheetStopOnMapInteract,
  type MobileSheetStop,
} from './utils/mobileSheet';
import { computeSpokaneGoldenHour, fetchSpokaneTelemetry } from './utils/telemetry';
import {
  createStage2NetworkLoader,
  mergeTrailFeatureCollection,
  resolvePendingFlyCamera,
  resolveSelectedTrail,
  shouldAccelerateNetworkLoad,
  type NetworkLoadStatus,
  type Stage2NetworkResult,
} from './utils/trailHydration';
import { ModalErrorBoundary } from './components/ModalErrorBoundary';
import { TrailDrawer } from './components/TrailDrawer';

declare global {
  interface Window {
    __STAGE1_PROMISE__?: Promise<[TrailsGeoJSON, TrailheadMetadata[], LandmarksGeoJSON | null]>;
  }
}

const loadMapExplorer25D = () =>
  import('./components/MapExplorer25D').then((m) => ({ default: m.MapExplorer25D }));
const LazyMapExplorer25D = React.lazy(loadMapExplorer25D);

const loadAddressSearchModal = () =>
  import('./components/AddressSearchModal').then((m) => ({ default: m.AddressSearchModal }));
const loadWebcamModal = () =>
  import('./components/WebcamModal').then((m) => ({ default: m.WebcamModal }));
const loadCorridorGuideModal = () =>
  import('./components/CorridorGuideModal').then((m) => ({ default: m.CorridorGuideModal }));
const loadCommandCenterModal = () =>
  import('./components/CommandCenterModal').then((m) => ({ default: m.CommandCenterModal }));
const loadHubTrailsPalette = () =>
  import('./components/HubTrailsPalette').then((m) => ({ default: m.HubTrailsPalette }));

const LazyAddressSearchModal = React.lazy(loadAddressSearchModal);
const LazyWebcamModal = React.lazy(loadWebcamModal);
const LazyCorridorGuideModal = React.lazy(loadCorridorGuideModal);
const LazyCommandCenterModal = React.lazy(loadCommandCenterModal);
const LazyHubTrailsPalette = React.lazy(loadHubTrailsPalette);

const prefetchAddressModal = () => {
  void loadAddressSearchModal().catch(() => {});
};
const prefetchWebcamModal = () => {
  void loadWebcamModal().catch(() => {});
};
const prefetchCorridorGuide = () => {
  void loadCorridorGuideModal().catch(() => {});
  prefetchSpokaneGuide();
};
const prefetchCommandCenter = () => {
  void loadCommandCenterModal().catch(() => {});
};
const prefetchHubTrails = () => {
  void loadHubTrailsPalette().catch(() => {});
};

const ModalLoadingPill: React.FC<{ label: string }> = ({ label }) => (
  <div
    role="status"
    aria-live="polite"
    data-testid="modal-chunk-loading-pill"
    className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-basalt-950/95 px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-2xl backdrop-blur-md"
  >
    <span
      className="h-3.5 w-3.5 rounded-full border-2 border-amber-400 border-t-transparent motion-safe:animate-spin"
      aria-hidden="true"
    />
    <span>{label}</span>
  </div>
);

function parseInitialUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const trail = params.get('trail') || 'rocket-gulch';
  const latRaw = params.get('lat');
  const lngRaw = params.get('lng');
  const pitchRaw = params.get('pitch');
  const bearingRaw = params.get('bearing');
  const lat = latRaw !== null ? Number(latRaw) : NaN;
  const lng = lngRaw !== null ? Number(lngRaw) : NaN;
  const pitch = pitchRaw !== null ? Number(pitchRaw) : NaN;
  const bearing = bearingRaw !== null ? Number(bearingRaw) : NaN;
  const radiusParam = params.get('radius');
  const basemapParam = params.get('basemap') as BasemapMode | null;
  const lightingParam = params.get('lighting') as LightingPreset | null;

  return {
    trailId: trail,
    originLat: !Number.isNaN(lat) && lat > 46 && lat < 49 ? lat : DEFAULT_ORIGIN.lat,
    originLng: !Number.isNaN(lng) && lng > -119 && lng < -115 ? lng : DEFAULT_ORIGIN.lng,
    pitch: !Number.isNaN(pitch) && pitch >= 0 && pitch <= 80 ? pitch : 64,
    bearing: !Number.isNaN(bearing) ? bearing : -112,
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
  const [privateTrailsGeoJSON, setPrivateTrailsGeoJSON] = useState<PrivateTrailsGeoJSON | null>(
    null
  );
  const [landmarksGeoJSON, setLandmarksGeoJSON] = useState<LandmarksGeoJSON | null>(null);
  const [trailheads, setTrailheads] = useState<TrailheadMetadata[]>([]);
  const [networkStatus, setNetworkStatus] = useState<NetworkLoadStatus>('idle');
  const [selectedTrailId, setSelectedTrailId] = useState<string>(initial.trailId);

  const featuredTrailsRef = useRef<TrailsGeoJSON | null>(null);
  const networkTrailsRef = useRef<TrailsGeoJSON | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const pendingFlyTrailIdRef = useRef<string | null>(
    initial.trailId !== 'rocket-gulch' ? initial.trailId : null
  );
  const idleHandleRef = useRef<number | null>(null);
  const timerHandleRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelScheduledStage2 = useCallback(() => {
    if (idleHandleRef.current !== null && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(idleHandleRef.current);
      idleHandleRef.current = null;
    }
    if (timerHandleRef.current !== null) {
      clearTimeout(timerHandleRef.current);
      timerHandleRef.current = null;
    }
  }, []);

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
  const [showBuildings3D, setShowBuildings3D] = useState<boolean>(true);
  const [showPrivateTrails, setShowPrivateTrails] = useState<boolean>(true);
  const [mapReadyToMount, setMapReadyToMount] = useState<boolean>(false);

  useEffect(() => {
    if (mapReadyToMount) return;
    if (trailsGeoJSON) {
      let innerRaf = 0;
      const outerRaf = requestAnimationFrame(() => {
        innerRaf = requestAnimationFrame(() => {
          void loadMapExplorer25D().catch(() => {});
          setMapReadyToMount(true);
        });
      });
      return () => {
        cancelAnimationFrame(outerRaf);
        if (innerRaf) cancelAnimationFrame(innerRaf);
      };
    }
    const fallbackTimer = setTimeout(() => {
      void loadMapExplorer25D().catch(() => {});
      setMapReadyToMount(true);
    }, 600);
    return () => clearTimeout(fallbackTimer);
  }, [trailsGeoJSON, mapReadyToMount]);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState<boolean>(false);
  const [isWebcamModalOpen, setIsWebcamModalOpen] = useState<boolean>(false);
  const [isCorridorGuideOpen, setIsCorridorGuideOpen] = useState<boolean>(false);
  const [isCommandCenterOpen, setIsCommandCenterOpen] = useState<boolean>(false);
  const [isHubTrailsOpen, setIsHubTrailsOpen] = useState<boolean>(false);
  const [openedAddress, setOpenedAddress] = useState<boolean>(false);
  const [openedWebcam, setOpenedWebcam] = useState<boolean>(false);
  const [openedCorridorGuide, setOpenedCorridorGuide] = useState<boolean>(false);
  const [openedCommandCenter, setOpenedCommandCenter] = useState<boolean>(false);
  const [openedHubTrails, setOpenedHubTrails] = useState<boolean>(false);
  const [mobileSheetStop, setMobileSheetStop] = useState<MobileSheetStop>('peek');
  const [isMobileLayersOpen, setIsMobileLayersOpen] = useState<boolean>(false);
  const [hubPaletteTrailheadId, setHubPaletteTrailheadId] =
    useState<string>('rocket-gulch-market');
  const pendingHubLeadTrailheadRef = useRef<string | null>(null);
  const prevSelectedTrailheadRef = useRef<string | null>(null);
  const [webcamModalTrailheadId, setWebcamModalTrailheadId] = useState<string | undefined>(
    undefined
  );
  const [isOrbiting, setIsOrbiting] = useState<boolean>(false);
  const [isFlyingTrail, setIsFlyingTrail] = useState<boolean>(false);
  const isOrbitingRef = useRef<boolean>(false);
  const isFlyingTrailRef = useRef<boolean>(false);
  isOrbitingRef.current = isOrbiting;
  isFlyingTrailRef.current = isFlyingTrail;
  const [cameraTarget, setCameraTarget] = useState<{
    camera: CameraView;
    timestamp: number;
    instant?: boolean;
    durationMs?: number;
  } | null>(null);
  const [currentCamera, setCurrentCamera] = useState<CameraView>({
    center: [-117.4058, 47.6136],
    zoom: 15.1,
    pitch: initial.pitch,
    bearing: initial.bearing,
  });
  const [headerTelemetry, setHeaderTelemetry] = useState<LiveTelemetry | null>(null);
  const goldenHourInfo = useMemo(() => computeSpokaneGoldenHour(), []);

  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const openAddressModal = useCallback(() => {
    setOpenedAddress(true);
    setIsAddressModalOpen(true);
  }, []);

  const openWebcamModal = useCallback((trailheadId?: string) => {
    setWebcamModalTrailheadId(trailheadId);
    setOpenedWebcam(true);
    setIsWebcamModalOpen(true);
  }, []);

  const openCorridorGuide = useCallback(() => {
    prefetchSpokaneGuide();
    setOpenedCorridorGuide(true);
    setIsCorridorGuideOpen(true);
  }, []);

  const openCommandCenter = useCallback(() => {
    setOpenedCommandCenter(true);
    setIsCommandCenterOpen(true);
  }, []);

  const toggleCommandCenter = useCallback(() => {
    setOpenedCommandCenter(true);
    setIsCommandCenterOpen((v) => !v);
  }, []);

  const toggleHubTrails = useCallback(() => {
    setOpenedHubTrails(true);
    setIsHubTrailsOpen((v) => {
      const next = !v;
      if (next) {
        setMobileSheetStop('peek');
        setIsMobileLayersOpen(false);
      }
      return next;
    });
  }, []);

  const handleUserMapInteract = useCallback(() => {
    setMobileSheetStop((prev) => resolveSheetStopOnMapInteract(prev));
    setIsMobileLayersOpen(false);
  }, []);

  const handleMobileSheetStopChange = useCallback((next: MobileSheetStop) => {
    setMobileSheetStop(next);
    if (next !== 'peek') {
      setIsMobileLayersOpen(false);
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsHubTrailsOpen(false);
      }
    }
  }, []);

  const applyStage2Result = useCallback(
    (result: Stage2NetworkResult<TrailsGeoJSON, PrivateTrailsGeoJSON>) => {
      if (!isMountedRef.current) return;
      if (networkTrailsRef.current === result.networkGeoJSON) {
        return;
      }
      networkTrailsRef.current = result.networkGeoJSON;
      const featured = featuredTrailsRef.current;
      if (featured) {
        setTrailsGeoJSON(mergeTrailFeatureCollection(featured, result.networkGeoJSON));
      } else {
        setTrailsGeoJSON(result.networkGeoJSON);
      }
      if (result.privateGeoJSON) {
        setPrivateTrailsGeoJSON(result.privateGeoJSON);
      }
    },
    []
  );

  const stage2LoaderRef = useRef<ReturnType<
    typeof createStage2NetworkLoader<TrailsGeoJSON, PrivateTrailsGeoJSON>
  > | null>(null);
  if (!stage2LoaderRef.current) {
    stage2LoaderRef.current = createStage2NetworkLoader<TrailsGeoJSON, PrivateTrailsGeoJSON>(
      fetch,
      {
        onLoaded: applyStage2Result,
        onStatusChange: (nextStatus) => {
          if (isMountedRef.current) {
            setNetworkStatus(nextStatus);
          }
        },
      }
    );
  }

  const loadFullNetwork = useCallback(
    (options?: { background?: boolean }) => {
      cancelScheduledStage2();
      const loader = stage2LoaderRef.current;
      if (!loader) return;
      void loader.load(options).catch((err) => {
        console.error('Failed to load Spokane regional trail network:', err);
      });
    },
    [cancelScheduledStage2]
  );

  const requireFullNetworkUrgent = useCallback(() => {
    loadFullNetwork();
  }, [loadFullNetwork]);

  useEffect(() => {
    if ((isWebcamModalOpen || isHubTrailsOpen) && networkStatus === 'idle') {
      requireFullNetworkUrgent();
    }
  }, [isWebcamModalOpen, isHubTrailsOpen, networkStatus, requireFullNetworkUrgent]);

  useEffect(() => {
    fetchSpokaneTelemetry(origin.lat, origin.lng, 2350).then(setHeaderTelemetry);
  }, [origin.lat, origin.lng]);

  // Ctrl+K / Cmd+K toggles South Hill Command Center
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleCommandCenter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleCommandCenter]);

  // Two-stage hydration: Stage 1 (featured + trailheads + landmarks) immediately,
  // Stage 2 (full OSM network + private tracks) on idle or accelerated on demand.
  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;

    const fetchStage1Fresh = (): Promise<
      [TrailsGeoJSON, TrailheadMetadata[], LandmarksGeoJSON | null]
    > =>
      Promise.all([
        fetch('./data/spokane-featured.geojson').then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json() as Promise<TrailsGeoJSON>;
        }),
        fetch('./data/spokane-trailheads.json').then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json() as Promise<TrailheadMetadata[]>;
        }),
        fetch('./data/spokane-landmarks.geojson')
          .then((r) => (r.ok ? (r.json() as Promise<LandmarksGeoJSON>) : null))
          .catch(() => null),
      ]);

    const stage1Promise = window.__STAGE1_PROMISE__
      ? window.__STAGE1_PROMISE__.catch(() => {
          window.__STAGE1_PROMISE__ = undefined;
          return fetchStage1Fresh();
        })
      : fetchStage1Fresh();

    stage1Promise
      .then(([featuredGeojson, ths, landmarksGeojson]) => {
        if (cancelled) return;
        featuredTrailsRef.current = featuredGeojson;
        const existingNetwork = networkTrailsRef.current;
        if (existingNetwork) {
          setTrailsGeoJSON(mergeTrailFeatureCollection(featuredGeojson, existingNetwork));
        } else {
          setTrailsGeoJSON(featuredGeojson);
        }
        setTrailheads(ths);
        setLandmarksGeoJSON(landmarksGeojson);

        const featuredIds = new Set(featuredGeojson.features.map((f) => f.properties.id));
        if (shouldAccelerateNetworkLoad({ initialTrailId: initial.trailId, featuredIds })) {
          loadFullNetwork();
        } else {
          const scheduleWhenCalm = (delayMs: number) => {
            timerHandleRef.current = setTimeout(() => {
              timerHandleRef.current = null;
              if (cancelled || stage2LoaderRef.current?.getStatus() !== 'idle') return;
              if (isFlyingTrailRef.current || isOrbitingRef.current) {
                scheduleWhenCalm(1500);
                return;
              }
              if (typeof window.requestIdleCallback === 'function') {
                idleHandleRef.current = window.requestIdleCallback(
                  () => {
                    idleHandleRef.current = null;
                    if (!cancelled && stage2LoaderRef.current?.getStatus() === 'idle') {
                      loadFullNetwork({ background: true });
                    }
                  },
                  { timeout: 1500 }
                );
              } else {
                loadFullNetwork({ background: true });
              }
            }, delayMs);
          };
          scheduleWhenCalm(3500);
        }
      })
      .catch((err) => {
        console.error('Failed to load Spokane Stage 1 trail data:', err);
      });

    return () => {
      cancelled = true;
      isMountedRef.current = false;
      cancelScheduledStage2();
    };
  }, [initial.trailId, loadFullNetwork, cancelScheduledStage2]);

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

  const resolvedSelection = useMemo(() => {
    const features = trailsGeoJSON?.features || [];
    return resolveSelectedTrail(features, selectedTrailId, networkStatus);
  }, [trailsGeoJSON, selectedTrailId, networkStatus]);

  const selectedTrail: TrailFeature | null = resolvedSelection.displayTrail;

  useEffect(() => {
    if (
      networkStatus === 'loaded' &&
      trailsGeoJSON &&
      !resolvedSelection.preserveRequestedId &&
      resolvedSelection.resolvedId &&
      resolvedSelection.resolvedId !== selectedTrailId
    ) {
      setSelectedTrailId(resolvedSelection.resolvedId);
    }
  }, [
    networkStatus,
    trailsGeoJSON,
    resolvedSelection.preserveRequestedId,
    resolvedSelection.resolvedId,
    selectedTrailId,
  ]);

  useEffect(() => {
    const resolved = resolvePendingFlyCamera({
      pendingTrailId: pendingFlyTrailIdRef.current,
      selectedTrailId,
      features: trailsGeoJSON?.features || [],
      trailheads,
      networkStatus,
    });
    pendingFlyTrailIdRef.current = resolved.nextPendingTrailId;
    if (resolved.camera) {
      setCameraTarget({
        camera: resolved.camera,
        timestamp: Date.now(),
      });
    }
  }, [trailsGeoJSON, trailheads, selectedTrailId, networkStatus]);

  const selectedTrailhead: TrailheadMetadata | null = useMemo(() => {
    if (!trailheads.length) return null;
    if (selectedTrail) {
      const match = trailheads.find((t) => t.id === selectedTrail.properties.trailhead_id);
      if (match) return match;
    }
    return trailheads[0];
  }, [trailheads, selectedTrail]);

  const hubTrailCount = useMemo(() => {
    const thId = selectedTrail?.properties.trailhead_id;
    if (!thId || !trailsGeoJSON) return 0;
    let count = 0;
    for (const feat of trailsGeoJSON.features) {
      if (feat.properties.trailhead_id === thId) count += 1;
    }
    return count;
  }, [selectedTrail, trailsGeoJSON]);

  // Resolve deferred hub lead trail once Stage 2 arrives (for hubs with 0 Stage-1 trails)
  useEffect(() => {
    const pendingHubId = pendingHubLeadTrailheadRef.current;
    if (!pendingHubId || !trailsGeoJSON) return;
    const hubTrails = trailsGeoJSON.features.filter(
      (f) => f.properties.trailhead_id === pendingHubId
    );
    if (hubTrails.length > 0) {
      pendingHubLeadTrailheadRef.current = null;
      prevSelectedTrailheadRef.current = pendingHubId;
      const lead = hubTrails.find((t) => t.properties.hero) || hubTrails[0];
      setSelectedTrailId(lead.properties.id);
    } else if (networkStatus === 'loaded' || networkStatus === 'error') {
      pendingHubLeadTrailheadRef.current = null;
    }
  }, [trailsGeoJSON, networkStatus]);

  // Sync HubTrailsPalette active trailhead whenever selectedTrail moves to a new hub (Review Focus #2)
  useEffect(() => {
    const thId = selectedTrail?.properties.trailhead_id;
    if (!thId || pendingHubLeadTrailheadRef.current) return;
    if (thId !== prevSelectedTrailheadRef.current) {
      prevSelectedTrailheadRef.current = thId;
      setHubPaletteTrailheadId(thId);
    }
  }, [selectedTrail]);

  const currentCameraRef = useRef<CameraView>(currentCamera);
  currentCameraRef.current = currentCamera;

  const handleQuickJump = (preset: (typeof QUICK_JUMP_PRESETS)[number]) => {
    pendingFlyTrailIdRef.current = null;
    pendingHubLeadTrailheadRef.current = null;
    prevSelectedTrailheadRef.current = preset.trailheadId;
    setHubPaletteTrailheadId(preset.trailheadId);
    setMobileSheetStop('peek');
    setIsMobileLayersOpen(false);
    setIsOrbiting(false);
    setIsFlyingTrail(false);
    hoverProfileStore.setPoint(null);
    setSelectedTrailId(preset.trailId);
    currentCameraRef.current = preset.camera;
    setCurrentCamera(preset.camera);
    setCameraTarget({
      camera: preset.camera,
      timestamp: Date.now(),
    });
  };

  const handleSelectTrail = useCallback(
    (trailId: string) => {
      pendingHubLeadTrailheadRef.current = null;
      setMobileSheetStop('peek');
      setIsMobileLayersOpen(false);
      setIsOrbiting(false);
      setIsFlyingTrail(false);
      hoverProfileStore.setPoint(null);
      setSelectedTrailId(trailId);
      const feat = trailsGeoJSON?.features.find((f) => f.properties.id === trailId);
      if (feat) {
        pendingFlyTrailIdRef.current = null;
        prevSelectedTrailheadRef.current = feat.properties.trailhead_id;
        setHubPaletteTrailheadId(feat.properties.trailhead_id);
        const th = trailheads.find((t) => t.id === feat.properties.trailhead_id);
        if (th?.camera) {
          currentCameraRef.current = th.camera;
          setCurrentCamera(th.camera);
          setCameraTarget({
            camera: th.camera,
            timestamp: Date.now(),
          });
        }
      } else {
        pendingFlyTrailIdRef.current = networkStatus === 'loaded' ? null : trailId;
        loadFullNetwork();
      }
    },
    [trailsGeoJSON, trailheads, networkStatus, loadFullNetwork]
  );

  const handleSelectSiblingTrail = useCallback(
    (trailId: string) => {
      pendingFlyTrailIdRef.current = null;
      pendingHubLeadTrailheadRef.current = null;
      setIsOrbiting(false);
      setIsFlyingTrail(false);
      hoverProfileStore.setPoint(null);
      setSelectedTrailId(trailId);
      const feat = trailsGeoJSON?.features.find((f) => f.properties.id === trailId);
      if (feat) {
        prevSelectedTrailheadRef.current = feat.properties.trailhead_id;
        const glideCamera = buildSiblingGlideCamera(feat, currentCameraRef.current);
        currentCameraRef.current = glideCamera;
        setCurrentCamera(glideCamera);
        setCameraTarget({
          camera: glideCamera,
          timestamp: Date.now(),
          durationMs: 450,
        });
      }
    },
    [trailsGeoJSON]
  );

  const handleSelectHubTrailhead = useCallback(
    (trailheadId: string) => {
      pendingFlyTrailIdRef.current = null;
      setIsOrbiting(false);
      setIsFlyingTrail(false);
      hoverProfileStore.setPoint(null);
      setMobileSheetStop('peek');
      setIsMobileLayersOpen(false);
      setOpenedHubTrails(true);
      setIsHubTrailsOpen(true);
      setHubPaletteTrailheadId(trailheadId);

      const hubTrails = (trailsGeoJSON?.features || []).filter(
        (f) => f.properties.trailhead_id === trailheadId
      );
      if (hubTrails.length > 0) {
        pendingHubLeadTrailheadRef.current = null;
        prevSelectedTrailheadRef.current = trailheadId;
        const lead = hubTrails.find((t) => t.properties.hero) || hubTrails[0];
        setSelectedTrailId(lead.properties.id);
      } else if (networkStatus !== 'loaded') {
        pendingHubLeadTrailheadRef.current = trailheadId;
        requireFullNetworkUrgent();
      }

      const th = trailheads.find((t) => t.id === trailheadId);
      if (th?.camera) {
        currentCameraRef.current = th.camera;
        setCurrentCamera(th.camera);
        setCameraTarget({
          camera: th.camera,
          timestamp: Date.now(),
        });
      }
    },
    [trailsGeoJSON, trailheads, networkStatus, requireFullNetworkUrgent]
  );

  const handleRetryHubNetwork = useCallback(() => {
    if (hubPaletteTrailheadId) {
      const hasAny = (trailsGeoJSON?.features || []).some(
        (f) => f.properties.trailhead_id === hubPaletteTrailheadId
      );
      if (!hasAny) {
        pendingHubLeadTrailheadRef.current = hubPaletteTrailheadId;
      }
    }
    requireFullNetworkUrgent();
  }, [hubPaletteTrailheadId, trailsGeoJSON, requireFullNetworkUrgent]);

  const handleSelectOrigin = (newOrigin: OriginLocation) => {
    pendingFlyTrailIdRef.current = null;
    pendingHubLeadTrailheadRef.current = null;
    setIsOrbiting(false);
    setIsFlyingTrail(false);
    hoverProfileStore.setPoint(null);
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

  const handleFlipCamera180 = () => {
    setIsOrbiting(false);
    setIsFlyingTrail(false);
    const nextBearing = ((currentCamera.bearing + 180 + 540) % 360) - 180;
    const pivotCenter: [number, number] =
      selectedTrail?.properties.id === 'rocket-gulch'
        ? [-117.4028, 47.6128]
        : selectedTrail
        ? getTrailMidpointLngLat(selectedTrail)
        : currentCamera.center;

    setCurrentCamera((prev) => ({
      ...prev,
      center: pivotCenter,
      bearing: Math.round(nextBearing),
    }));
    setCameraTarget({
      camera: {
        center: pivotCenter,
        zoom: Math.max(currentCamera.zoom, 15.2),
        pitch: Math.max(currentCamera.pitch, 63),
        bearing: Math.round(nextBearing),
      },
      timestamp: Date.now(),
    });
  };

  const handleBearingSliderChange = (nextBearing: number) => {
    setIsOrbiting(false);
    setIsFlyingTrail(false);
    setCurrentCamera((prev) => ({
      ...prev,
      bearing: nextBearing,
    }));
    setCameraTarget({
      camera: {
        center: currentCamera.center,
        zoom: currentCamera.zoom,
        pitch: currentCamera.pitch,
        bearing: nextBearing,
      },
      timestamp: Date.now(),
      instant: true,
    });
  };

  const currentBearingRef = useRef<number>(currentCamera.bearing);
  currentBearingRef.current = currentCamera.bearing;

  const stopOrbit = useCallback(() => setIsOrbiting(false), []);
  const stopFlyTrail = useCallback(() => setIsFlyingTrail(false), []);

  const handleFocusWaypoint = useCallback((pt: ElevationProfilePoint) => {
    setIsOrbiting(false);
    setIsFlyingTrail(false);
    setCameraTarget({
      camera: {
        center: [pt.lng, pt.lat],
        zoom: 15.6,
        pitch: 65,
        bearing: currentBearingRef.current,
      },
      timestamp: Date.now(),
    });
  }, []);

  const handleToggleOrbit = useCallback(() => {
    setIsFlyingTrail(false);
    setIsOrbiting((v) => !v);
  }, []);

  const handleToggleFlyTrail = useCallback(() => {
    setIsOrbiting(false);
    const next = !isFlyingTrailRef.current;
    if (next && selectedTrail) {
      const pts = buildElevationProfile(selectedTrail);
      if (pts.length > 0) hoverProfileStore.setPoint(pts[0]);
    }
    setIsFlyingTrail(next);
  }, [selectedTrail]);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-basalt-950 text-slate-100">
      {/* TOP FLOATING NAVIGATION, DOORDASH ADDRESS PILL & NEIGHBOURHOOD PRESETS */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex flex-col gap-1.5 sm:gap-2 p-1.5 sm:p-2.5 pt-[max(0.375rem,env(safe-area-inset-top,0px))] lg:pt-2.5 lg:px-3.5">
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
              onClick={openAddressModal}
              onMouseEnter={prefetchAddressModal}
              onFocus={prefetchAddressModal}
              className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-basalt-950/90 px-2.5 py-1 text-left hover:border-amber-400 hover:bg-basalt-950 transition group"
            >
              <MapPin className="h-3.5 w-3.5 text-amber-400 shrink-0 group-hover:scale-110 transition-transform" />
              <div className="min-w-0 max-w-[150px] sm:max-w-[168px]">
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
              onClick={() => openWebcamModal(selectedTrailhead?.id)}
              onMouseEnter={prefetchWebcamModal}
              onFocus={prefetchWebcamModal}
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

            {/* South Hill Command Center Hub Button */}
            <button
              type="button"
              data-testid="open-command-center-btn"
              aria-haspopup="dialog"
              onClick={openCommandCenter}
              onMouseEnter={prefetchCommandCenter}
              onFocus={prefetchCommandCenter}
              className="hidden sm:inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:border-emerald-300 hover:bg-emerald-500/25 transition shrink-0 whitespace-nowrap"
              title="Open South Hill Radial Command Center & Sortable Dispatcher (Ctrl+K)"
            >
              <Radar className="h-3.5 w-3.5 text-emerald-300 shrink-0" aria-hidden="true" />
              <span>Hub Sort</span>
            </button>

            {/* Floating Hub Trails Rapid-Compare Selector Button */}
            <button
              type="button"
              data-testid="header-open-hub-trails-btn"
              aria-pressed={isHubTrailsOpen}
              onClick={toggleHubTrails}
              onMouseEnter={prefetchHubTrails}
              onFocus={prefetchHubTrails}
              className={`hidden md:inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition shrink-0 whitespace-nowrap ${
                isHubTrailsOpen
                  ? 'border-amber-300 bg-amber-400 text-basalt-950 shadow-sm'
                  : 'border-sky-400/50 bg-sky-500/15 text-sky-200 hover:border-sky-300 hover:bg-sky-500/25'
              }`}
              title="Toggle floating Hub Trails selector for rapid-fire 3D sibling route comparison"
            >
              <Layers
                className={`h-3.5 w-3.5 shrink-0 ${isHubTrailsOpen ? 'text-basalt-950' : 'text-sky-300'}`}
                aria-hidden="true"
              />
              <span>Hub Trails</span>
            </button>

            {/* WA/ID Cross-Corridor 2026–2027 Field Guide Button */}
            <button
              type="button"
              data-testid="open-corridor-guide-btn"
              aria-haspopup="dialog"
              onClick={openCorridorGuide}
              onMouseEnter={prefetchCorridorGuide}
              onFocus={prefetchCorridorGuide}
              className="hidden sm:inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-amber-500/45 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:border-amber-400 hover:bg-amber-500/25 transition shrink-0 whitespace-nowrap"
              title="Open 2026–2027 West CdA–State Line, Freeman–Palouse & Southwest Spokane / Turnbull / Scablands Field Guide"
            >
              <Compass className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span>WA/ID Guide</span>
            </button>
          </div>

          {/* Quick-Jump Spokane & North Idaho Trail Zone Presets */}
          <nav
            aria-label="Spokane Trail Zone Quick-Jump Presets"
            className="pointer-events-auto flex min-w-0 items-center gap-1 overflow-x-auto max-w-full rounded-2xl border border-slate-700/80 bg-basalt-900/95 p-1.5 shadow-2xl backdrop-blur-xl"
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

        {/* MOBILE / TABLET (<1024px) COMPACT LAYERS POPOVER & QUICK-FLIP 180° PILLS */}
        <div
          className={`${
            mobileSheetStop === 'full' ? 'hidden' : 'lg:hidden flex'
          } pointer-events-auto self-end flex-col items-end gap-1.5`}
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="mobile-layers-btn"
              aria-expanded={isMobileLayersOpen}
              onClick={() => {
                setIsMobileLayersOpen((v) => {
                  const next = !v;
                  if (next) setIsHubTrailsOpen(false);
                  return next;
                });
              }}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold shadow-xl backdrop-blur-md transition ${
                isMobileLayersOpen
                  ? 'border-amber-300 bg-amber-400 text-basalt-950'
                  : 'border-slate-700/90 bg-basalt-900/95 text-slate-200 hover:border-amber-400/60'
              }`}
            >
              <Layers
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${isMobileLayersOpen ? 'text-basalt-950' : 'text-amber-400'}`}
              />
              <span>Layers</span>
            </button>

            <button
              type="button"
              data-testid="mobile-flip-180-btn"
              onClick={handleFlipCamera180}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-amber-400/60 bg-basalt-900/95 px-3 py-1 text-xs font-bold text-amber-200 shadow-xl backdrop-blur-md"
            >
              <RotateCw aria-hidden="true" className="h-3.5 w-3.5 text-amber-400" />
              <span>Flip 180°</span>
            </button>
          </div>

          {isMobileLayersOpen && (
            <div
              data-testid="mobile-layers-popover"
              className="w-60 max-h-[calc(100dvh-220px)] overflow-y-auto rounded-2xl border border-slate-700/85 bg-basalt-900/95 p-2.5 shadow-2xl backdrop-blur-xl space-y-2"
            >
              <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-300">
                <span>3D Basemap &amp; Overlays</span>
                <button
                  type="button"
                  aria-label="Close map layers"
                  onClick={() => setIsMobileLayersOpen(false)}
                  className="inline-flex min-h-[28px] min-w-[28px] items-center justify-center rounded-md text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ['topo-25d', 'Topo'],
                    ['usgs-quad-25d', 'USGS'],
                    ['satellite-25d', 'Satellite'],
                  ] as Array<[BasemapMode, string]>
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    data-testid={`mobile-basemap-${mode}`}
                    onClick={() => setBasemapMode(mode)}
                    className={`min-h-[30px] rounded-lg border py-1 text-[11px] font-bold transition ${
                      basemapMode === mode
                        ? 'border-amber-400 bg-amber-500 text-basalt-950'
                        : 'border-slate-800 bg-basalt-950/80 text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    ['golden-hour', 'Golden'],
                    ['alpine-noon', 'Noon'],
                    ['twilight-relief', 'Dusk'],
                  ] as Array<[LightingPreset, string]>
                ).map(([preset, label]) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLightingPreset(preset)}
                    className={`min-h-[30px] rounded-lg border py-1 text-[10.5px] font-semibold transition ${
                      lightingPreset === preset
                        ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                        : 'border-slate-800 bg-basalt-950/80 text-slate-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  aria-pressed={showContours}
                  onClick={() => setShowContours((v) => !v)}
                  className={`min-h-[30px] rounded-lg border px-2 py-1 text-[10.5px] font-bold transition ${
                    showContours
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-800 bg-basalt-950 text-slate-400'
                  }`}
                >
                  20ft Topo
                </button>
                <button
                  type="button"
                  aria-pressed={showBuildings3D}
                  onClick={() => setShowBuildings3D((v) => !v)}
                  className={`min-h-[30px] rounded-lg border px-2 py-1 text-[10.5px] font-bold transition ${
                    showBuildings3D
                      ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                      : 'border-slate-800 bg-basalt-950 text-slate-400'
                  }`}
                >
                  Houses
                </button>
                <button
                  type="button"
                  aria-pressed={showPrivateTrails}
                  onClick={() => setShowPrivateTrails((v) => !v)}
                  className={`min-h-[30px] rounded-lg border px-2 py-1 text-[10.5px] font-bold transition ${
                    showPrivateTrails
                      ? 'border-rose-400/70 bg-rose-500/15 text-rose-200'
                      : 'border-slate-800 bg-basalt-950 text-slate-400'
                  }`}
                >
                  Private
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileLayersOpen(false);
                    openWebcamModal(selectedTrailhead?.id);
                  }}
                  onMouseEnter={prefetchWebcamModal}
                  onFocus={prefetchWebcamModal}
                  className="min-h-[30px] rounded-lg border border-slate-700 bg-basalt-800 px-2 py-1 text-[10.5px] font-bold text-slate-200"
                >
                  Trail Cams
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* FLOATING RIGHT-SIDE 2.5D BASEMAP, SUN LIGHTING, 360° CAMERA FLIP & TOPO CONTOUR DOCK */}
      <div
        data-testid="terrain-control-dock"
        className="fixed top-20 right-3 z-20 hidden lg:flex flex-col gap-2 rounded-2xl border border-slate-700/80 bg-basalt-900/95 p-3 shadow-2xl backdrop-blur-xl w-64"
      >
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300">
          <span className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-amber-400" />
            3D Topo &amp; Basemap
          </span>
          <span className="font-mono text-[10px] text-emerald-400">3DEP z14</span>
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
            <span>2.5D Shaded Topo</span>
            <span className="text-[10px] opacity-80">20ft Isolines</span>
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
            <span className="text-[10px] opacity-80">7.5′ Quad</span>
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
            <span>2.5D Satellite + Topo</span>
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

        {/* 360° Camera Angle & 1-Click "Flip 180° Opposite Side" */}
        <div className="pt-2 border-t border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between gap-1.5">
            <label
              htmlFor="camera-bearing-slider"
              className="text-[10.5px] font-bold uppercase tracking-wider text-slate-300"
            >
              3D Angle ({currentCamera.bearing}°)
            </label>
            <button
              type="button"
              data-testid="flip-camera-180-btn"
              onClick={handleFlipCamera180}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/60 bg-amber-500/20 px-2 py-0.5 text-[10.5px] font-bold text-amber-200 hover:bg-amber-500/35 hover:text-white transition"
              title="Rotate camera 180° to inspect the bluff & houses from the opposite side"
            >
              <RotateCw className="h-3 w-3 text-amber-400" />
              <span>Flip 180°</span>
            </button>
          </div>
          <input
            id="camera-bearing-slider"
            data-testid="camera-bearing-slider"
            type="range"
            min="-180"
            max="180"
            step="4"
            value={currentCamera.bearing}
            onChange={(e) => handleBearingSliderChange(parseInt(e.target.value, 10))}
            className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
        </div>

        {/* Sun & Atmosphere Lighting Switcher */}
        <div className="pt-1.5 border-t border-slate-800 space-y-1.5">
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
        <div className="pt-1.5 border-t border-slate-800 space-y-1">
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

        {/* 20ft Vector Contours, 3D Extruded Houses, Private Trails & Webcam Toggles */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            data-testid="toggle-contours-btn"
            aria-pressed={showContours}
            onClick={() => setShowContours((v) => !v)}
            className={`min-h-[26px] inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
              showContours
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-basalt-950 text-slate-400'
            }`}
            title="Toggle 20-ft minor & 100-ft index vector contour lines"
          >
            <span>20ft Topo</span>
          </button>
          <button
            type="button"
            data-testid="toggle-3d-buildings-btn"
            aria-pressed={showBuildings3D}
            onClick={() => setShowBuildings3D((v) => !v)}
            className={`min-h-[26px] inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
              showBuildings3D
                ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-basalt-950 text-slate-400'
            }`}
            title="Toggle 3D extruded residential houses & parcels"
          >
            <Building2 aria-hidden="true" className="h-3 w-3 shrink-0" />
            <span>Houses</span>
          </button>
          <button
            type="button"
            data-testid="toggle-private-trails-btn"
            aria-pressed={showPrivateTrails}
            onClick={() => setShowPrivateTrails((v) => !v)}
            className={`min-h-[26px] inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
              showPrivateTrails
                ? 'border-rose-400/70 bg-rose-500/15 text-rose-200'
                : 'border-slate-800 bg-basalt-950 text-slate-400'
            }`}
            title="Highlight restricted & private-property trails (dashed rose hazard tracks)"
          >
            <ShieldAlert aria-hidden="true" className="h-3 w-3 shrink-0 text-rose-400" />
            <span>Private Trails</span>
          </button>
          <button
            type="button"
            data-testid="dock-webcam-btn"
            onClick={() => openWebcamModal(selectedTrailhead?.id)}
            onMouseEnter={prefetchWebcamModal}
            onFocus={prefetchWebcamModal}
            className="min-h-[26px] inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-basalt-800 px-2 py-1 text-[10px] font-bold text-slate-200 hover:border-amber-400 hover:text-white transition"
          >
            <Camera aria-hidden="true" className="h-3 w-3 text-amber-400 shrink-0" />
            <span>Trail Cams</span>
          </button>
        </div>

        <div className="text-[9.5px] text-slate-400 text-center font-mono leading-tight pt-0.5">
          Right-drag or Ctrl+drag map to free-rotate 3D
        </div>
      </div>

      {/* 2.5D MAPLIBRE TOPOGRAPHIC VIEWPORT */}
      <main className="h-full w-full bg-basalt-950">
        {mapReadyToMount ? (
          <Suspense fallback={<div className="h-full w-full bg-basalt-950" />}>
            <LazyMapExplorer25D
              trailsGeoJSON={trailsGeoJSON}
              privateTrailsGeoJSON={privateTrailsGeoJSON}
              landmarksGeoJSON={landmarksGeoJSON}
              trailheads={trailheads}
              selectedTrail={selectedTrail}
              onSelectTrail={handleSelectTrail}
              onSelectTrailhead={handleSelectHubTrailhead}
              basemapMode={basemapMode}
              lightingPreset={lightingPreset}
              terrainExaggeration={terrainExaggeration}
              showContours={showContours}
              showBuildings3D={showBuildings3D}
              showPrivateTrails={showPrivateTrails}
              origin={origin}
              radiusMiles={radiusMiles}
              cameraTarget={cameraTarget}
              isOrbiting={isOrbiting}
              onStopOrbit={stopOrbit}
              isFlyingTrail={isFlyingTrail}
              onStopFlyTrail={stopFlyTrail}
              onCameraChange={setCurrentCamera}
              onUserMapInteract={handleUserMapInteract}
              mobileBottomPaddingPx={getMobileCameraBottomPadding(mobileSheetStop)}
              mobileSheetStop={mobileSheetStop}
            />
          </Suspense>
        ) : (
          <div className="h-full w-full bg-basalt-950" />
        )}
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
        onOpenAddressModal={openAddressModal}
        onOpenWebcamModal={openWebcamModal}
        onOpenCorridorGuide={openCorridorGuide}
        onOpenCommandCenter={openCommandCenter}
        networkStatus={networkStatus}
        onRequireFullNetwork={requireFullNetworkUrgent}
        onPrefetchAddressModal={prefetchAddressModal}
        onPrefetchWebcamModal={prefetchWebcamModal}
        onPrefetchCorridorGuide={prefetchCorridorGuide}
        onPrefetchCommandCenter={prefetchCommandCenter}
        onFocusWaypoint={handleFocusWaypoint}
        isOrbiting={isOrbiting}
        onToggleOrbit={handleToggleOrbit}
        isFlyingTrail={isFlyingTrail}
        onToggleFlyTrail={handleToggleFlyTrail}
        isHubTrailsOpen={isHubTrailsOpen}
        onToggleHubTrails={toggleHubTrails}
        onPrefetchHubTrails={prefetchHubTrails}
        hubTrailCount={hubTrailCount}
        mobileSheetStop={mobileSheetStop}
        onMobileSheetStopChange={handleMobileSheetStopChange}
      />

      {/* FLOATING NON-MODAL HUB TRAILS RAPID-COMPARE SELECTOR PALETTE */}
      {openedHubTrails && (
        <ModalErrorBoundary
          isOpen={isHubTrailsOpen}
          onClose={() => setIsHubTrailsOpen(false)}
          modalTitle="Hub Trails"
        >
          <Suspense
            fallback={isHubTrailsOpen ? <ModalLoadingPill label="Loading Hub Trails…" /> : null}
          >
            <LazyHubTrailsPalette
              isOpen={isHubTrailsOpen}
              onClose={() => setIsHubTrailsOpen(false)}
              activeTrailheadId={hubPaletteTrailheadId}
              selectedTrailId={selectedTrailId}
              trailheads={trailheads}
              trails={trailsGeoJSON?.features || []}
              networkStatus={networkStatus}
              onSelectSiblingTrail={handleSelectSiblingTrail}
              onSelectHubTrailhead={handleSelectHubTrailhead}
              onRequireFullNetwork={handleRetryHubNetwork}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {/* DOORDASH-STYLE ADDRESS SEARCH MODAL (LAZY + HOVER/FOCUS PREFETCH) */}
      {openedAddress && (
        <ModalErrorBoundary
          isOpen={isAddressModalOpen}
          onClose={() => setIsAddressModalOpen(false)}
          modalTitle="Address Search"
        >
          <Suspense
            fallback={
              isAddressModalOpen ? <ModalLoadingPill label="Loading address search…" /> : null
            }
          >
            <LazyAddressSearchModal
              isOpen={isAddressModalOpen}
              onClose={() => setIsAddressModalOpen(false)}
              currentOrigin={origin}
              onSelectOrigin={handleSelectOrigin}
              radiusMiles={radiusMiles}
              onSelectRadius={setRadiusMiles}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {/* SPOKANE COUNTY & MT. SPOKANE TRAILHEAD WEBCAM MODAL (LAZY + HOVER/FOCUS PREFETCH) */}
      {openedWebcam && (
        <ModalErrorBoundary
          isOpen={isWebcamModalOpen}
          onClose={() => setIsWebcamModalOpen(false)}
          modalTitle="Trailhead Webcams"
        >
          <Suspense
            fallback={
              isWebcamModalOpen ? <ModalLoadingPill label="Loading trailhead cams…" /> : null
            }
          >
            <LazyWebcamModal
              isOpen={isWebcamModalOpen}
              onClose={() => setIsWebcamModalOpen(false)}
              trailheads={trailheads}
              trails={trailsGeoJSON?.features || []}
              initialTrailheadId={webcamModalTrailheadId || selectedTrailhead?.id}
              onSelectTrailAndFly={(trailId) => {
                handleSelectTrail(trailId);
                setIsWebcamModalOpen(false);
              }}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {/* FREEMAN SD #358 & OLD PALOUSE CORRIDOR 2026 FIELD GUIDE MODAL (LAZY + HOVER/FOCUS PREFETCH) */}
      {openedCorridorGuide && (
        <ModalErrorBoundary
          isOpen={isCorridorGuideOpen}
          onClose={() => setIsCorridorGuideOpen(false)}
          modalTitle="WA/ID Corridor Guide"
        >
          <Suspense
            fallback={
              isCorridorGuideOpen ? <ModalLoadingPill label="Loading WA/ID Field Guide…" /> : null
            }
          >
            <LazyCorridorGuideModal
              isOpen={isCorridorGuideOpen}
              onClose={() => setIsCorridorGuideOpen(false)}
              onSelectTrailAndFly={(trailId) => handleSelectTrail(trailId)}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {/* SOUTH HILL COMMAND CENTER RADIAL DISPATCHER MODAL (LAZY + HOVER/FOCUS/CTRL+K PREFETCH) */}
      {openedCommandCenter && (
        <ModalErrorBoundary
          isOpen={isCommandCenterOpen}
          onClose={() => setIsCommandCenterOpen(false)}
          modalTitle="South Hill Command Center"
        >
          <Suspense
            fallback={
              isCommandCenterOpen ? <ModalLoadingPill label="Loading Command Center…" /> : null
            }
          >
            <LazyCommandCenterModal
              isOpen={isCommandCenterOpen}
              onClose={() => setIsCommandCenterOpen(false)}
              trailsWithDistance={trailsWithDistance}
              trailheads={trailheads}
              origin={origin}
              onSelectOrigin={handleSelectOrigin}
              onOpenAddressModal={openAddressModal}
              onSelectTrailAndFly={(trailId) => handleSelectTrail(trailId)}
              networkStatus={networkStatus}
              onRequireFullNetwork={requireFullNetworkUrgent}
              onPrefetchAddressModal={prefetchAddressModal}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}
    </div>
  );
};

export default App;
