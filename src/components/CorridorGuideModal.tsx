import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  Calendar,
  Check,
  Compass,
  MapPin,
  Mountain,
  ShieldAlert,
  Trees,
  X,
} from 'lucide-react';
import {
  BOUNDARY_REALITIES,
  CORRIDOR_BENCHMARK_ROUTES,
  COUNTY_SEASON_NOTE_2026,
  CROSS_BORDER_COMPARISON_ROWS,
  CROSS_CORRIDOR_KPIS,
  MASTER_ZONE_REFERENCE,
  MICA_PEAK_SUBTRAILS,
  MONTH_LABELS,
  NORTH_IDAHO_SUBTRAILS,
  OPERATIONAL_CONDITIONS_2026,
  PRE_TRIP_CHECKLIST_2026,
  SEASONAL_ACCESS_CALENDAR,
  SOUTHWEST_AGENCY_SPLITS,
  SOUTHWEST_TRANSECTS_AND_SUBTRAILS,
  SOUTH_HILL_VALLEY_SUBTRAILS,
  type CalendarMonthStatus,
  type CorridorRouteBenchmark,
} from '../data/palouseFreemanGuide';

export type CorridorGuideTabId = 'calendar' | 'benchmarks' | 'reference' | 'boundaries';

interface CorridorGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTrailAndFly: (trailId: string) => void;
  initialTab?: CorridorGuideTabId;
}

const TABS: Array<{ id: CorridorGuideTabId; label: string }> = [
  { id: 'calendar', label: '2026–27 Calendar & Checklist' },
  { id: 'benchmarks', label: `${CORRIDOR_BENCHMARK_ROUTES.length} Benchmark Routes` },
  { id: 'reference', label: `Master Reference (${MASTER_ZONE_REFERENCE.length} Sites)` },
  { id: 'boundaries', label: 'WA vs. ID & SW Agency Rules' },
];

type BenchmarkFilter =
  | 'all'
  | 'west_cda_stateline_id'
  | 'temple_sr27_gateway'
  | 'freeman_sd_358'
  | 'old_palouse_gateway'
  | 'west_rim_latah_fishlake'
  | 'west_plains_scablands'
  | 'south_hill_valley_corridor'
  | 'bikes'
  | 'equestrian';
type BenchmarkSort = 'distance' | 'climb' | 'grade';
type ZoneFilter = 'all' | 4 | 5 | 1 | 2 | 3 | 6 | 7 | 8;

function StatusGlyph({ status }: { status: CalendarMonthStatus }) {
  if (status === 'open') {
    return <Check className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
  if (status === 'restricted') {
    return <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />;
  }
  return <X className="h-3 w-3 shrink-0" aria-hidden="true" />;
}

export const CorridorGuideModal: React.FC<CorridorGuideModalProps> = ({
  isOpen,
  onClose,
  onSelectTrailAndFly,
  initialTab = 'calendar',
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [activeTab, setActiveTab] = useState<CorridorGuideTabId>(initialTab);
  const [selectedCell, setSelectedCell] = useState<{ rowId: string; monthIdx: number }>({
    rowId: 'mica-lower-ca-creek',
    monthIdx: 4, // May index matching PDF callout
  });
  const [benchmarkFilter, setBenchmarkFilter] = useState<BenchmarkFilter>('all');
  const [benchmarkSort, setBenchmarkSort] = useState<BenchmarkSort>('distance');
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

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

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = TABS[nextIdx];
      setActiveTab(targetTab.id);
      tabRefs.current[targetTab.id]?.focus();
    }
  };

  const activeCalendarDetail = useMemo(() => {
    const row =
      SEASONAL_ACCESS_CALENDAR.find((r) => r.id === selectedCell.rowId) ||
      SEASONAL_ACCESS_CALENDAR[0];
    const entry = row.months[selectedCell.monthIdx] || row.months[0];
    const monthLabel = MONTH_LABELS[selectedCell.monthIdx] || 'Jan';
    return { row, entry, monthLabel };
  }, [selectedCell]);

  const filteredBenchmarks = useMemo(() => {
    const list = CORRIDOR_BENCHMARK_ROUTES.filter((r) => {
      if (benchmarkFilter === 'west_cda_stateline_id') return r.tier === 'west_cda_stateline_id';
      if (benchmarkFilter === 'temple_sr27_gateway') return r.tier === 'temple_sr27_gateway';
      if (benchmarkFilter === 'freeman_sd_358') return r.tier === 'freeman_sd_358';
      if (benchmarkFilter === 'old_palouse_gateway') return r.tier === 'old_palouse_gateway';
      if (benchmarkFilter === 'west_rim_latah_fishlake') return r.tier === 'west_rim_latah_fishlake';
      if (benchmarkFilter === 'west_plains_scablands') return r.tier === 'west_plains_scablands';
      if (benchmarkFilter === 'south_hill_valley_corridor') return r.tier === 'south_hill_valley_corridor';
      if (benchmarkFilter === 'bikes') return r.bikesAllowed;
      if (benchmarkFilter === 'equestrian') return r.equestrianFriendly;
      return true;
    });

    return [...list].sort((a: CorridorRouteBenchmark, b: CorridorRouteBenchmark) => {
      if (benchmarkSort === 'climb') return b.elevationGainFt - a.elevationGainFt;
      if (benchmarkSort === 'grade') {
        const gradeA = a.distanceMiles > 0 ? a.elevationGainFt / a.distanceMiles : 0;
        const gradeB = b.distanceMiles > 0 ? b.elevationGainFt / b.distanceMiles : 0;
        return gradeB - gradeA;
      }
      return b.distanceMiles - a.distanceMiles;
    });
  }, [benchmarkFilter, benchmarkSort]);

  const filteredReferenceRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MASTER_ZONE_REFERENCE.filter((row) => {
      if (zoneFilter !== 'all' && row.zone !== zoneFilter) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.communityAndAddress.toLowerCase().includes(q) ||
        row.acreageAndManager.toLowerCase().includes(q) ||
        row.allowedUses.toLowerCase().includes(q) ||
        row.passAndSeasonalNotes.toLowerCase().includes(q)
      );
    });
  }, [zoneFilter, searchQuery]);

  const jumpToTrail = (trailId?: string) => {
    if (!trailId) return;
    onSelectTrailAndFly(trailId);
    onClose();
  };

  const closedByAttr = { closedby: 'any' } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      {...closedByAttr}
      data-testid="corridor-guide-modal"
      aria-labelledby="corridor-guide-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (isOpen) onClose();
      }}
      onClick={handleDialogClick}
      className="m-auto w-[min(96vw,1100px)] max-h-[90dvh] rounded-2xl border border-slate-700/90 bg-basalt-950 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm overflow-hidden"
    >
      <div className="flex max-h-[90dvh] flex-col corridor-cq-shell">
        {/* Modal Header */}
        <header className="flex items-start justify-between gap-3 border-b border-slate-800/90 bg-basalt-900/95 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <Trees className="h-3 w-3" aria-hidden="true" />
                West CdA–State Line &amp; Temple–Freeman–Palouse Field Guide
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                2026–2027 WA &amp; North Idaho Verified Field Report
              </span>
            </div>
            <h2
              id="corridor-guide-title"
              className="mt-1 text-base font-extrabold tracking-tight text-white sm:text-lg"
            >
              Trails, Hikes &amp; Access Rules: West Lake Coeur d&apos;Alene, Post Falls, Spokane Temple, Freeman &amp; Old Palouse
            </h2>
          </div>

          <button
            type="button"
            data-testid="close-corridor-guide-btn"
            onClick={onClose}
            aria-label="Close West CdA–State Line and Temple–Freeman–Palouse Field Guide"
            className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-basalt-950/80 text-slate-300 hover:border-slate-500 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Single-Row Accessible Tabs (Underline Border Indicator for WCAG 1.4.1 / Forced-Colors) */}
        <div
          role="tablist"
          aria-label="Corridor guide sections"
          className="flex shrink-0 items-center gap-1 overflow-x-auto whitespace-nowrap border-b border-slate-800 bg-basalt-900/60 px-4 pt-2 sm:px-6"
        >
          {TABS.map((tab, idx) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`corridor-tab-${tab.id}`}
                data-testid={`corridor-tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`corridor-panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`relative min-h-[36px] shrink-0 px-3 pb-2.5 pt-1.5 text-xs font-bold transition border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Modal Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-5">
          {/* TAB 1: 2026 SEASONAL CALENDAR & OPERATIONAL CONDITIONS */}
          {activeTab === 'calendar' && (
            <section
              role="tabpanel"
              id="corridor-panel-calendar"
              aria-labelledby="corridor-tab-calendar"
              className="space-y-5"
            >
              {/* 4 Key Operational Conditions */}
              <div className="corridor-cq-grid-2 gap-3">
                {OPERATIONAL_CONDITIONS_2026.map((item) => {
                  const toneClasses =
                    item.tone === 'emerald'
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                      : item.tone === 'rose'
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                      : item.tone === 'amber'
                      ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                      : 'border-sky-500/35 bg-sky-500/10 text-sky-200';
                  return (
                    <article
                      key={item.id}
                      className={`rounded-xl border p-3.5 ${toneClasses}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-extrabold tracking-tight text-white">
                          {item.title}
                        </h3>
                        <span className="shrink-0 rounded-md border border-current/30 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-200">
                        {item.detail}
                      </p>
                    </article>
                  );
                })}
              </div>

              {/* 12-Month Calendar Legend */}
              <div className="rounded-xl border border-slate-800 bg-basalt-900/70 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                      <Calendar className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      Seasonal Gates, Logging Work &amp; Fall Hunts (12-Month Schedule)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Click or hover any cell to inspect month-specific gates, DNR logging bypasses, or fee dates.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-emerald-200">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Open (Standard Rules)
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-amber-200">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      Open w/ Restriction, Hunt, or Fee
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-rose-200">
                      <X className="h-3 w-3" aria-hidden="true" />
                      Closed (Seasonal Gate / 2026 Logging)
                    </span>
                  </div>
                </div>

                {/* Focusable Scroll Region (MWG responsive-table) */}
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="12-month trailhead and park seasonal access schedule"
                  className="overflow-x-auto rounded-lg border border-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <table className="w-full min-w-[760px] border-collapse text-left text-[11px]">
                    <caption className="sr-only">
                      2026–2027 monthly operational schedule for Freeman SD #358, Dishman Hills, Slavin, and Liberty Lake trailheads
                    </caption>
                    <thead>
                      <tr className="border-b border-slate-800 bg-basalt-950/90 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <th scope="col" className="px-3 py-2.5 min-w-[230px]">
                          Park / Trailhead
                        </th>
                        {MONTH_LABELS.map((month) => (
                          <th key={month} scope="col" className="px-1.5 py-2.5 text-center">
                            {month}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {SEASONAL_ACCESS_CALENDAR.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-900/40">
                          <th scope="row" className="px-3 py-2 align-middle font-normal">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-bold text-slate-100">{row.name}</div>
                                <div className="text-[10px] text-slate-400">{row.subtitle}</div>
                              </div>
                              <button
                                type="button"
                                data-testid={`calendar-fly-${row.id}`}
                                onClick={() => jumpToTrail(row.trailId)}
                                className="min-h-[26px] shrink-0 rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/30 transition"
                                title={`Fly 3D to ${row.name}`}
                              >
                                Fly 3D
                              </button>
                            </div>
                          </th>
                          {row.months.map((cell, monthIdx) => {
                            const isSelectedCell =
                              selectedCell.rowId === row.id && selectedCell.monthIdx === monthIdx;
                            const cellTone =
                              cell.status === 'open'
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                                : cell.status === 'restricted'
                                ? 'border-amber-500/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                                : 'border-rose-500/45 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25';
                            return (
                              <td key={MONTH_LABELS[monthIdx]} className="p-1 text-center align-middle">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCell({ rowId: row.id, monthIdx })}
                                  onMouseEnter={() => setSelectedCell({ rowId: row.id, monthIdx })}
                                  aria-label={`${row.name} in ${MONTH_LABELS[monthIdx]}: ${cell.code}. ${cell.detail}`}
                                  aria-pressed={isSelectedCell}
                                  className={`inline-flex min-h-[34px] w-full flex-col items-center justify-center gap-0.5 rounded-md border px-1 py-1 text-[9px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${cellTone} ${
                                    isSelectedCell ? 'ring-2 ring-white/80' : ''
                                  }`}
                                >
                                  <StatusGlyph status={cell.status} />
                                  <span>{cell.code}</span>
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Live Detail Callout (matches PDF Page 19 Inspector) */}
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/90 bg-basalt-950/90 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="mr-2 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-slate-800 text-amber-300">
                      {activeCalendarDetail.entry.status.toUpperCase()} • {activeCalendarDetail.monthLabel}
                    </span>
                    <strong className="text-white">{activeCalendarDetail.row.name}: </strong>
                    <span className="text-slate-300">{activeCalendarDetail.entry.detail}</span>
                  </div>
                </div>

                <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] font-medium text-amber-200">
                  {COUNTY_SEASON_NOTE_2026}
                </p>
              </div>

              {/* Nov 2026–Spring 2027 Pre-Trip Operational Checklist */}
              <details className="rounded-xl border border-slate-800 bg-basalt-900/75 p-3.5" open>
                <summary className="cursor-pointer select-none text-xs font-extrabold text-amber-300 hover:text-amber-200">
                  Nov 2026–Spring 2027 Pre-Trip Operational Checklist (4 Action Items)
                </summary>
                <div className="corridor-cq-grid-2 mt-3 gap-2.5">
                  {PRE_TRIP_CHECKLIST_2026.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-800/90 bg-basalt-950/75 p-3"
                    >
                      <div className="text-xs font-extrabold text-white">{item.title}</div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </details>
            </section>
          )}

          {/* TAB 2: 23 BENCHMARK ROUTES (DISTANCE, CLIMB & FILTERS) */}
          {activeTab === 'benchmarks' && (
            <section
              role="tabpanel"
              id="corridor-panel-benchmarks"
              aria-labelledby="corridor-tab-benchmarks"
              className="space-y-4"
            >
              {/* Cross-Corridor Verified KPI Strip */}
              <div className="corridor-cq-grid-4 gap-2.5">
                {CROSS_CORRIDOR_KPIS.map((kpi, idx) => (
                  <div
                    key={kpi.id}
                    className="rounded-xl border border-slate-800 bg-basalt-900/75 p-3"
                    title={kpi.sublabel}
                  >
                    <div
                      className={`text-lg font-black ${
                        idx === 0 ? 'text-emerald-300' : 'text-white'
                      }`}
                    >
                      {kpi.value}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-300">{kpi.label}</div>
                    <div className="mt-0.5 text-[10px] leading-snug text-slate-400">
                      {kpi.sublabel}
                    </div>
                  </div>
                ))}
              </div>

              {/* Filters + Sort Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-basalt-900/60 p-3">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter benchmark routes">
                  {(
                    [
                      ['all', `All Routes (${CORRIDOR_BENCHMARK_ROUTES.length})`],
                      ['west_cda_stateline_id', 'Corridor 1: West CdA–State Line (8)'],
                      ['temple_sr27_gateway', 'Temple & SR 27 (1)'],
                      ['freeman_sd_358', 'Freeman SD #358 Only (4)'],
                      ['old_palouse_gateway', 'Old Palouse Corridor (6)'],
                      ['west_rim_latah_fishlake', 'Corridor 3: West Rim & Fish Lake (6)'],
                      ['west_plains_scablands', 'Corridor 4: Scablands & Turnbull (6)'],
                      ['south_hill_valley_corridor', 'Corridor 5: South Hill–Valley–Mt. Spokane (7)'],
                      [
                        'bikes',
                        `Bikes Permitted (${CORRIDOR_BENCHMARK_ROUTES.filter((r) => r.bikesAllowed).length})`,
                      ],
                      [
                        'equestrian',
                        `Equestrian Friendly (${CORRIDOR_BENCHMARK_ROUTES.filter((r) => r.equestrianFriendly).length})`,
                      ],
                    ] as Array<[BenchmarkFilter, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      data-testid={`benchmark-filter-${id}`}
                      aria-pressed={benchmarkFilter === id}
                      onClick={() => setBenchmarkFilter(id)}
                      className={`min-h-[30px] rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        benchmarkFilter === id
                          ? 'bg-amber-400 text-basalt-950'
                          : 'border border-slate-700 bg-basalt-950 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="text-slate-400 font-semibold">Sort:</span>
                  {(
                    [
                      ['distance', 'Distance'],
                      ['climb', 'Climb'],
                      ['grade', 'Grade (ft/mi)'],
                    ] as Array<[BenchmarkSort, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={benchmarkSort === id}
                      onClick={() => setBenchmarkSort(id)}
                      className={`min-h-[28px] rounded-md px-2 py-0.5 font-semibold transition ${
                        benchmarkSort === id
                          ? 'bg-slate-200 text-slate-950'
                          : 'border border-slate-700 bg-basalt-950 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 23 Verified Comparison Bars */}
              <div className="space-y-2">
                {filteredBenchmarks.map((route) => {
                  const distPct = Math.min(100, (route.distanceMiles / 23.0) * 100);
                  const climbPct = Math.min(100, (route.elevationGainFt / 2800) * 100);
                  const gradeFtPerMi =
                    route.distanceMiles > 0
                      ? Math.round(route.elevationGainFt / route.distanceMiles)
                      : 0;
                  const tierBadgeTone =
                    route.tier === 'west_cda_stateline_id'
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200'
                      : route.tier === 'temple_sr27_gateway'
                      ? 'border-violet-500/45 bg-violet-500/15 text-violet-200'
                      : route.tier === 'freeman_sd_358'
                      ? 'border-sky-500/45 bg-sky-500/15 text-sky-200'
                      : route.tier === 'old_palouse_gateway'
                      ? 'border-cyan-500/45 bg-cyan-500/15 text-cyan-200'
                      : route.tier === 'west_rim_latah_fishlake'
                      ? 'border-amber-500/45 bg-amber-500/15 text-amber-200'
                      : route.tier === 'west_plains_scablands'
                      ? 'border-orange-500/45 bg-orange-500/15 text-orange-200'
                      : route.tier === 'south_hill_valley_corridor'
                      ? 'border-teal-500/45 bg-teal-500/15 text-teal-200'
                      : 'border-slate-600 bg-slate-800/80 text-slate-200';
                  const barTone =
                    route.tier === 'west_cda_stateline_id'
                      ? 'bg-emerald-400'
                      : route.tier === 'temple_sr27_gateway'
                      ? 'bg-violet-400'
                      : route.tier === 'freeman_sd_358'
                      ? 'bg-sky-400'
                      : route.tier === 'old_palouse_gateway'
                      ? 'bg-cyan-400'
                      : route.tier === 'west_rim_latah_fishlake'
                      ? 'bg-amber-400'
                      : route.tier === 'west_plains_scablands'
                      ? 'bg-orange-400'
                      : route.tier === 'south_hill_valley_corridor'
                      ? 'bg-teal-400'
                      : 'bg-slate-400';

                  return (
                    <div
                      key={route.id}
                      className="rounded-xl border border-slate-800/90 bg-basalt-900/75 p-3 hover:border-slate-600 transition"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-white">
                              {route.name}
                            </span>
                            <span
                              className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${tierBadgeTone}`}
                            >
                              {route.tierLabel}
                            </span>
                            {route.bikesAllowed && (
                              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                                <Bike className="h-3 w-3" aria-hidden="true" />
                                Bike OK
                              </span>
                            )}
                            {route.equestrianFriendly && (
                              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                                Horse Trailer OK
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-slate-400">{route.accessSummary}</p>
                        </div>

                        <button
                          type="button"
                          data-testid={`benchmark-fly-${route.trailId}`}
                          onClick={() => jumpToTrail(route.trailId)}
                          className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-basalt-950 hover:bg-amber-300 transition"
                        >
                          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                          Fly 3D
                        </button>
                      </div>

                      <div className="mt-2.5 corridor-cq-grid-2 gap-2">
                        <div>
                          <div className="flex items-center justify-between text-[10px] text-slate-300 mb-0.5">
                            <span>Distance</span>
                            <span className="font-mono font-bold text-white">
                              {route.distanceMiles.toFixed(1)} mi
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                            <div className={`h-full rounded-full ${barTone}`} style={{ width: `${distPct}%` }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[10px] text-slate-300 mb-0.5">
                            <span>Vertical Gain ({gradeFtPerMi} ft/mi avg)</span>
                            <span className="font-mono font-bold text-white">
                              {route.elevationGainFt.toLocaleString()} ft
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-amber-400"
                              style={{ width: `${Math.max(route.elevationGainFt > 0 ? 3 : 0, climbPct)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* TAB 3: MASTER REFERENCE TABLES (ZONES 1-5 + MICA PEAK & NORTH IDAHO SUB-TRAILS) */}
          {activeTab === 'reference' && (
            <section
              role="tabpanel"
              id="corridor-panel-reference"
              aria-labelledby="corridor-tab-reference"
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter reference table by geographic zone">
                  {(
                    [
                      ['all', `All Zones (${MASTER_ZONE_REFERENCE.length})`],
                      [4, '1A–1B: West Lake CdA / Heyburn (7)'],
                      [5, '1C–1D: Selkirk ID / PF / State Line (7)'],
                      [1, 'Zone 1: Freeman SD #358 (8)'],
                      [2, 'Zone 2: Temple / Camp Caro / Palouse (10)'],
                      [3, 'Zone 3: Perimeter Preserves (4)'],
                      [6, 'Corridor 3: West Rim / Latah / Fish Lake (8)'],
                      [7, 'Corridor 4: Cheney / Turnbull / Fishtrap (7)'],
                      [8, 'Zone 8: South Hill → Valley & Mt. Spokane (7)'],
                    ] as Array<[ZoneFilter, string]>
                  ).map(([z, label]) => (
                    <button
                      key={String(z)}
                      type="button"
                      data-testid={`zone-filter-${z}`}
                      aria-pressed={zoneFilter === z}
                      onClick={() => setZoneFilter(z)}
                      className={`min-h-[30px] rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        zoneFilter === z
                          ? 'bg-amber-400 text-basalt-950'
                          : 'border border-slate-700 bg-basalt-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter park, road, rule..."
                  aria-label="Filter master trail reference table"
                  className="min-h-[32px] w-full sm:w-56 rounded-lg border border-slate-700 bg-basalt-900 px-3 py-1 text-xs text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-label="Master trail and park reference data table"
                className="overflow-x-auto rounded-xl border border-slate-800 bg-basalt-900/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <table className="w-full min-w-[920px] border-collapse text-left text-[11px]">
                  <caption className="sr-only">
                    Master reference table of trails, greenways, parks, and gravel corridors across Zones 1, 2, and 3
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-800 bg-basalt-950 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      <th scope="col" className="px-3 py-2.5">Trail / Park Name</th>
                      <th scope="col" className="px-3 py-2.5">Community &amp; Address</th>
                      <th scope="col" className="px-3 py-2.5">Acreage &amp; Manager</th>
                      <th scope="col" className="px-3 py-2.5">Distance &amp; Elev.</th>
                      <th scope="col" className="px-3 py-2.5">Allowed Uses</th>
                      <th scope="col" className="px-3 py-2.5">Pass / 2026 Status</th>
                      <th scope="col" className="px-3 py-2.5 text-right">3D Map</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filteredReferenceRows.map((row) => (
                      <tr key={row.id} className="align-top hover:bg-slate-900/45">
                        <th scope="row" className="px-3 py-2.5 font-normal">
                          <div className="font-bold text-white">{row.name}</div>
                          <div className="mt-0.5 text-[10px] text-amber-300/90">{row.zoneLabel}</div>
                        </th>
                        <td className="px-3 py-2.5 text-slate-300">{row.communityAndAddress}</td>
                        <td className="px-3 py-2.5 text-slate-300">{row.acreageAndManager}</td>
                        <td className="px-3 py-2.5 text-slate-200">
                          <div>{row.distanceSummary}</div>
                          <div className="mt-0.5 text-[10px] text-slate-400">{row.elevationSummary}</div>
                        </td>
                        <td className="px-3 py-2.5 text-slate-300">{row.allowedUses}</td>
                        <td className="px-3 py-2.5 text-slate-200">{row.passAndSeasonalNotes}</td>
                        <td className="px-3 py-2.5 text-right">
                          {row.trailId && (
                            <button
                              type="button"
                              onClick={() => jumpToTrail(row.trailId)}
                              className="min-h-[28px] rounded-md border border-amber-500/45 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold text-amber-200 hover:bg-amber-500/30 transition"
                            >
                              Fly 3D
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Progressive Disclosure <details> for Mica Peak Sub-Trails (5 rows) */}
              <details className="rounded-xl border border-slate-800 bg-basalt-900/70 p-3.5" open>
                <summary className="cursor-pointer select-none text-xs font-extrabold text-amber-300 hover:text-amber-200">
                  Mica Peak Conservation Area — 5 Verified Sub-Trail &amp; MTB Flow Specifications (Belmont Rd TH)
                </summary>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Mica Peak Conservation Area sub-trail specifications"
                  className="mt-3 overflow-x-auto rounded-lg border border-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <table className="w-full min-w-[700px] border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800 bg-basalt-950 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <th scope="col" className="px-3 py-2">Mica Peak Sub-Trail</th>
                        <th scope="col" className="px-3 py-2">Distance &amp; Profile</th>
                        <th scope="col" className="px-3 py-2">Type &amp; Direction</th>
                        <th scope="col" className="px-3 py-2">Access Rules &amp; Highlights</th>
                        <th scope="col" className="px-3 py-2 text-right">Map</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {MICA_PEAK_SUBTRAILS.map((sub) => (
                        <tr key={sub.id} className="align-top">
                          <th scope="row" className="px-3 py-2 font-bold text-white">
                            {sub.name}
                          </th>
                          <td className="px-3 py-2 text-slate-300">{sub.distanceAndProfile}</td>
                          <td className="px-3 py-2 text-slate-300">{sub.trailTypeAndDirection}</td>
                          <td className="px-3 py-2 text-slate-200">{sub.accessRulesAndHighlights}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => jumpToTrail(sub.trailId)}
                              className="min-h-[26px] rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/30"
                            >
                              Fly
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>

              {/* Progressive Disclosure <details> for North Idaho & Post Falls Sub-Trails (4 rows) */}
              <details className="rounded-xl border border-slate-800 bg-basalt-900/70 p-3.5" open>
                <summary className="cursor-pointer select-none text-xs font-extrabold text-emerald-300 hover:text-emerald-200">
                  North Idaho &amp; Post Falls 2026 Sub-Trail Highlights (Heyburn SP, Blossom Enduro &amp; Gorge Parks)
                </summary>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="North Idaho and Post Falls sub-trail specifications"
                  className="mt-3 overflow-x-auto rounded-lg border border-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <table className="w-full min-w-[700px] border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800 bg-basalt-950 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <th scope="col" className="px-3 py-2">North Idaho Sub-Trail</th>
                        <th scope="col" className="px-3 py-2">Distance &amp; Profile</th>
                        <th scope="col" className="px-3 py-2">Type &amp; Direction</th>
                        <th scope="col" className="px-3 py-2">Access Rules &amp; Highlights</th>
                        <th scope="col" className="px-3 py-2 text-right">Map</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {NORTH_IDAHO_SUBTRAILS.map((sub) => (
                        <tr key={sub.id} className="align-top">
                          <th scope="row" className="px-3 py-2 font-bold text-white">
                            {sub.name}
                          </th>
                          <td className="px-3 py-2 text-slate-300">{sub.distanceAndProfile}</td>
                          <td className="px-3 py-2 text-slate-300">{sub.trailTypeAndDirection}</td>
                          <td className="px-3 py-2 text-slate-200">{sub.accessRulesAndHighlights}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => jumpToTrail(sub.trailId)}
                              className="min-h-[26px] rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/30"
                            >
                              Fly
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>

              {/* Progressive Disclosure <details> for Southwest & West Spokane Sub-Trails & Transects (5 rows) */}
              <details className="rounded-xl border border-slate-800 bg-basalt-900/70 p-3.5" open>
                <summary className="cursor-pointer select-none text-xs font-extrabold text-amber-300 hover:text-amber-200">
                  Southwest &amp; West Spokane Sub-Trail Rosters (CPT MP 365–342, Turnbull 10-Trail &amp; BLM Fishtrap)
                </summary>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Southwest and West Spokane sub-trail and transect specifications"
                  className="mt-3 overflow-x-auto rounded-lg border border-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <table className="w-full min-w-[700px] border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800 bg-basalt-950 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <th scope="col" className="px-3 py-2">Corridor / Sub-Trail Roster</th>
                        <th scope="col" className="px-3 py-2">Distance &amp; Surface Zones</th>
                        <th scope="col" className="px-3 py-2">Type &amp; Jurisdiction</th>
                        <th scope="col" className="px-3 py-2">2026 Access Rules &amp; Highlights</th>
                        <th scope="col" className="px-3 py-2 text-right">Map</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {SOUTHWEST_TRANSECTS_AND_SUBTRAILS.map((sub) => (
                        <tr key={sub.id} className="align-top">
                          <th scope="row" className="px-3 py-2 font-bold text-white">
                            {sub.name}
                          </th>
                          <td className="px-3 py-2 text-slate-300">{sub.distanceAndProfile}</td>
                          <td className="px-3 py-2 text-slate-300">{sub.trailTypeAndDirection}</td>
                          <td className="px-3 py-2 text-slate-200">{sub.accessRulesAndHighlights}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => jumpToTrail(sub.trailId)}
                              className="min-h-[26px] rounded border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/30"
                            >
                              Fly
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>

              {/* Progressive Disclosure <details> for South Hill -> Valley & I-90 Capital Projects (4 rows) */}
              <details className="rounded-xl border border-slate-800 bg-basalt-900/70 p-3.5" open>
                <summary className="cursor-pointer select-none text-xs font-extrabold text-teal-300 hover:text-teal-200">
                  South Hill, Camp Caro 9-Loop NRCA &amp; 2026–2030 I-90 / Valley Capital Projects
                </summary>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="South Hill, Camp Caro, and I-90 Spokane Valley sub-trails and capital projects"
                  className="mt-3 overflow-x-auto rounded-lg border border-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <table className="w-full min-w-[700px] border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800 bg-basalt-950 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <th scope="col" className="px-3 py-2">Corridor / Capital Project</th>
                        <th scope="col" className="px-3 py-2">Distance &amp; Profile</th>
                        <th scope="col" className="px-3 py-2">Allowed Uses &amp; Status</th>
                        <th scope="col" className="px-3 py-2">2026–2030 Rules &amp; Free Bypasses</th>
                        <th scope="col" className="px-3 py-2 text-right">Map</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {SOUTH_HILL_VALLEY_SUBTRAILS.map((sub) => (
                        <tr key={sub.id} className="align-top">
                          <th scope="row" className="px-3 py-2 font-bold text-white">
                            {sub.name}
                          </th>
                          <td className="px-3 py-2 text-slate-300">{sub.distanceAndProfile}</td>
                          <td className="px-3 py-2 text-slate-300">{sub.trailTypeAndDirection}</td>
                          <td className="px-3 py-2 text-slate-200">{sub.accessRulesAndHighlights}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => jumpToTrail(sub.trailId)}
                              className="min-h-[26px] rounded border border-teal-500/40 bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-200 hover:bg-teal-500/30"
                            >
                              Fly
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </section>
          )}

          {/* TAB 4: GEOGRAPHIC & JURISDICTIONAL BOUNDARIES */}
          {activeTab === 'boundaries' && (
            <section
              role="tabpanel"
              id="corridor-panel-boundaries"
              aria-labelledby="corridor-tab-boundaries"
              className="space-y-3"
            >
              <div className="rounded-xl border border-slate-800 bg-basalt-900/75 p-3.5 text-xs text-slate-300">
                <div className="flex items-center gap-1.5 font-extrabold text-white">
                  <ShieldAlert className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  WA vs. ID Cross-Border Rules &amp; Why ZIP Codes Cross 4 School Districts
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  Crossing the State Line at Gateway Regional Park (Exit 299) flips e-bike Class 2/3 allowances, dog rules, parking fees, and Inland Empire Paper permit exemptions — just as Spokane parcel lines split trails between Districts #81, #356, #362 &amp; #358.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-basalt-900/75 p-3.5">
                <h3 className="text-xs font-extrabold text-emerald-300">
                  WA vs. ID Cross-Border Rules: E-Bikes, Fees, Dogs &amp; IEP Permits
                </h3>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Washington versus Idaho trail rules comparison table"
                  className="mt-2.5 overflow-x-auto rounded-lg border border-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <table className="w-full min-w-[740px] border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800 bg-basalt-950 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <th scope="col" className="px-3 py-2">Rule Category</th>
                        <th scope="col" className="px-3 py-2">Washington Side</th>
                        <th scope="col" className="px-3 py-2">North Idaho Side</th>
                        <th scope="col" className="px-3 py-2">Practical Cross-Border Takeaway</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {CROSS_BORDER_COMPARISON_ROWS.map((row) => (
                        <tr key={row.id} className="align-top">
                          <th scope="row" className="px-3 py-2.5 font-bold text-white whitespace-nowrap">
                            {row.category}
                          </th>
                          <td className="px-3 py-2.5 text-slate-300">{row.washingtonPolicy}</td>
                          <td className="px-3 py-2.5 text-slate-300">{row.idahoPolicy}</td>
                          <td className="px-3 py-2.5 text-amber-200">{row.practicalTakeaway}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-basalt-900/75 p-3.5">
                <h3 className="text-xs font-extrabold text-amber-300">
                  Southwest Spokane Agency Splits: City, County, WA State Parks, USFWS Turnbull &amp; BLM
                </h3>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Southwest Spokane multi-agency trail rules comparison table"
                  className="mt-2.5 overflow-x-auto rounded-lg border border-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <table className="w-full min-w-[740px] border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-800 bg-basalt-950 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        <th scope="col" className="px-3 py-2">Rule Category</th>
                        <th scope="col" className="px-3 py-2">Municipal / Federal Free Policy</th>
                        <th scope="col" className="px-3 py-2">Restriction / Fee Exception</th>
                        <th scope="col" className="px-3 py-2">Practical West Plains Takeaway</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {SOUTHWEST_AGENCY_SPLITS.map((row) => (
                        <tr key={row.id} className="align-top">
                          <th scope="row" className="px-3 py-2.5 font-bold text-white whitespace-nowrap">
                            {row.category}
                          </th>
                          <td className="px-3 py-2.5 text-slate-300">{row.washingtonPolicy}</td>
                          <td className="px-3 py-2.5 text-slate-300">{row.idahoPolicy}</td>
                          <td className="px-3 py-2.5 text-amber-200">{row.practicalTakeaway}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="corridor-cq-grid-2 gap-3">
                {BOUNDARY_REALITIES.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-800 bg-basalt-900/75 p-3.5 space-y-2.5"
                  >
                    <div>
                      <h3 className="flex items-start gap-1.5 text-xs font-extrabold text-white">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" aria-hidden="true" />
                        <span>{item.title}</span>
                      </h3>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                        {item.summary}
                      </p>
                    </div>
                    {item.trailId && (
                      <div>
                        <button
                          type="button"
                          onClick={() => jumpToTrail(item.trailId)}
                          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 transition"
                        >
                          <Mountain className="h-3.5 w-3.5" aria-hidden="true" />
                          Inspect Area on 3D Map
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </dialog>
  );
};
