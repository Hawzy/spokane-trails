import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  Camera,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Compass,
  Dog,
  Download,
  ExternalLink,
  Footprints,
  MapPin,
  MessageSquarePlus,
  Mountain,
  Navigation,
  Orbit,
  ShieldCheck,
  Trees,
  Wind,
} from 'lucide-react';
import type {
  ElevationProfilePoint,
  LiveTelemetry,
  OriginLocation,
  TrailFeature,
  TrailheadMetadata,
} from '../types/trails';
import {
  computeProximityStats,
  downloadTrailGpx,
  getTrailStartLngLat,
} from '../utils/geo';
import { fetchSpokaneTelemetry } from '../utils/telemetry';
import { ElevationProfileChart } from './ElevationProfileChart';

interface TrailWithDistance {
  trail: TrailFeature;
  distanceMi: number;
  driveMins: number;
  bikeMins: number;
  walkMins: number;
}

interface TrailDrawerProps {
  trailsWithDistance: TrailWithDistance[];
  selectedTrail: TrailFeature | null;
  selectedTrailhead: TrailheadMetadata | null;
  onSelectTrail: (trailId: string) => void;
  origin: OriginLocation;
  radiusMiles: number | null;
  onOpenAddressModal: () => void;
  onOpenWebcamModal: (trailheadId?: string) => void;
  onHoverProfilePoint: (pt: ElevationProfilePoint | null) => void;
  isOrbiting: boolean;
  onToggleOrbit: () => void;
}

const INITIAL_COMMUNITY_NOTES: Record<string, { author: string; time: string; tag: string; text: string }[]> = {
  'rocket-gulch': [
    {
      author: 'SouthHillSingletrack',
      time: '2h ago',
      tag: 'Primo Dirt',
      text: 'Hero dirt dropping from Rocket Market down past Manito Country Club fence line. Zero mud on the lower Hangman Creek bench!',
    },
    {
      author: 'BluffRunner509',
      time: 'Yesterday',
      tag: 'Trail Clear',
      text: 'Parked free on 43rd by Rocket Market. Steep switchbacks in the gulch are dry and fast; grabbed coffee and a sandwich right after.',
    },
  ],
  'little-spokane-knothead-loop': [
    {
      author: 'InlandNW_Naturalist',
      time: '4h ago',
      tag: 'Rules Reminder',
      text: 'Rangers checking Discover Passes at Painted Rocks & Knothead lot today. Reminder: strict wildlife area—no dogs or bikes allowed.',
    },
  ],
  'iller-creek-rocks-of-sharon': [
    {
      author: 'PalouseClimber',
      time: 'Yesterday',
      tag: 'Dry Granite',
      text: 'Iller Creek draw is cool and shaded; Big Rock / Rocks of Sharon overlook has crystal clear views across the Palouse.',
    },
  ],
};

export const TrailDrawer: React.FC<TrailDrawerProps> = ({
  trailsWithDistance,
  selectedTrail,
  selectedTrailhead,
  onSelectTrail,
  origin,
  radiusMiles,
  onOpenAddressModal,
  onOpenWebcamModal,
  onHoverProfilePoint,
  isOrbiting,
  onToggleOrbit,
}) => {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'trails-list' | 'conditions'>('overview');
  const [showTrailforksEmbed, setShowTrailforksEmbed] = useState(false);
  const [telemetry, setTelemetry] = useState<LiveTelemetry>({
    loading: true,
    tempF: 54,
    windMph: '7 mph',
    windDir: 'SW',
    shortForecast: 'Partly Sunny',
    usAqi: 24,
    pm25: 5.4,
    aqiLabel: 'Good (Clear Basin Air)',
    aqiColor: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
    updatedAt: 'Live',
  });
  const [customNotes, setCustomNotes] = useState<
    Record<string, { author: string; time: string; tag: string; text: string }[]>
  >(INITIAL_COMMUNITY_NOTES);
  const [noteInput, setNoteInput] = useState('');

  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  // Fetch live NWS weather + Open-Meteo AQI when selected trail changes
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

  if (!selectedTrail || !selectedTrailhead) return null;

  const prox = computeProximityStats(origin, getTrailStartLngLat(selectedTrail));
  const diff = selectedTrail.properties.difficulty;
  const diffBadgeStyle =
    diff === 'Easy'
      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      : diff === 'Moderate'
      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
      : 'bg-amber-500/20 text-amber-300 border-amber-500/40';

  const trailNotes =
    customNotes[selectedTrail.properties.id] || [
      {
        author: 'SpokaneTrailSteward',
        time: 'Today',
        tag: 'Verified',
        text: `${selectedTrail.properties.name} is open and clear. Surface: ${selectedTrail.properties.surface}.`,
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
        bottom-0 left-0 right-0 lg:top-20 lg:bottom-4 lg:left-4 lg:right-auto lg:w-[430px]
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
              <ChevronUp className="h-3.5 w-3.5" /> Expand Trail Details &amp; Chart
            </>
          )}
        </span>
      </button>

      {/* Top Mode Tabs inside Drawer */}
      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5 shrink-0">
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
            onClick={() => setActiveTab('trails-list')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              activeTab === 'trails-list'
                ? 'bg-amber-500 text-basalt-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Closest ({trailsWithDistance.length})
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
            Reviews &amp; Cams
          </button>
        </div>

        <button
          type="button"
          data-testid="open-webcam-modal-btn"
          onClick={() => onOpenWebcamModal(selectedTrailhead.id)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition"
          title="View Spokane Trailhead Webcams"
        >
          <Camera className="h-3.5 w-3.5" />
          <span>Cams</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Selected Trail Hero Title & Quick Stats */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-amber-300 border border-slate-700">
              {selectedTrail.properties.zone}
            </span>
            <span
              data-testid="selected-trail-difficulty"
              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${diffBadgeStyle}`}
            >
              {diff}
            </span>
            <span className="rounded-md bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-mono text-emerald-300">
              {prox.distanceMi} mi from pin ({prox.driveMins}m drive)
            </span>
          </div>

          <h1
            data-testid="selected-trail-title"
            className="text-lg font-extrabold tracking-tight text-white leading-snug"
          >
            {selectedTrail.properties.name}
          </h1>

          <p className="text-xs text-slate-300 leading-relaxed">
            {selectedTrail.properties.description}
          </p>

          {/* 4-Column Metric Strip */}
          <div className="grid grid-cols-4 gap-2 pt-1">
            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-2 text-center">
              <div className="text-[10px] uppercase text-slate-400">Length</div>
              <div className="text-sm font-bold font-mono text-white">
                {selectedTrail.properties.length_mi} mi
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-2 text-center">
              <div className="text-[10px] uppercase text-slate-400">Elev Gain</div>
              <div className="text-sm font-bold font-mono text-emerald-400">
                +{selectedTrail.properties.elevation_gain_ft} ft
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-2 text-center">
              <div className="text-[10px] uppercase text-slate-400">Max Grade</div>
              <div className="text-sm font-bold font-mono text-amber-400">
                {selectedTrail.properties.max_grade_pct}%
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-2 text-center">
              <div className="text-[10px] uppercase text-slate-400">Shade</div>
              <div className="text-sm font-bold font-mono text-sky-300">
                {selectedTrailhead.shade_pct}%
              </div>
            </div>
          </div>

          {/* Action Bar: Orbit 3D Hillside + GPX Export + Directions */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              data-testid="orbit-3d-btn"
              onClick={onToggleOrbit}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition border ${
                isOrbiting
                  ? 'bg-amber-500 text-basalt-950 border-amber-300 shadow-lg shadow-amber-500/20'
                  : 'bg-basalt-800 text-amber-300 border-amber-500/40 hover:bg-amber-500/20'
              }`}
            >
              <Orbit className={`h-4 w-4 ${isOrbiting ? 'animate-spin' : ''}`} />
              <span>{isOrbiting ? 'Stop 3D Orbit' : 'Orbit 3D Hillside'}</span>
            </button>

            <button
              type="button"
              data-testid="export-gpx-btn"
              onClick={() => downloadTrailGpx(selectedTrail)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-basalt-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span>GPX</span>
            </button>

            <a
              href={selectedTrailhead.links.google_maps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-basalt-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition"
              title="Open Trailhead Directions in Google Maps"
            >
              <Navigation className="h-3.5 w-3.5 text-sky-400" />
              <span>Go</span>
            </a>
          </div>
        </div>

        {/* Strict Rule / Pass Warning Banner when present (e.g., Little Spokane River NO Dogs / NO Bikes) */}
        {selectedTrailhead.rules.warning_badge && (
          <div
            data-testid="trailhead-warning-badge"
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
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
              <div className="font-bold uppercase tracking-wide text-[11px]">
                Verified Spokane Regulation Alert
              </div>
              <div className="font-semibold mt-0.5">{selectedTrailhead.rules.warning_badge}</div>
            </div>
          </div>
        )}

        {/* TAB 1: OVERVIEW (Elevation Chart + Local Pass/Dog/Bike Badges + Weather/AQI) */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Interactive 3D Elevation & Grade Chart */}
            <ElevationProfileChart
              trail={selectedTrail}
              onHoverPoint={onHoverProfilePoint}
            />

            {/* Local Spokane Pass, Dog, Bike & Post-Hike Intelligence */}
            <div
              data-testid="local-rules-card"
              className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Spokane Pass &amp; Access Rules
                </span>
                <span
                  data-testid="pass-badge-pill"
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    selectedTrailhead.pass_type === 'free'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {selectedTrailhead.pass_required}
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedTrailhead.pass_details}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div
                  data-testid="dog-rule-badge"
                  className={`flex items-center gap-2 rounded-lg border p-2 ${
                    selectedTrailhead.rules.dogs_allowed
                      ? 'border-slate-800 bg-basalt-900/80 text-slate-200'
                      : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                  }`}
                >
                  <Dog
                    className={`h-4 w-4 shrink-0 ${
                      selectedTrailhead.rules.dogs_allowed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase text-slate-400">Dogs</div>
                    <div className="font-semibold truncate">{selectedTrailhead.rules.dogs}</div>
                  </div>
                </div>

                <div
                  data-testid="bike-rule-badge"
                  className={`flex items-center gap-2 rounded-lg border p-2 ${
                    selectedTrailhead.rules.bikes_allowed
                      ? 'border-slate-800 bg-basalt-900/80 text-slate-200'
                      : 'border-rose-500/40 bg-rose-950/40 text-rose-200'
                  }`}
                >
                  <Bike
                    className={`h-4 w-4 shrink-0 ${
                      selectedTrailhead.rules.bikes_allowed ? 'text-amber-400' : 'text-rose-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase text-slate-400">Mountain Bikes</div>
                    <div className="font-semibold truncate">{selectedTrailhead.rules.bikes}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-2.5 text-xs text-amber-100 flex items-start gap-2">
                <Trees className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-amber-300">Local Hub &amp; Post-Hike POI: </span>
                  {selectedTrailhead.post_hike_poi}
                </div>
              </div>
            </div>

            {/* Live Spokane Weather & Open-Meteo Smoke / AQI Telemetry */}
            <div
              data-testid="live-weather-aqi-card"
              className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <CloudSun className="h-4 w-4 text-sky-400" />
                  Live Trailhead Weather &amp; Smoke AQI
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  NWS Spokane + Open-Meteo
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-basalt-900 p-2 border border-slate-800/80">
                  <div className="text-[10px] text-slate-400">Temp ({selectedTrail.properties.max_elev_ft}&apos;)</div>
                  <div className="text-sm font-bold text-white">{telemetry.tempF}°F</div>
                  <div className="text-[10px] text-sky-300 truncate">{telemetry.shortForecast}</div>
                </div>
                <div className="rounded-lg bg-basalt-900 p-2 border border-slate-800/80">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Wind className="h-3 w-3 text-slate-400" /> Wind
                  </div>
                  <div className="text-sm font-bold text-white">{telemetry.windMph}</div>
                  <div className="text-[10px] text-slate-400">Dir: {telemetry.windDir}</div>
                </div>
                <div className={`rounded-lg p-2 border ${telemetry.aqiColor}`}>
                  <div className="text-[10px] opacity-80">US AQI / PM2.5</div>
                  <div className="text-sm font-bold font-mono">
                    AQI {telemetry.usAqi}
                  </div>
                  <div className="text-[10px] truncate">{telemetry.pm25} µg/m³</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CLOSEST TRAILS TO ORIGIN PIN */}
        {activeTab === 'trails-list' && (
          <div data-testid="closest-trails-list" className="space-y-2.5">
            <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs">
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-semibold text-amber-300">
                  Sorted Closest To Home Base Pin:
                </div>
                <div className="font-bold text-white truncate">{origin.label}</div>
              </div>
              <button
                type="button"
                onClick={onOpenAddressModal}
                className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-basalt-950 hover:bg-amber-400 transition shrink-0"
              >
                Change Pin
              </button>
            </div>

            <div className="space-y-1.5">
              {trailsWithDistance.slice(0, 35).map(({ trail, distanceMi, driveMins, bikeMins }) => {
                const isSelected = trail.properties.id === selectedTrail.properties.id;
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
                        : 'border-slate-800 bg-basalt-950/70 text-slate-200 hover:border-slate-700 hover:bg-basalt-800/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate">{trail.properties.name}</span>
                      <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-emerald-300 shrink-0">
                        {distanceMi} mi
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                      <span className="truncate">{trail.properties.zone}</span>
                      <span className="font-mono shrink-0">
                        {trail.properties.length_mi} mi • +{trail.properties.elevation_gain_ft}&apos; •{' '}
                        {driveMins}m drive / {bikeMins}m bike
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
          <div data-testid="reviews-conditions-hub" className="space-y-4">
            {/* 1-Click Outbound Trip Reports & Street View Parking Check */}
            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3.5 space-y-2.5">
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
                  <span>Street View Parking</span>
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

            {/* Collapsible Trailforks Regional Status Widget */}
            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Trailforks Regional Condition Feed
                </span>
                <button
                  type="button"
                  onClick={() => setShowTrailforksEmbed((v) => !v)}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                >
                  {showTrailforksEmbed ? 'Hide Widget' : 'Load Live Widget'}
                </button>
              </div>
              {showTrailforksEmbed ? (
                <iframe
                  title="Trailforks Spokane Region Status"
                  src="https://www.trailforks.com/widgets/region_status/?rid=21899&w=360px&h=180px"
                  className="w-full h-44 rounded-lg border border-slate-800 bg-basalt-900"
                  loading="lazy"
                />
              ) : (
                <p className="text-xs text-slate-400">
                  Click &ldquo;Load Live Widget&rdquo; to embed the live Trailforks regional status
                  feed for {selectedTrailhead.zone}.
                </p>
              )}
            </div>

            {/* Optional Google Places UI Kit Widget (Unlocked when VITE_GOOGLE_MAPS_API_KEY is set) */}
            {googleMapsApiKey && selectedTrailhead.google_place_id && (
              <div
                data-testid="google-places-reviews-slot"
                className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3.5 space-y-2"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Google Places Live Trailhead Reviews
                </div>
                {React.createElement('gmp-place-details', {
                  'place-id': selectedTrailhead.google_place_id,
                })}
              </div>
            )}

            {/* Community Condition Notes & Field Reports */}
            <div className="rounded-xl border border-slate-800 bg-basalt-950/80 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <MessageSquarePlus className="h-4 w-4 text-emerald-400" />
                  Spokane Community Trail Notes
                </span>
                <span className="text-[10px] font-mono text-slate-400">Giscus / Local Feed</span>
              </div>

              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Post a trail surface, mud, or parking update..."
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
