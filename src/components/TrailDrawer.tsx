import React, { useEffect, useMemo, useState } from 'react';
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
  MessageSquarePlus,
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
  hoverProfilePoint: ElevationProfilePoint | null;
  onHoverProfilePoint: (pt: ElevationProfilePoint | null) => void;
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
}

const INITIAL_COMMUNITY_NOTES: Record<
  string,
  { author: string; time: string; tag: string; text: string }[]
> = {
  'rocket-gulch': [
    {
      author: 'SouthHillSingletrack',
      time: '2h ago',
      tag: 'Primo Dirt',
      text: 'The 85 WTA timber box-steps below Rocket Market are clean and solid; fast tacky dirt down past Manito Country Club to Hangman Creek!',
    },
    {
      author: 'BluffRunner509',
      time: 'Yesterday',
      tag: 'Zero Mud',
      text: 'Parked free on 43rd by Rocket Market. Ran down Rocket Gulch to Polly Judd and grabbed an espresso + sandwich right after.',
    },
  ],
  'little-spokane-knothead-loop': [
    {
      author: 'InlandNW_Naturalist',
      time: '4h ago',
      tag: 'Sanctuary',
      text: 'Spotted two bald eagles over the river oxbow from Knothead Rim. Reminder: Discover Pass checked at lot; no dogs or bikes allowed.',
    },
  ],
  'iller-creek-rocks-of-sharon': [
    {
      author: 'PalouseClimber',
      time: 'Yesterday',
      tag: 'Dry Granite',
      text: 'Iller Creek cedar draw is cool and shaded; Big Rock monolith at Rocks of Sharon has 50-mile visibility across the Palouse.',
    },
  ],
};

export const TrailDrawer: React.FC<TrailDrawerProps> = ({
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
  hoverProfilePoint,
  onHoverProfilePoint,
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
}) => {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'trails-list' | 'conditions'>('overview');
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
  const [customNotes, setCustomNotes] = useState<
    Record<string, { author: string; time: string; tag: string; text: string }[]>
  >(INITIAL_COMMUNITY_NOTES);
  const [noteInput, setNoteInput] = useState('');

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

  const trailNotes =
    customNotes[selectedTrail.properties.id] || [
      {
        author: 'SpokaneTrailSteward',
        time: 'Today',
        tag: 'Verified',
        text: `${selectedTrail.properties.name} is open and running clear. Surface: ${selectedTrail.properties.surface}.`,
      },
    ];

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    const id = selectedTrail.properties.id;
    setCustomNotes((prev) => ({
      ...prev,
      [id]: [
        {
          author: 'Local Explorer',
          time: 'Just now',
          tag: 'Field Report',
          text: trimmed,
        },
        ...(prev[id] || trailNotes),
      ],
    }));
    setNoteInput('');
  };

  return (
    <aside
      data-testid="trail-intelligence-drawer"
      aria-label="Selected Trail Intelligence & Proximity Explorer"
      className={`fixed z-30 transition-all duration-300
        bottom-0 left-0 right-0 lg:top-[72px] lg:bottom-3 lg:left-3.5 lg:right-auto lg:w-[432px]
        flex flex-col rounded-t-2xl lg:rounded-2xl border border-slate-700/80 bg-basalt-900/95 text-slate-100 shadow-2xl backdrop-blur-xl
        ${mobileExpanded ? 'max-h-[82vh]' : 'max-h-[48vh]'} lg:max-h-none`}
    >
      {/* Mobile Bottom-Sheet Drag / Expand Handle */}
      <button
        type="button"
        data-testid="mobile-sheet-toggle"
        onClick={() => setMobileExpanded((v) => !v)}
        className="lg:hidden flex flex-col items-center justify-center py-2 border-b border-slate-800/80 text-xs text-slate-400"
      >
        <span className="h-1.5 w-12 rounded-full bg-slate-600 mb-1" />
        <span className="inline-flex items-center gap-1 font-medium text-[11px]">
          {mobileExpanded ? (
            <>
              <ChevronDown className="h-3.5 w-3.5" /> Minimize Trail Sheet
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5" /> Expand Trail Details &amp; 3D Chart
            </>
          )}
        </span>
      </button>

      {/* Top Navigation Tabs inside Drawer */}
      <div className="flex items-center justify-between border-b border-slate-800/90 px-3 py-2 shrink-0">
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
            onClick={() => setActiveTab('conditions')}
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

      {/* Scrollable Body — Designed for Crisp Above-the-Fold Density at 1440x900 */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5">
        {/* Hero Header + Badges */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-[10px] font-semibold text-amber-300 border border-slate-700">
              {selectedTrail.properties.zone}
            </span>
            <span
              data-testid="selected-trail-difficulty"
              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${diffBadgeStyle}`}
            >
              {diff}
            </span>
            <span className="rounded-md bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
              {prox.distanceMi} mi away ({prox.driveMins}m drive)
            </span>
          </div>

          <h1
            data-testid="selected-trail-title"
            className="text-base font-extrabold tracking-tight text-white leading-snug"
          >
            {selectedTrail.properties.name}
          </h1>

          <p className="text-[11.5px] text-slate-300 leading-relaxed line-clamp-2">
            {selectedTrail.properties.description}
          </p>

          {/* Compact 4-Metric Telemetry Strip */}
          <div className="grid grid-cols-4 gap-1.5 pt-0.5">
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
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-basalt-950/90 p-1">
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
          <div className="flex items-center gap-1.5">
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
            className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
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

        {/* TAB 1: OVERVIEW (Slope-Grade 3D Chart + Above-the-Fold Access & Weather Bento) */}
        {activeTab === 'overview' && (
          <div className="space-y-2.5">
            <ElevationProfileChart
              trail={selectedTrail}
              onHoverPoint={onHoverProfilePoint}
              onFocusWaypoint={onFocusWaypoint}
              externalActiveIndex={hoverProfilePoint ? hoverProfilePoint.index : null}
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
              {filteredClosestTrails.slice(0, 35).map(({ trail, distanceMi, driveMins, compassDir, compassArrow }) => {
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
                    }}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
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

            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <MessageSquarePlus className="h-4 w-4 text-emerald-400" />
                  Spokane Community Trail Notes
                </span>
                <span className="text-[10px] font-mono text-slate-400">Field Feed</span>
              </div>

              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Share surface, snow/mud, or parking intel..."
                  aria-label="Post a community trail condition note"
                  className="flex-1 rounded-lg border border-slate-700 bg-basalt-900 px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-basalt-950 hover:bg-emerald-400 transition shrink-0"
                >
                  Post
                </button>
              </form>

              <div className="space-y-2">
                {trailNotes.map((note, idx) => (
                  <div
                    key={`${note.author}-${idx}`}
                    className="rounded-lg border border-slate-800/90 bg-basalt-900/70 p-2.5 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-amber-300">@{note.author}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300 font-medium">
                          {note.tag}
                        </span>
                        <span className="text-slate-400">{note.time}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-200">{note.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
