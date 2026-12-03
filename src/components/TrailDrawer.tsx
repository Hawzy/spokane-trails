import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  Camera,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Dog,
  Download,
  ExternalLink,
  Flame,
  Footprints,
  Navigation,
  Orbit,
  Play,
  Radar,
  ShieldCheck,
  Sparkles,
  Square,
  Trees,
  Zap,
} from 'lucide-react';
import type {
  ActivityMode,
  ElevationProfilePoint,
  LiveTelemetry,
  OriginLocation,
  TrailFeature,
  TrailheadMetadata,
} from '../types/trails';
import {
  classifySouthHillArea,
  computeProximityStats,
  downloadTrailGpx,
  estimateActivityStats,
  getTrailStartLngLat,
  type CompassDirection,
} from '../utils/geo';
import {
  cycleMobileSheetStop,
  resolveSheetDragStop,
  type MobileSheetStop,
} from '../utils/mobileSheet';
import { fetchSpokaneTelemetry } from '../utils/telemetry';
import type { NetworkLoadStatus } from '../utils/trailHydration';
import { ElevationProfileChart } from './ElevationProfileChart';

interface TrailWithDistance {
  trail: TrailFeature;
  distanceMi: number;
  driveMins: number;
  bikeMins: number;
  walkMins: number;
  bearingDeg?: number;
  compassDir?: CompassDirection;
  compassArrow?: string;
}

type VibeFilter =
  | 'all'
  | 'featured'
  | 'south_hill'
  | 'valley'
  | 'freeman'
  | 'idaho'
  | 'west'
  | 'dogs'
  | 'mtb'
  | 'free'
  | 'shaded';
type DrawerSortMode = 'drive' | 'short' | 'climb' | 'flat';

interface TrailDrawerProps {
  trailsWithDistance: TrailWithDistance[];
  allTrailheads: TrailheadMetadata[];
  selectedTrail: TrailFeature | null;
  selectedTrailhead: TrailheadMetadata | null;
  onSelectTrail: (trailId: string) => void;
  origin: OriginLocation;
  radiusMiles: number | null;
  onOpenAddressModal: () => void;
  onOpenWebcamModal: (trailheadId?: string) => void;
  onOpenCorridorGuide?: () => void;
  onOpenCommandCenter?: () => void;
  onFocusWaypoint?: (pt: ElevationProfilePoint) => void;
  isOrbiting: boolean;
  onToggleOrbit: () => void;
  isFlyingTrail: boolean;
  onToggleFlyTrail: () => void;
  networkStatus?: NetworkLoadStatus;
  onRequireFullNetwork?: () => void;
  onPrefetchAddressModal?: () => void;
  onPrefetchWebcamModal?: () => void;
  onPrefetchCorridorGuide?: () => void;
  onPrefetchCommandCenter?: () => void;
  isHubTrailsOpen?: boolean;
  onToggleHubTrails?: () => void;
  onPrefetchHubTrails?: () => void;
  hubTrailCount?: number;
  mobileSheetStop?: MobileSheetStop;
  onMobileSheetStopChange?: (next: MobileSheetStop) => void;
}

export const TrailDrawer: React.FC<TrailDrawerProps> = React.memo(({
  trailsWithDistance,
  allTrailheads,
  selectedTrail,
  selectedTrailhead,
  onSelectTrail,
  origin,
  onOpenAddressModal,
  onOpenWebcamModal,
  onOpenCorridorGuide,
  onOpenCommandCenter,
  onFocusWaypoint,
  isOrbiting,
  onToggleOrbit,
  isFlyingTrail,
  onToggleFlyTrail,
  networkStatus,
  onRequireFullNetwork,
  onPrefetchAddressModal,
  onPrefetchWebcamModal,
  onPrefetchCorridorGuide,
  onPrefetchCommandCenter,
  isHubTrailsOpen,
  onToggleHubTrails,
  onPrefetchHubTrails,
  hubTrailCount,
  mobileSheetStop: controlledSheetStop,
  onMobileSheetStopChange,
}) => {
  const [internalSheetStop, setInternalSheetStop] = useState<MobileSheetStop>('peek');
  const [activeTab, setActiveTab] = useState<'overview' | 'trails-list' | 'conditions'>('overview');
  const sheetStop = controlledSheetStop ?? internalSheetStop;
  const sheetStopRef = useRef<MobileSheetStop>(sheetStop);
  sheetStopRef.current = sheetStop;
  const setSheetStop = (next: MobileSheetStop) => {
    if (next === 'half') {
      setActiveTab('overview');
    }
    setInternalSheetStop(next);
    onMobileSheetStopChange?.(next);
  };
  const dragStartYRef = useRef<number | null>(null);
  const didDragSwipeRef = useRef<boolean>(false);
  const swipeResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (sheetStop === 'half' && activeTab !== 'overview') {
      setActiveTab('overview');
    }
  }, [sheetStop, activeTab]);

  useEffect(() => {
    return () => {
      if (swipeResetTimerRef.current) clearTimeout(swipeResetTimerRef.current);
    };
  }, []);
  const [activityMode, setActivityMode] = useState<ActivityMode>('hike');
  const [vibeFilter, setVibeFilter] = useState<VibeFilter>('all');
  const [drawerSort, setDrawerSort] = useState<DrawerSortMode>('drive');
  const [telemetry, setTelemetry] = useState<LiveTelemetry>({
    loading: true,
    tempF: 54,
    windMph: '7 mph',
    windDir: 'SW',
    shortForecast: 'Crisp & Clear',
    usAqi: 22,
    pm25: 4.8,
    aqiLabel: 'Clear Air',
    aqiColor: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15',
    hourly: [],
    updatedAt: 'Live',
  });

  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  useEffect(() => {
    if (!selectedTrail) return;
    let active = true;
    const [lng, lat] = getTrailStartLngLat(selectedTrail);
    const elevFt = selectedTrail.properties.max_elev_ft || 2350;

    fetchSpokaneTelemetry(lat, lng, elevFt).then((data) => {
      if (active) setTelemetry(data);
    });

    return () => {
      active = false;
    };
  }, [selectedTrail]);

  const trailheadById = useMemo(() => {
    const map = new Map<string, TrailheadMetadata>();
    for (const th of allTrailheads) map.set(th.id, th);
    return map;
  }, [allTrailheads]);

  const vibeCounts = useMemo(() => {
    let featured = 0;
    let south_hill = 0;
    let valley = 0;
    let freeman = 0;
    let idaho = 0;
    let west = 0;
    let dogs = 0;
    let mtb = 0;
    let free = 0;
    let shaded = 0;
    for (const { trail } of trailsWithDistance) {
      const th = trailheadById.get(trail.properties.trailhead_id);
      const areaId = classifySouthHillArea(trail.properties.trailhead_id);
      if (trail.properties.hero) featured++;
      if (
        (th && th.corridor_tier === 'south_hill_valley_corridor') ||
        areaId === 'south_hill_core'
      ) {
        south_hill++;
      }
      if (areaId === 'valley_saltese_liberty' || areaId === 'dishman_tower_east') {
        valley++;
      }
      if (
        th &&
        (th.corridor_tier === 'freeman_sd_358' ||
          th.corridor_tier === 'old_palouse_gateway' ||
          th.corridor_tier === 'freeman_perimeter' ||
          th.corridor_tier === 'temple_sr27_gateway')
      ) {
        freeman++;
      }
      if (th && th.corridor_tier === 'west_cda_stateline_id') idaho++;
      if (
        th &&
        (th.corridor_tier === 'west_rim_latah_fishlake' ||
          th.corridor_tier === 'west_plains_scablands')
      ) {
        west++;
      }
      if (!th || th.rules.dogs_allowed) dogs++;
      if (!th || th.rules.bikes_allowed) mtb++;
      if (!th || th.pass_type === 'free') free++;
      if (th && th.shade_pct >= 62) shaded++;
    }
    return {
      all: trailsWithDistance.length,
      featured,
      south_hill,
      valley,
      freeman,
      idaho,
      west,
      dogs,
      mtb,
      free,
      shaded,
    };
  }, [trailsWithDistance, trailheadById]);

  const filteredClosestTrails = useMemo(() => {
    const filtered = trailsWithDistance.filter(({ trail }) => {
      const th = trailheadById.get(trail.properties.trailhead_id);
      const areaId = classifySouthHillArea(trail.properties.trailhead_id);
      if (vibeFilter === 'featured') return trail.properties.hero;
      if (vibeFilter === 'south_hill') {
        return (
          (th ? th.corridor_tier === 'south_hill_valley_corridor' : false) ||
          areaId === 'south_hill_core'
        );
      }
      if (vibeFilter === 'valley') {
        return areaId === 'valley_saltese_liberty' || areaId === 'dishman_tower_east';
      }
      if (vibeFilter === 'freeman') {
        return th
          ? th.corridor_tier === 'freeman_sd_358' ||
              th.corridor_tier === 'old_palouse_gateway' ||
              th.corridor_tier === 'freeman_perimeter' ||
              th.corridor_tier === 'temple_sr27_gateway'
          : false;
      }
      if (vibeFilter === 'idaho') {
        return th ? th.corridor_tier === 'west_cda_stateline_id' : false;
      }
      if (vibeFilter === 'west') {
        return th
          ? th.corridor_tier === 'west_rim_latah_fishlake' ||
              th.corridor_tier === 'west_plains_scablands'
          : false;
      }
      if (vibeFilter === 'dogs') return th ? th.rules.dogs_allowed : true;
      if (vibeFilter === 'mtb') return th ? th.rules.bikes_allowed : true;
      if (vibeFilter === 'free') return th ? th.pass_type === 'free' : true;
      if (vibeFilter === 'shaded') return th ? th.shade_pct >= 62 : false;
      return true;
    });

    if (drawerSort === 'drive') return filtered;
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (drawerSort === 'short') return a.trail.properties.length_mi - b.trail.properties.length_mi;
      if (drawerSort === 'climb') {
        return b.trail.properties.elevation_gain_ft - a.trail.properties.elevation_gain_ft;
      }
      return a.trail.properties.max_grade_pct - b.trail.properties.max_grade_pct;
    });
    return sorted;
  }, [trailsWithDistance, trailheadById, vibeFilter, drawerSort]);

  if (!selectedTrail || !selectedTrailhead) return null;

  const prox = computeProximityStats(origin, getTrailStartLngLat(selectedTrail));
  const diff = selectedTrail.properties.difficulty;
  const diffBadgeStyle =
    diff === 'Easy'
      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      : diff === 'Moderate'
      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
      : 'bg-amber-500/20 text-amber-300 border-amber-500/40';

  const hikeStats = estimateActivityStats(
    selectedTrail,
    'hike',
    selectedTrailhead.rules.bikes_allowed
  );
  const runStats = estimateActivityStats(
    selectedTrail,
    'run',
    selectedTrailhead.rules.bikes_allowed
  );
  const mtbStats = estimateActivityStats(
    selectedTrail,
    'mtb',
    selectedTrailhead.rules.bikes_allowed
  );
  const activeStats =
    activityMode === 'hike' ? hikeStats : activityMode === 'run' ? runStats : mtbStats;

  const isPeek = sheetStop === 'peek';
  const isHalf = sheetStop === 'half';
  const mobileHeightClass = isPeek
    ? 'max-h-[calc(118px+env(safe-area-inset-bottom,0px))]'
    : isHalf
    ? 'max-h-[46dvh]'
    : 'max-h-[min(86dvh,calc(100dvh-96px-env(safe-area-inset-top,0px)))]';

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartYRef.current = e.clientY;
    didDragSwipeRef.current = false;

    const cleanup = () => {
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerCancel);
    };

    const onWindowPointerUp = (upEvent: PointerEvent) => {
      cleanup();
      if (dragStartYRef.current === null) return;
      const deltaY = upEvent.clientY - dragStartYRef.current;
      dragStartYRef.current = null;
      const currentStop = sheetStopRef.current;
      const nextStop = resolveSheetDragStop(currentStop, deltaY);
      if (nextStop !== currentStop) {
        didDragSwipeRef.current = true;
        if (swipeResetTimerRef.current) clearTimeout(swipeResetTimerRef.current);
        swipeResetTimerRef.current = setTimeout(() => {
          didDragSwipeRef.current = false;
        }, 80);
        setSheetStop(nextStop);
      }
    };

    const onWindowPointerCancel = () => {
      cleanup();
      dragStartYRef.current = null;
    };

    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerCancel);
  };

  return (
    <aside
      data-testid="trail-intelligence-drawer"
      data-mobile-stop={sheetStop}
      aria-label="Selected Trail Intelligence & Proximity Explorer"
      className={`isolated-panel fixed z-30 transition-all duration-300
        bottom-0 left-0 right-0 pb-[env(safe-area-inset-bottom,0px)] lg:pb-0 lg:top-[72px] lg:bottom-3 lg:left-3.5 lg:right-auto lg:w-[432px]
        flex flex-col rounded-t-2xl lg:rounded-2xl border border-slate-700/80 bg-basalt-900/95 text-slate-100 shadow-2xl backdrop-blur-xl overflow-hidden
        ${mobileHeightClass} lg:max-h-none`}
    >
      {/* Mobile 3-Stop Drag / Cycle Handle Strip */}
      <div
        onPointerDown={handleHeaderPointerDown}
        className="lg:hidden flex items-center justify-between gap-2 px-3 py-1.5 border-b border-slate-800/80 text-xs text-slate-300 select-none touch-none"
      >
        <button
          type="button"
          data-testid="mobile-sheet-toggle"
          onClick={() => {
            if (didDragSwipeRef.current) {
              didDragSwipeRef.current = false;
              return;
            }
            setSheetStop(cycleMobileSheetStop(sheetStop));
          }}
          className="inline-flex min-h-[28px] items-center gap-1.5 font-semibold text-[11px] text-amber-200 hover:text-white transition"
        >
          <span className="h-1.5 w-8 rounded-full bg-slate-500 shrink-0" aria-hidden="true" />
          {sheetStop === 'peek' ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-amber-400" />
              <span>Chart &amp; Details</span>
            </>
          ) : sheetStop === 'half' ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-amber-400" />
              <span>Full Explorer ({trailsWithDistance.length})</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-amber-400" />
              <span>Collapse to Map</span>
            </>
          )}
        </button>

        {isPeek ? (
          <span className="font-mono text-[11px] text-slate-300 shrink-0">
            {selectedTrail.properties.length_mi} mi • +{selectedTrail.properties.elevation_gain_ft}&apos;
          </span>
        ) : (
          <button
            type="button"
            data-testid="mobile-sheet-tuck-btn"
            aria-label="Minimize trail sheet to peek bar"
            onClick={(e) => {
              e.stopPropagation();
              setSheetStop('peek');
            }}
            className="inline-flex min-h-[26px] items-center gap-1 rounded-md border border-slate-700 bg-basalt-950/90 px-2 py-0.5 text-[10.5px] font-bold text-slate-300 hover:text-white transition shrink-0"
          >
            <ChevronDown className="h-3 w-3" />
            <span>Map View</span>
          </button>
        )}
      </div>

      {/* Top Navigation Tabs inside Drawer */}
      <div
        className={`${
          isPeek ? 'hidden lg:flex' : 'flex'
        } items-center justify-between border-b border-slate-800/90 px-3 py-1.5 lg:py-2 shrink-0`}
      >
        <div className="flex items-center gap-1 rounded-xl bg-basalt-950/90 p-1 border border-slate-800">
          <button
            type="button"
            data-testid="drawer-tab-overview"
            onClick={() => setActiveTab('overview')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              activeTab === 'overview'
                ? 'bg-amber-500 text-basalt-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            3D Profile &amp; Rules
          </button>
          <button
            type="button"
            data-testid="drawer-tab-trails-list"
            onClick={() => {
              setActiveTab('trails-list');
              setSheetStop('full');
              onRequireFullNetwork?.();
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              activeTab === 'trails-list'
                ? 'bg-amber-500 text-basalt-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Explore ({trailsWithDistance.length})
          </button>
          <button
            type="button"
            data-testid="drawer-tab-conditions"
            onClick={() => {
              setActiveTab('conditions');
              setSheetStop('full');
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              activeTab === 'conditions'
                ? 'bg-amber-500 text-basalt-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Reviews &amp; Hub
          </button>
        </div>

        <button
          type="button"
          data-testid="open-webcam-modal-btn"
          onClick={() => onOpenWebcamModal(selectedTrailhead.id)}
          onMouseEnter={onPrefetchWebcamModal}
          onFocus={onPrefetchWebcamModal}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
          title="Open Spokane Trailhead Aerial Recon & Webcams"
        >
          <Camera className="h-3.5 w-3.5" />
          <span>Cams</span>
        </button>
      </div>

      {/* Scrollable Body — Designed for Crisp Above-the-Fold Density at 1440x900 & 3-Stop Mobile */}
      <div
        className={`${
          isPeek
            ? 'overflow-hidden px-3 py-1.5 space-y-1.5 lg:flex-1 lg:overflow-y-auto lg:px-3.5 lg:py-3 lg:space-y-2.5'
            : isHalf
            ? 'flex-1 overflow-y-auto px-3 py-1.5 space-y-1.5 lg:px-3.5 lg:py-3 lg:space-y-2.5'
            : 'flex-1 overflow-y-auto px-3.5 py-2.5 space-y-2.5 lg:py-3'
        }`}
      >
        {/* Hero Header + Badges */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 overflow-x-auto">
            <span className="rounded-md bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 border border-slate-700 truncate max-w-[138px]">
              {selectedTrail.properties.zone}
            </span>
            <span
              data-testid="selected-trail-difficulty"
              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${diffBadgeStyle}`}
            >
              {diff}
            </span>
            <span className="rounded-md bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] font-mono text-emerald-300 shrink-0">
              {prox.distanceMi} mi ({prox.driveMins}m)
            </span>
            {onToggleHubTrails && (
              <button
                type="button"
                data-testid="drawer-open-hub-trails-btn"
                aria-pressed={Boolean(isHubTrailsOpen)}
                onClick={onToggleHubTrails}
                onMouseEnter={onPrefetchHubTrails}
                onFocus={onPrefetchHubTrails}
                title="Open floating Hub Trails selector to rapid-fire compare routes at this trailhead"
                className={`ml-auto inline-flex min-h-[24px] lg:min-h-0 items-center rounded-md border px-2 py-0.5 text-[10px] font-extrabold shrink-0 transition ${
                  isHubTrailsOpen
                    ? 'border-amber-300 bg-amber-400 text-basalt-950 shadow-sm'
                    : 'border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 hover:text-white'
                }`}
              >
                Hub Trails{typeof hubTrailCount === 'number' && hubTrailCount > 0 ? ` (${hubTrailCount})` : ''}
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <h1
              data-testid="selected-trail-title"
              className={
                isPeek || isHalf
                  ? 'text-sm font-extrabold tracking-tight text-white truncate min-w-0 flex-1 lg:text-base lg:whitespace-normal lg:leading-snug'
                  : 'text-base font-extrabold tracking-tight text-white leading-snug'
              }
            >
              {selectedTrail.properties.name}
            </h1>
            {isPeek && (
              <button
                type="button"
                data-testid="mobile-peek-fly-btn"
                onClick={onToggleFlyTrail}
                className="lg:hidden inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-basalt-950 shadow-sm shrink-0"
              >
                {isFlyingTrail ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    <span>Fly 3D</span>
                  </>
                )}
              </button>
            )}
          </div>

          <p
            className={`${
              isPeek || isHalf ? 'hidden lg:block' : ''
            } text-[11.5px] text-slate-300 leading-relaxed line-clamp-2`}
          >
            {selectedTrail.properties.description}
          </p>

          {/* Compact 4-Metric Telemetry Strip */}
          <div
            className={`${
              isPeek || isHalf ? 'hidden lg:grid' : 'grid'
            } grid-cols-4 gap-1.5 pt-0.5`}
          >
            <div className="rounded-lg border border-slate-800 bg-basalt-950/90 py-1.5 px-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Distance</div>
              <div className="text-xs font-bold font-mono text-white">
                {selectedTrail.properties.length_mi} mi
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-basalt-950/90 py-1.5 px-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Vert Change</div>
              <div className="text-xs font-bold font-mono text-emerald-400">
                +{selectedTrail.properties.elevation_gain_ft}&apos;
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-basalt-950/90 py-1.5 px-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Max Pitch</div>
              <div className="text-xs font-bold font-mono text-amber-300">
                {selectedTrail.properties.max_grade_pct}%
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-basalt-950/90 py-1.5 px-1 text-center">
              <div className="text-[9px] uppercase tracking-wider text-slate-400">
                Effort ({activeStats.effortScore})
              </div>
              <div className="text-xs font-bold font-mono text-sky-300">
                {activeStats.allowed ? activeStats.formattedTime : 'Foot Only'}
              </div>
            </div>
          </div>

          {/* Interactive Activity Pace Mode Switcher (Hike / Trail Run / MTB) */}
          <div
            className={`${
              isPeek || isHalf ? 'hidden lg:grid' : 'grid'
            } grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-basalt-950/90 p-1`}
          >
            <button
              type="button"
              data-testid="activity-mode-hike"
              onClick={() => setActivityMode('hike')}
              className={`flex items-center justify-center gap-1 rounded-lg py-1 px-1.5 text-[11px] font-semibold transition ${
                activityMode === 'hike'
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-500/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Footprints className="h-3 w-3 shrink-0" />
              <span>Hike {hikeStats.formattedTime}</span>
            </button>
            <button
              type="button"
              data-testid="activity-mode-run"
              onClick={() => setActivityMode('run')}
              className={`flex items-center justify-center gap-1 rounded-lg py-1 px-1.5 text-[11px] font-semibold transition ${
                activityMode === 'run'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Zap className="h-3 w-3 shrink-0" />
              <span>Run {runStats.formattedTime}</span>
            </button>
            <button
              type="button"
              data-testid="activity-mode-mtb"
              onClick={() => setActivityMode('mtb')}
              className={`flex items-center justify-center gap-1 rounded-lg py-1 px-1.5 text-[11px] font-semibold transition ${
                activityMode === 'mtb'
                  ? mtbStats.allowed
                    ? 'bg-sky-500/25 text-sky-200 border border-sky-500/50'
                    : 'bg-rose-500/25 text-rose-200 border border-rose-500/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bike className="h-3 w-3 shrink-0" />
              <span>{mtbStats.allowed ? `MTB ${mtbStats.formattedTime}` : 'No Bikes'}</span>
            </button>
          </div>

          {/* Primary Playful 3D Actions: Fly Trail + Orbit 3D + GPX + Directions */}
          <div className={`${isPeek ? 'hidden lg:flex' : 'flex'} items-center gap-1.5`}>
            <button
              type="button"
              data-testid="fly-trail-btn"
              onClick={onToggleFlyTrail}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition border ${
                isFlyingTrail
                  ? 'bg-emerald-400 text-basalt-950 border-emerald-300 shadow-lg shadow-emerald-500/25'
                  : 'bg-gradient-to-r from-amber-500 to-amber-400 text-basalt-950 border-amber-300 hover:brightness-105 shadow-md shadow-amber-500/15'
              }`}
            >
              {isFlyingTrail ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop Recon</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Fly Trail 3D</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="orbit-3d-btn"
              onClick={onToggleOrbit}
              className={`inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition border ${
                isOrbiting
                  ? 'bg-amber-500 text-basalt-950 border-amber-300'
                  : 'bg-basalt-800 text-amber-300 border-amber-500/40 hover:bg-amber-500/20'
              }`}
              title="Orbit 3D camera 360° around hillside"
            >
              <Orbit className={`h-3.5 w-3.5 ${isOrbiting ? 'animate-spin' : ''}`} />
              <span>Orbit</span>
            </button>

            <button
              type="button"
              data-testid="export-gpx-btn"
              onClick={() => downloadTrailGpx(selectedTrail)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-basalt-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition"
              title="Download 3D GPX Track for Garmin / Strava / Apple Watch"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span>GPX</span>
            </button>

            <a
              href={selectedTrailhead.links.google_maps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-basalt-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition"
              title="Trailhead Turn-by-Turn Directions"
            >
              <Navigation className="h-3.5 w-3.5 text-sky-400" />
              <span>Go</span>
            </a>
          </div>
        </div>

        {/* Strict Spokane Regulation Alert Banner (e.g. Little Spokane NO Dogs / NO Bikes) */}
        {selectedTrailhead.rules.warning_badge && (
          <div
            data-testid="trailhead-warning-badge"
            className={`${
              isPeek || isHalf ? 'hidden lg:flex' : 'flex'
            } items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
              selectedTrailhead.pass_type === 'discover_pass_strict'
                ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                : 'border-amber-500/50 bg-amber-500/15 text-amber-200'
            }`}
          >
            <AlertTriangle
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                selectedTrailhead.pass_type === 'discover_pass_strict'
                  ? 'text-rose-400'
                  : 'text-amber-400'
              }`}
            />
            <div>
              <span className="font-bold">{selectedTrailhead.rules.warning_badge}</span>
            </div>
          </div>
        )}

        <div className={isPeek ? 'hidden lg:block' : ''}>
          {/* TAB 1: OVERVIEW (Slope-Grade 3D Chart + Above-the-Fold Access & Weather Bento) */}
          {activeTab === 'overview' && (
          <div className="space-y-2.5">
            <ElevationProfileChart
              trail={selectedTrail}
              onFocusWaypoint={onFocusWaypoint}
            />

            {/* Compact Above-the-Fold Access, Dog/Bike & Live Weather Bento */}
            <div
              data-testid="local-rules-card"
              className="rounded-xl border border-slate-700/80 bg-basalt-950/90 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  Access &amp; Live Conditions
                </span>
                <span
                  data-testid="pass-badge-pill"
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold truncate max-w-[235px] ${
                    selectedTrailhead.pass_type === 'free'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {selectedTrailhead.pass_required}
                </span>
              </div>

              {/* 2x2 Bento: Dogs | Bikes | Live Weather | Smoke AQI */}
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <div
                  data-testid="dog-rule-badge"
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
                    selectedTrailhead.rules.dogs_allowed
                      ? 'border-slate-800 bg-basalt-900/85 text-slate-200'
                      : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                  }`}
                >
                  <Dog
                    className={`h-3.5 w-3.5 shrink-0 ${
                      selectedTrailhead.rules.dogs_allowed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[9px] uppercase text-slate-400">Dogs</div>
                    <div className="text-[11px] font-semibold truncate">
                      {selectedTrailhead.rules.dogs}
                    </div>
                  </div>
                </div>

                <div
                  data-testid="bike-rule-badge"
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
                    selectedTrailhead.rules.bikes_allowed
                      ? 'border-slate-800 bg-basalt-900/85 text-slate-200'
                      : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                  }`}
                >
                  <Bike
                    className={`h-3.5 w-3.5 shrink-0 ${
                      selectedTrailhead.rules.bikes_allowed ? 'text-amber-400' : 'text-rose-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[9px] uppercase text-slate-400">Bikes</div>
                    <div className="text-[11px] font-semibold truncate">
                      {selectedTrailhead.rules.bikes}
                    </div>
                  </div>
                </div>

                <div
                  data-testid="live-weather-aqi-card"
                  className="flex items-center gap-2 rounded-lg border border-slate-800 bg-basalt-900/85 px-2.5 py-1.5"
                >
                  <CloudSun className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[9px] uppercase text-slate-400">
                      NWS ({selectedTrail.properties.max_elev_ft}&apos;)
                    </div>
                    <div className="text-[11px] font-bold text-white truncate">
                      {telemetry.tempF}°F • {telemetry.windMph} {telemetry.windDir}
                    </div>
                  </div>
                </div>

                <div className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${telemetry.aqiColor}`}>
                  <Flame className="h-3.5 w-3.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[9px] uppercase opacity-80">Basin Air / Smoke</div>
                    <div className="text-[11px] font-bold font-mono truncate">
                      AQI {telemetry.usAqi} • {telemetry.aqiLabel}
                    </div>
                  </div>
                </div>
              </div>

              {/* Local Insider Tip & Post-Hike Hub + Progressive Disclosure <details> */}
              <div className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-100 space-y-1">
                <div className="flex items-start gap-1.5">
                  <Trees className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-amber-300">Local Insider: </strong>
                    {selectedTrail.properties.insider_tip || selectedTrailhead.post_hike_poi}
                  </span>
                </div>
                <details className="text-[11px] text-slate-300 pt-0.5">
                  <summary className="cursor-pointer font-semibold text-amber-300/90 hover:text-amber-200 select-none">
                    Parking, Shade ({selectedTrailhead.shade_pct}%) &amp; District / E-Bike Rules
                  </summary>
                  <div className="mt-1.5 space-y-1 text-slate-300 leading-relaxed">
                    <p>
                      {selectedTrailhead.pass_details} • {selectedTrailhead.post_hike_poi}
                    </p>
                    {(selectedTrailhead.school_district ||
                      selectedTrailhead.acreage_label ||
                      selectedTrailhead.land_manager ||
                      selectedTrailhead.seasonal_status_2026 ||
                      selectedTrailhead.ebike_rule) && (
                      <ul className="space-y-0.5 border-t border-amber-500/20 pt-1 text-[10.5px] text-slate-300">
                        {selectedTrailhead.school_district && (
                          <li>
                            <strong className="text-amber-200">District / Zone: </strong>
                            {selectedTrailhead.school_district}
                          </li>
                        )}
                        {selectedTrailhead.acreage_label && (
                          <li>
                            <strong className="text-amber-200">Acreage: </strong>
                            {selectedTrailhead.acreage_label}
                          </li>
                        )}
                        {selectedTrailhead.land_manager && (
                          <li>
                            <strong className="text-amber-200">Manager: </strong>
                            {selectedTrailhead.land_manager}
                          </li>
                        )}
                        {selectedTrailhead.seasonal_status_2026 && (
                          <li>
                            <strong className="text-amber-200">2026 Status: </strong>
                            {selectedTrailhead.seasonal_status_2026}
                          </li>
                        )}
                        {selectedTrailhead.ebike_rule && (
                          <li>
                            <strong className="text-amber-200">E-Bike Rule: </strong>
                            {selectedTrailhead.ebike_rule}
                          </li>
                        )}
                      </ul>
                    )}
                    {onOpenCorridorGuide && (
                      <button
                        type="button"
                        data-testid="drawer-open-corridor-guide-btn"
                        onClick={onOpenCorridorGuide}
                        onMouseEnter={onPrefetchCorridorGuide}
                        onFocus={onPrefetchCorridorGuide}
                        className="mt-1 inline-flex min-h-[28px] items-center gap-1 rounded-md border border-amber-400/50 bg-amber-400/15 px-2.5 py-1 text-[10.5px] font-bold text-amber-200 hover:bg-amber-400/25 transition"
                      >
                        Open WA/ID Cross-Corridor Guide &amp; 2026 Calendar →
                      </button>
                    )}
                  </div>
                </details>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EXPLORE CLOSEST TRAILS + 1-CLICK VIBE & COMPANION FILTERS */}
        {activeTab === 'trails-list' && (
          <div data-testid="closest-trails-list" className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs">
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-semibold text-amber-300">
                  Sorted Closest To Home Base Pin:
                </div>
                <div className="font-bold text-white truncate">{origin.label}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onOpenCommandCenter && (
                  <button
                    type="button"
                    data-testid="drawer-open-command-center-btn"
                    onClick={onOpenCommandCenter}
                    onMouseEnter={onPrefetchCommandCenter}
                    onFocus={onPrefetchCommandCenter}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/30 transition"
                    title="Open South Hill Radial Command Center Table"
                  >
                    <Radar className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Command Center</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenAddressModal}
                  onMouseEnter={onPrefetchAddressModal}
                  onFocus={onPrefetchAddressModal}
                  className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-basalt-950 hover:bg-amber-400 transition shrink-0"
                >
                  Change Pin
                </button>
              </div>
            </div>

            {networkStatus === 'loading' && (
              <div
                role="status"
                aria-live="polite"
                data-testid="drawer-network-loading"
                className="flex items-center gap-2 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-medium text-sky-200"
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full border-2 border-sky-400 border-t-transparent motion-safe:animate-spin"
                  aria-hidden="true"
                />
                <span>Loading full regional trail network…</span>
              </div>
            )}

            {networkStatus === 'error' && (
              <div
                role="status"
                aria-live="polite"
                data-testid="drawer-network-error"
                className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-200"
              >
                <span>Regional trail network failed to load.</span>
                {onRequireFullNetwork && (
                  <button
                    type="button"
                    data-testid="drawer-network-retry-btn"
                    onClick={onRequireFullNetwork}
                    className="rounded-md bg-rose-500/25 px-2 py-0.5 text-[10.5px] font-bold text-rose-100 hover:bg-rose-500/40 transition"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {/* AllTrails-Style Interactive Vibe & Companion Filter Chips with Live Counts */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {(
                [
                  { id: 'all', label: `All (${vibeCounts.all})` },
                  { id: 'featured', label: `⭐ Featured (${vibeCounts.featured})` },
                  { id: 'south_hill', label: `⛰️ South Hill / I-90 (${vibeCounts.south_hill})` },
                  { id: 'valley', label: `🏞️ Valley / Saltese (${vibeCounts.valley})` },
                  { id: 'freeman', label: `🧭 Palouse / FSD (${vibeCounts.freeman})` },
                  { id: 'idaho', label: `🌲 West CdA / ID (${vibeCounts.idaho})` },
                  { id: 'west', label: `🦅 West / Scablands (${vibeCounts.west})` },
                  { id: 'dogs', label: `🐕 Dog OK (${vibeCounts.dogs})` },
                  { id: 'mtb', label: `🚵 MTB (${vibeCounts.mtb})` },
                  { id: 'free', label: `🎟️ $0 Free (${vibeCounts.free})` },
                  { id: 'shaded', label: `🌲 Shaded (${vibeCounts.shaded})` },
                ] as { id: VibeFilter; label: string }[]
              ).map((chip) => {
                const active = vibeFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    data-testid={`vibe-chip-${chip.id}`}
                    onClick={() => setVibeFilter(chip.id)}
                    className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-emerald-400 text-basalt-950 border-emerald-300 font-bold'
                        : 'bg-basalt-950/80 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Fast Sort Strip */}
            <div
              className="grid grid-cols-4 gap-1 rounded-xl border border-slate-800/90 bg-basalt-950/80 p-1 text-[10.5px]"
              role="group"
              aria-label="Fast sort nearby trails"
            >
              {(
                [
                  ['drive', 'Closest'],
                  ['short', 'Quickest'],
                  ['climb', 'Most Climb'],
                  ['flat', 'Flattest'],
                ] as Array<[DrawerSortMode, string]>
              ).map(([mode, label]) => {
                const active = drawerSort === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    data-testid={`drawer-sort-${mode}`}
                    aria-pressed={active}
                    onClick={() => setDrawerSort(mode)}
                    className={`rounded-lg py-1 font-bold transition ${
                      active
                        ? 'bg-amber-400 text-basalt-950'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              {filteredClosestTrails.slice(0, 35).map(({ trail, distanceMi, driveMins, compassDir, compassArrow }, idx) => {
                const isSelected = trail.properties.id === selectedTrail.properties.id;
                const th = trailheadById.get(trail.properties.trailhead_id);
                const est = estimateActivityStats(
                  trail,
                  activityMode,
                  th ? th.rules.bikes_allowed : true
                );
                const zoneLabel = trail.properties.zone.replace(/#(\d+)/g, '$1');
                return (
                  <button
                    key={trail.properties.id}
                    type="button"
                    data-testid={`trail-list-item-${trail.properties.id}`}
                    onClick={() => {
                      onSelectTrail(trail.properties.id);
                      setActiveTab('overview');
                      setSheetStop('peek');
                    }}
                    className={`${idx >= 8 ? 'deferred-trail-card ' : ''}w-full rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/15 text-white'
                        : 'border-slate-800 bg-basalt-950/75 text-slate-200 hover:border-slate-700 hover:bg-basalt-800/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {trail.properties.hero && (
                          <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        )}
                        <span className="text-xs font-bold truncate">{trail.properties.name}</span>
                      </div>
                      <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-emerald-300 shrink-0">
                        {compassArrow ? `${compassArrow} ` : ''}
                        {distanceMi} mi {compassDir && compassDir !== 'HERE' ? `${compassDir} ` : ''}•{' '}
                        {driveMins}m
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                      <span className="truncate">{zoneLabel}</span>
                      <span className="font-mono shrink-0">
                        {trail.properties.length_mi} mi • +{trail.properties.elevation_gain_ft}&apos; •{' '}
                        {est.allowed ? est.formattedTime : `${driveMins}m drive`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: REVIEWS, OUTBOUND DEEP LINKS, TRAILFORKS & COMMUNITY NOTES */}
        {activeTab === 'conditions' && (
          <div data-testid="reviews-conditions-hub" className="space-y-3">
            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Outbound Trail Reports &amp; Parking Verification
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={selectedTrailhead.links.wta}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-basalt-900 px-3 py-2 text-xs font-semibold text-emerald-300 hover:border-emerald-500/50 transition"
                >
                  <span>WTA Trip Reports</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={selectedTrailhead.links.trailforks}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-basalt-900 px-3 py-2 text-xs font-semibold text-amber-300 hover:border-amber-500/50 transition"
                >
                  <span>Trailforks Status</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={selectedTrailhead.links.alltrails}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-basalt-900 px-3 py-2 text-xs font-semibold text-sky-300 hover:border-sky-500/50 transition"
                >
                  <span>AllTrails Reviews</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={selectedTrailhead.links.street_view}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-basalt-900 px-3 py-2 text-xs font-semibold text-purple-300 hover:border-purple-500/50 transition"
                >
                  <span>Street View Lot</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              {selectedTrailhead.links.friends_of_bluff && (
                <a
                  href={selectedTrailhead.links.friends_of_bluff}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition"
                >
                  <span>Friends of the Bluff — Official South Hill Trail Steward</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {/* Progressive Disclosure <details> for Trailforks Live Widget */}
            <details className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3">
              <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-amber-300 select-none">
                Live Trailforks Spokane Regional Status Widget
              </summary>
              <div className="pt-2.5">
                <iframe
                  title="Trailforks Spokane Region Status"
                  src="https://www.trailforks.com/widgets/region_status/?rid=21899&w=360px&h=180px"
                  className="w-full h-44 rounded-lg border border-slate-800 bg-basalt-900"
                  loading="lazy"
                />
              </div>
            </details>

            {googleMapsApiKey && selectedTrailhead.google_place_id && (
              <div
                data-testid="google-places-reviews-slot"
                className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3 space-y-2"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Google Places Live Trailhead Reviews
                </div>
                {React.createElement('gmp-place-details', {
                  'place-id': selectedTrailhead.google_place_id,
                })}
              </div>
            )}

            <div
              data-testid="verified-stewardship-intel"
              className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  Trailhead &amp; Stewardship Reference
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {selectedTrailhead.land_manager || selectedTrailhead.zone}
                </span>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">{selectedTrailhead.summary}</p>

              <dl className="grid grid-cols-1 gap-1.5 rounded-lg border border-slate-800/90 bg-basalt-900/70 p-2.5 text-[11px]">
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-slate-400 shrink-0">Tread &amp; Canopy</dt>
                  <dd className="text-right font-medium text-slate-200">
                    {selectedTrail.properties.surface} ({selectedTrailhead.shade_pct}% shade)
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <dt className="text-slate-400 shrink-0">Parking &amp; Pass</dt>
                  <dd className="text-right font-medium text-emerald-300">
                    {selectedTrailhead.pass_required}
                  </dd>
                </div>
                {selectedTrailhead.seasonal_status_2026 && (
                  <div className="flex items-baseline justify-between gap-2 border-t border-slate-800/80 pt-1.5">
                    <dt className="text-slate-400 shrink-0">2026 Seasonal Rule</dt>
                    <dd className="text-right font-medium text-amber-200">
                      {selectedTrailhead.seasonal_status_2026}
                    </dd>
                  </div>
                )}
                {selectedTrailhead.ebike_rule && (
                  <div className="flex items-baseline justify-between gap-2 border-t border-slate-800/80 pt-1.5">
                    <dt className="text-slate-400 shrink-0">E-Bike Policy</dt>
                    <dd className="text-right font-medium text-slate-200">
                      {selectedTrailhead.ebike_rule}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-2 border-t border-slate-800/80 pt-1.5">
                  <dt className="text-slate-400 shrink-0">Post-Hike Nearby</dt>
                  <dd className="text-right font-medium text-slate-300">
                    {selectedTrailhead.post_hike_poi}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {selectedTrailhead.webcams.length > 0 && (
                  <button
                    type="button"
                    data-testid="conditions-open-trailhead-cam-btn"
                    onClick={() => onOpenWebcamModal(selectedTrailhead.id)}
                    onMouseEnter={onPrefetchWebcamModal}
                    onFocus={onPrefetchWebcamModal}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25 transition"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Trailhead Cam ({selectedTrailhead.webcams.length})
                    </span>
                  </button>
                )}
                <a
                  href="https://www.wta.org/go-outside/trip-reports/tripreport_form"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-basalt-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-emerald-400 hover:text-white transition"
                >
                  <span>Log WTA Trip Report</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={selectedTrailhead.links.trailforks}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-basalt-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-amber-400 hover:text-white transition"
                >
                  <span>Report on Trailforks</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </aside>
  );
});

TrailDrawer.displayName = 'TrailDrawer';
