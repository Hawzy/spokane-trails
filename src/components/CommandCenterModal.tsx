import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Compass,
  MapPin,
  Radar,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  OriginLocation,
  TrailFeature,
  TrailheadMetadata,
} from '../types/trails';
import {
  ADDRESS_PRESETS,
  classifySouthHillArea,
  estimateActivityStats,
  SOUTH_HILL_AREAS,
  type CompassDirection,
  type SouthHillAreaId,
} from '../utils/geo';
import type { NetworkLoadStatus } from '../utils/trailHydration';

export interface CommandCenterTrailItem {
  trail: TrailFeature;
  distanceMi: number;
  driveMins: number;
  bikeMins: number;
  walkMins: number;
  bearingDeg: number;
  compassDir: CompassDirection;
  compassArrow: string;
}

interface CommandCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailsWithDistance: CommandCenterTrailItem[];
  trailheads: TrailheadMetadata[];
  origin: OriginLocation;
  onSelectOrigin: (origin: OriginLocation) => void;
  onOpenAddressModal: () => void;
  onSelectTrailAndFly: (trailId: string) => void;
  networkStatus?: NetworkLoadStatus;
  onRequireFullNetwork?: () => void;
  onPrefetchAddressModal?: () => void;
}

type DriveRingFilter = 'all' | '10' | '20' | '35' | 'long';
type ScopeMode = 'hero' | 'all';
type DispatchPreset =
  | 'all'
  | 'after-work'
  | 'dog-free'
  | 'paved'
  | 'climb'
  | 'shade'
  | 'mtb';
type SortColumn = 'name' | 'drive' | 'length' | 'gain' | 'hikeMins';
type SortDirection = 'ascending' | 'descending';

const COLUMN_LABELS: Record<SortColumn, string> = {
  name: 'Trail & Sector',
  drive: 'From Hub',
  length: 'Distance',
  gain: 'Vert Gain',
  hikeMins: 'Est. Hike',
};

const trailNameCollator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base',
});

export const CommandCenterModal: React.FC<CommandCenterModalProps> = ({
  isOpen,
  onClose,
  trailsWithDistance,
  trailheads,
  origin,
  onSelectOrigin,
  onOpenAddressModal,
  onSelectTrailAndFly,
  networkStatus,
  onRequireFullNetwork,
  onPrefetchAddressModal,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [driveRing, setDriveRing] = useState<DriveRingFilter>('all');
  const [scope, setScope] = useState<ScopeMode>('hero');
  const [selectedArea, setSelectedArea] = useState<SouthHillAreaId | 'all'>('all');
  const [dispatchPreset, setDispatchPreset] = useState<DispatchPreset>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortColumn>('drive');
  const [sortDir, setSortDir] = useState<SortDirection>('ascending');
  const [sortAnnouncement, setSortAnnouncement] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (e.target === dialog) {
      onClose();
      return;
    }
    const rect = dialog.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (clickedOutside) {
      onClose();
    }
  };

  const trailheadById = useMemo(() => {
    const map = new Map<string, TrailheadMetadata>();
    for (const th of trailheads) {
      map.set(th.id, th);
    }
    return map;
  }, [trailheads]);

  const areaById = useMemo(() => {
    const map = new Map<SouthHillAreaId, (typeof SOUTH_HILL_AREAS)[number]>();
    for (const area of SOUTH_HILL_AREAS) {
      map.set(area.id, area);
    }
    return map;
  }, []);

  const heroCount = useMemo(
    () => trailsWithDistance.filter((item) => item.trail.properties.hero).length,
    [trailsWithDistance]
  );

  // Enrich each trail item with resolved trailhead metadata, area classification, hike time, and search haystack
  const enrichedItems = useMemo(() => {
    return trailsWithDistance.map((item) => {
      const th = trailheadById.get(item.trail.properties.trailhead_id);
      const areaId = classifySouthHillArea(item.trail.properties.trailhead_id);
      const areaMeta = areaById.get(areaId);
      const bikesAllowed = th ? th.rules.bikes_allowed : true;
      const hikeStats = estimateActivityStats(item.trail, 'hike', bikesAllowed);
      const searchHaystack = [
        item.trail.properties.name,
        item.trail.properties.zone,
        item.trail.properties.surface,
        item.trail.properties.description,
        item.trail.properties.insider_tip,
        th?.name,
        th?.pass_required,
        th?.pass_details,
        th?.rules.dogs,
        th?.rules.bikes,
        areaMeta?.label,
        `${item.distanceMi}`,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return {
        ...item,
        th,
        areaId,
        hikeMins: hikeStats.minutes,
        hikeFormatted: hikeStats.formattedTime,
        searchHaystack,
      };
    });
  }, [trailsWithDistance, trailheadById, areaById]);

  // Pre-area filtered pool (respecting scope, drive ring, dispatch preset & search) for live area card counts
  const poolWithoutAreaFilter = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedItems.filter((item) => {
      const { trail, driveMins, th, searchHaystack } = item;
      if (scope === 'hero' && !trail.properties.hero) return false;

      if (driveRing === '10' && driveMins > 10) return false;
      if (driveRing === '20' && driveMins > 20) return false;
      if (driveRing === '35' && driveMins > 35) return false;
      if (driveRing === 'long' && driveMins <= 35) return false;

      if (dispatchPreset === 'after-work') {
        if (driveMins > 18 || trail.properties.length_mi > 4.5) return false;
      } else if (dispatchPreset === 'dog-free') {
        if ((th && !th.rules.dogs_allowed) || (th && th.pass_type !== 'free')) return false;
      } else if (dispatchPreset === 'paved') {
        const surf = (trail.properties.surface || '').toLowerCase();
        const isCruiser =
          trail.properties.elevation_gain_ft <= 180 ||
          surf.includes('pave') ||
          surf.includes('asphalt') ||
          surf.includes('rail') ||
          surf.includes('greenway');
        if (!isCruiser) return false;
      } else if (dispatchPreset === 'climb') {
        if (trail.properties.elevation_gain_ft < 600) return false;
      } else if (dispatchPreset === 'shade') {
        if (!th || th.shade_pct < 62) return false;
      } else if (dispatchPreset === 'mtb') {
        if (th && !th.rules.bikes_allowed) return false;
      }

      if (q && !searchHaystack.includes(q)) return false;

      return true;
    });
  }, [enrichedItems, scope, driveRing, dispatchPreset, searchQuery]);

  const areaStats = useMemo(() => {
    const counts = new Map<SouthHillAreaId, { count: number; minDrive: number }>();
    for (const area of SOUTH_HILL_AREAS) {
      counts.set(area.id, { count: 0, minDrive: Infinity });
    }
    for (const item of poolWithoutAreaFilter) {
      const prev = counts.get(item.areaId);
      if (prev) {
        prev.count += 1;
        if (item.driveMins < prev.minDrive) prev.minDrive = item.driveMins;
      }
    }
    return counts;
  }, [poolWithoutAreaFilter]);

  const sortedRows = useMemo(() => {
    const rows =
      selectedArea === 'all'
        ? [...poolWithoutAreaFilter]
        : poolWithoutAreaFilter.filter((item) => item.areaId === selectedArea);

    const factor = sortDir === 'ascending' ? 1 : -1;
    rows.sort((a, b) => {
      if (sortKey === 'name') {
        return factor * trailNameCollator.compare(a.trail.properties.name, b.trail.properties.name);
      }
      if (sortKey === 'drive') {
        const dDiff = a.distanceMi - b.distanceMi;
        if (dDiff !== 0) return factor * dDiff;
        return factor * (a.driveMins - b.driveMins);
      }
      if (sortKey === 'length') {
        return factor * (a.trail.properties.length_mi - b.trail.properties.length_mi);
      }
      if (sortKey === 'gain') {
        return factor * (a.trail.properties.elevation_gain_ft - b.trail.properties.elevation_gain_ft);
      }
      return factor * (a.hikeMins - b.hikeMins);
    });
    return rows;
  }, [poolWithoutAreaFilter, selectedArea, sortKey, sortDir]);

  const displayedRows = useMemo(
    () => (scope === 'all' ? sortedRows.slice(0, 80) : sortedRows),
    [sortedRows, scope]
  );

  const handleSortClick = (column: SortColumn) => {
    const nextDir: SortDirection =
      sortKey === column ? (sortDir === 'ascending' ? 'descending' : 'ascending') : 'ascending';
    setSortKey(column);
    setSortDir(nextDir);
    setSortAnnouncement(`Sorted by ${COLUMN_LABELS[column]}, ${nextDir}, ${sortedRows.length} trails`);
  };

  const renderSortIcon = (column: SortColumn) => {
    if (sortKey !== column) {
      return <ArrowUpDown className="h-3 w-3 opacity-45 shrink-0" aria-hidden="true" />;
    }
    return sortDir === 'ascending' ? (
      <ArrowUp className="h-3 w-3 text-amber-400 shrink-0" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 text-amber-400 shrink-0" aria-hidden="true" />
    );
  };

  const closedByAttr = { closedby: 'any' } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      {...closedByAttr}
      data-testid="command-center-modal"
      aria-labelledby="command-center-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (isOpen) onClose();
      }}
      onClick={handleDialogClick}
      className="isolated-panel m-auto w-[min(97vw,1220px)] max-h-[92dvh] rounded-2xl border border-slate-700/90 bg-basalt-950 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm overflow-hidden"
    >
      <div className="flex max-h-[92dvh] flex-col">
        {/* TOP REFERENCE HUB BAR */}
        <div className="flex flex-col gap-2.5 border-b border-slate-800/90 bg-basalt-900/95 px-4 py-3 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <Radar className="h-3 w-3" aria-hidden="true" />
                  Radial South Hill Hub Dispatcher
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300/90 truncate">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Anchored on {origin.label}
                </span>
              </div>
              <h2
                id="command-center-title"
                className="mt-1 text-base font-extrabold tracking-tight text-white sm:text-lg"
              >
                South Hill Command Center — 8 Radial Areas Around {origin.label}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">{origin.sublabel}</p>
            </div>

            <button
              type="button"
              data-testid="close-command-center"
              onClick={onClose}
              aria-label="Close South Hill Command Center"
              className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-basalt-950/80 text-slate-300 hover:border-slate-500 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* 1-CLICK HUB SWITCHER PRESETS */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select reference hub pin">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Hub Origin:
            </span>
            {ADDRESS_PRESETS.map((preset, idx) => {
              const isSelected =
                origin.label === preset.label ||
                (Math.abs(origin.lng - preset.lng) < 0.001 &&
                  Math.abs(origin.lat - preset.lat) < 0.001);
              return (
                <button
                  key={preset.label}
                  type="button"
                  data-testid={`cc-origin-preset-${idx}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelectOrigin(preset)}
                  className={`min-h-[28px] rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    isSelected
                      ? 'bg-amber-400 text-basalt-950 shadow-sm'
                      : 'border border-slate-700 bg-basalt-950 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {preset.label.split(' (')[0]}
                </button>
              );
            })}
            <button
              type="button"
              data-testid="cc-custom-origin-btn"
              onClick={() => {
                onClose();
                onOpenAddressModal();
              }}
              onMouseEnter={onPrefetchAddressModal}
              onFocus={onPrefetchAddressModal}
              className="min-h-[28px] inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25 transition"
            >
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Custom Address…
            </button>
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {/* DRIVE-TIME RINGS + SCOPE + SEARCH */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-basalt-900/70 p-2.5">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by drive time from active hub">
              {(
                [
                  ['all', 'All Drive Times'],
                  ['10', '≤10 min Backyard'],
                  ['20', '≤20 min Quick Hop'],
                  ['35', '≤35 min Half-Day'],
                  ['long', '36+ min Regional / ID'],
                ] as Array<[DriveRingFilter, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-testid={`cc-drive-${id}`}
                  aria-pressed={driveRing === id}
                  onClick={() => setDriveRing(id)}
                  className={`min-h-[28px] rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    driveRing === id
                      ? 'bg-sky-400 text-basalt-950'
                      : 'border border-slate-700 bg-basalt-950 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-700 bg-basalt-950 p-0.5" role="group" aria-label="Trail scope">
                <button
                  type="button"
                  data-testid="cc-scope-hero"
                  aria-pressed={scope === 'hero'}
                  onClick={() => setScope('hero')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                    scope === 'hero'
                      ? 'bg-amber-400 text-basalt-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Featured Hubs ({heroCount})
                </button>
                <button
                  type="button"
                  data-testid="cc-scope-all"
                  aria-pressed={scope === 'all'}
                  onClick={() => {
                    setScope('all');
                    onRequireFullNetwork?.();
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                    scope === 'all'
                      ? 'bg-amber-400 text-basalt-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {networkStatus === 'loading'
                    ? `All ${trailsWithDistance.length} Trails (Loading…)`
                    : networkStatus === 'error'
                    ? `All ${trailsWithDistance.length} Trails (Retry)`
                    : `All ${trailsWithDistance.length} Trails`}
                </button>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  data-testid="cc-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search trail, park, rule..."
                  aria-label="Filter trails by name, park, area, or rule"
                  className="min-h-[30px] w-48 sm:w-56 rounded-lg border border-slate-700 bg-basalt-950 pl-8 pr-2.5 py-1 text-xs text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {scope === 'all' && networkStatus === 'loading' && (
            <div
              role="status"
              aria-live="polite"
              data-testid="cc-network-loading"
              className="flex items-center gap-2 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-xs text-sky-200"
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-sky-400 border-t-transparent motion-safe:animate-spin"
                aria-hidden="true"
              />
              <span>Loading full Spokane &amp; North Idaho trail network…</span>
            </div>
          )}

          {scope === 'all' && networkStatus === 'error' && (
            <div
              role="status"
              aria-live="polite"
              data-testid="cc-network-error"
              className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
            >
              <span>Could not load full regional trail network.</span>
              {onRequireFullNetwork && (
                <button
                  type="button"
                  data-testid="cc-network-retry-btn"
                  onClick={onRequireFullNetwork}
                  className="rounded-lg bg-rose-500/25 px-2.5 py-1 text-[11px] font-bold text-rose-100 hover:bg-rose-500/40 transition"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {/* 8 RADIAL SECTORS AROUND SOUTH HILL */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                8 Radial Areas From South Hill
              </span>
              <button
                type="button"
                data-testid="cc-area-all"
                aria-pressed={selectedArea === 'all'}
                onClick={() => setSelectedArea('all')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                  selectedArea === 'all'
                    ? 'bg-emerald-400 text-basalt-950'
                    : 'border border-slate-700 bg-basalt-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                All 8 Sectors ({poolWithoutAreaFilter.length})
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {SOUTH_HILL_AREAS.map((area) => {
                const stats = areaStats.get(area.id) || { count: 0, minDrive: Infinity };
                const isSelected = selectedArea === area.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    data-testid={`cc-area-${area.id}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedArea(isSelected ? 'all' : area.id)}
                    title={area.summary}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-500/15 text-white shadow-md'
                        : 'border-slate-800 bg-basalt-900/70 text-slate-200 hover:border-slate-600 hover:bg-basalt-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-mono font-bold text-amber-300">
                        {area.compassHint}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono font-bold ${
                          isSelected
                            ? 'bg-emerald-400 text-basalt-950'
                            : 'bg-slate-800 text-slate-200'
                        }`}
                      >
                        {stats.count}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-extrabold truncate">{area.shortLabel}</div>
                    <div className="mt-0.5 text-[10px] text-slate-400 truncate">
                      {Number.isFinite(stats.minDrive)
                        ? `Nearest ~${stats.minDrive} min drive`
                        : 'No trails in filter'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SMART DISPATCH PRESETS */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Smart dispatch vibe presets">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Quick Filter:
            </span>
            {(
              [
                ['all', 'All Vibes'],
                ['after-work', '⚡ After-Work (<18m, ≤4.5 mi)'],
                ['dog-free', '🐕 Dog + $0 Free'],
                ['paved', '🚲 Greenway / Cruiser'],
                ['climb', '⛰️ Big Climb (600+ ft)'],
                ['shade', '🌲 Shaded (62%+)'],
                ['mtb', '🚵 Bike / MTB'],
              ] as Array<[DispatchPreset, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                data-testid={`cc-preset-${id}`}
                aria-pressed={dispatchPreset === id}
                onClick={() => setDispatchPreset(id)}
                className={`min-h-[28px] rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                  dispatchPreset === id
                    ? 'border-amber-300 bg-amber-400 text-basalt-950'
                    : 'border-slate-700 bg-basalt-900 text-slate-300 hover:border-slate-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* ACCESSIBLE SORT ANNOUNCEMENT (NEVER put aria-live on <table> or <tbody>) */}
          <p role="status" data-testid="cc-sort-status" className="sr-only">
            {sortAnnouncement}
          </p>

          {/* SORTABLE DISPATCH TABLE (MWG sortable-table + dynamic-sort) */}
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="cc-table-caption"
            className="overflow-x-auto rounded-xl border border-slate-800 bg-basalt-900/75 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <table className="w-full min-w-[880px] border-collapse text-left text-xs">
              <caption id="cc-table-caption" className="sr-only">
                Trails sorted and filtered radially from {origin.label}
              </caption>
              <thead>
                <tr className="border-b border-slate-800 bg-basalt-950 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  <th
                    scope="col"
                    className="p-0"
                    aria-sort={sortKey === 'name' ? sortDir : undefined}
                  >
                    <button
                      type="button"
                      data-testid="cc-sort-name"
                      onClick={() => handleSortClick('name')}
                      className="flex w-full min-h-[32px] items-center justify-between gap-1.5 px-3 py-2 text-left hover:bg-slate-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                    >
                      <span>Trail &amp; Sector</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="p-0"
                    aria-sort={sortKey === 'drive' ? sortDir : undefined}
                  >
                    <button
                      type="button"
                      data-testid="cc-sort-drive"
                      onClick={() => handleSortClick('drive')}
                      className="flex w-full min-h-[32px] items-center justify-between gap-1.5 px-3 py-2 text-left hover:bg-slate-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                    >
                      <span>From Hub</span>
                      {renderSortIcon('drive')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="p-0"
                    aria-sort={sortKey === 'length' ? sortDir : undefined}
                  >
                    <button
                      type="button"
                      data-testid="cc-sort-length"
                      onClick={() => handleSortClick('length')}
                      className="flex w-full min-h-[32px] items-center justify-between gap-1.5 px-3 py-2 text-left hover:bg-slate-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                    >
                      <span>Distance</span>
                      {renderSortIcon('length')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="p-0"
                    aria-sort={sortKey === 'gain' ? sortDir : undefined}
                  >
                    <button
                      type="button"
                      data-testid="cc-sort-gain"
                      onClick={() => handleSortClick('gain')}
                      className="flex w-full min-h-[32px] items-center justify-between gap-1.5 px-3 py-2 text-left hover:bg-slate-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                    >
                      <span>Vert Gain</span>
                      {renderSortIcon('gain')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="p-0"
                    aria-sort={sortKey === 'hikeMins' ? sortDir : undefined}
                  >
                    <button
                      type="button"
                      data-testid="cc-sort-hikeMins"
                      onClick={() => handleSortClick('hikeMins')}
                      className="flex w-full min-h-[32px] items-center justify-between gap-1.5 px-3 py-2 text-left hover:bg-slate-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                    >
                      <span>Est. Hike</span>
                      {renderSortIcon('hikeMins')}
                    </button>
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Access &amp; Rules
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    3D Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {displayedRows.map((item) => {
                  const {
                    trail,
                    th,
                    areaId,
                    distanceMi,
                    driveMins,
                    compassDir,
                    compassArrow,
                    hikeFormatted,
                  } = item;
                  const areaMeta = areaById.get(areaId);
                  const diff = trail.properties.difficulty;
                  const diffTone =
                    diff === 'Easy'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : diff === 'Moderate'
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30';
                  const passBadge =
                    !th || th.pass_type === 'free'
                      ? '$0 Free'
                      : th.pass_type === 'discover_pass' || th.pass_type === 'discover_pass_strict'
                      ? '$45 Discover Pass'
                      : th.pass_type === 'seasonal_county'
                      ? '$10 Zephyr Fee'
                      : th.pass_type === 'seasonal_snopark'
                      ? '$45 Discover + Sno-Park'
                      : th.pass_type === 'idaho_state_park'
                      ? '$7 ID MVEF'
                      : th.pass_type === 'blm_day_use'
                      ? '$5/$12 BLM Fee'
                      : '$6/$10 City Seasonal';

                  return (
                    <tr key={trail.properties.id} className="hover:bg-slate-900/50 transition-colors">
                      <th scope="row" className="px-3 py-2.5 align-middle font-normal">
                        <div className="flex items-center gap-1.5 font-bold text-white">
                          {trail.properties.hero && (
                            <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                          )}
                          <span>{trail.properties.name}</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                          <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-slate-300">
                            {areaMeta?.shortLabel || trail.properties.zone}
                          </span>
                          <span className={`rounded border px-1.5 py-0.5 font-semibold ${diffTone}`}>
                            {diff}
                          </span>
                        </div>
                      </th>
                      <td className="px-3 py-2.5 align-middle font-mono text-[11px] whitespace-nowrap">
                        <div className="font-bold text-emerald-300">
                          {compassArrow} {compassDir} • {distanceMi} mi
                        </div>
                        <div className="text-[10px] text-slate-400">{driveMins} min drive</div>
                      </td>
                      <td className="px-3 py-2.5 align-middle font-mono font-bold text-white whitespace-nowrap">
                        {trail.properties.length_mi} mi
                      </td>
                      <td className="px-3 py-2.5 align-middle font-mono text-slate-200 whitespace-nowrap">
                        +{trail.properties.elevation_gain_ft.toLocaleString()} ft
                      </td>
                      <td className="px-3 py-2.5 align-middle font-mono text-slate-200 whitespace-nowrap">
                        {hikeFormatted}
                      </td>
                      <td className="px-3 py-2.5 align-middle text-[10.5px]">
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className={`rounded border px-1.5 py-0.5 font-bold ${
                              !th || th.pass_type === 'free'
                                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200'
                                : 'border-amber-500/35 bg-amber-500/15 text-amber-200'
                            }`}
                          >
                            {passBadge}
                          </span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">
                            {!th || th.rules.dogs_allowed ? 'Dogs OK' : 'No Dogs'}
                          </span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">
                            {!th || th.rules.bikes_allowed ? 'Bikes OK' : 'No Bikes'}
                          </span>
                          {th && th.shade_pct >= 62 && (
                            <span className="rounded bg-emerald-950/70 border border-emerald-500/25 px-1.5 py-0.5 text-emerald-300">
                              {th.shade_pct}% Shade
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 align-middle text-right whitespace-nowrap">
                        <button
                          type="button"
                          data-testid={`cc-fly-${trail.properties.id}`}
                          onClick={() => {
                            onSelectTrailAndFly(trail.properties.id);
                            onClose();
                          }}
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-basalt-950 hover:bg-amber-300 transition"
                        >
                          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                          Fly 3D
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {displayedRows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-400">
                      No trails match the current sector, drive-time ring, and quick filter. Try switching to{' '}
                      <span className="font-bold text-amber-300">All 8 Sectors</span> or{' '}
                      <span className="font-bold text-amber-300">All Drive Times</span>.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 px-1">
            <span>
              Showing <strong className="text-white">{displayedRows.length}</strong> of{' '}
              <strong className="text-white">{sortedRows.length}</strong> matching routes (
              {scope === 'hero' ? 'Featured Trailhead Hubs' : 'Full Regional Inventory'}).
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              Shortcut: Ctrl+K / Cmd+K
            </span>
          </div>
        </div>
      </div>
    </dialog>
  );
};
