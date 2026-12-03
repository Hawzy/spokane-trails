import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Compass, MapPin, Search, Sparkles, X } from 'lucide-react';
import type { TrailFeature, TrailheadMetadata } from '../types/trails';
import {
  filterAndSortHubTrails,
  groupTrailheadsByZone,
  stepTrailSelection,
  type HubSortMode,
} from '../utils/hubTrails';
import type { NetworkLoadStatus } from '../utils/trailHydration';

export interface HubTrailsPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  activeTrailheadId: string;
  selectedTrailId: string;
  trailheads: TrailheadMetadata[];
  trails: TrailFeature[];
  networkStatus: NetworkLoadStatus;
  onSelectSiblingTrail: (trailId: string) => void;
  onSelectHubTrailhead: (trailheadId: string) => void;
  onRequireFullNetwork?: () => void;
}

export const HubTrailsPalette: React.FC<HubTrailsPaletteProps> = ({
  isOpen,
  onClose,
  activeTrailheadId,
  selectedTrailId,
  trailheads,
  trails,
  networkStatus,
  onSelectSiblingTrail,
  onSelectHubTrailhead,
  onRequireFullNetwork,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  const selectId = useId();

  const [onlyFeatured, setOnlyFeatured] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<HubSortMode>('featured');
  const [query, setQuery] = useState<string>('');

  // Reset search query whenever active trailhead changes (Review Focus #4)
  useEffect(() => {
    setQuery('');
  }, [activeTrailheadId]);

  // Open/close non-modal top-layer popover (with dialog.show() fallback)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const supportsPopover =
      typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

    if (supportsPopover) {
      const popDialog = dialog as HTMLDialogElement & {
        showPopover: () => void;
        hidePopover: () => void;
      };
      const currentlyOpen = dialog.matches(':popover-open');
      if (isOpen && !currentlyOpen) {
        popDialog.showPopover();
      } else if (!isOpen && currentlyOpen) {
        popDialog.hidePopover();
      }
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.show();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const zoneGroups = useMemo(
    () => groupTrailheadsByZone(trailheads, trails),
    [trailheads, trails]
  );

  const activeHub = useMemo(
    () => trailheads.find((th) => th.id === activeTrailheadId) || trailheads[0] || null,
    [trailheads, activeTrailheadId]
  );

  const { items, totalAtHub, featuredAtHub, effectiveOnlyFeatured } = useMemo(
    () =>
      filterAndSortHubTrails({
        trails,
        trailheadId: activeHub?.id || activeTrailheadId,
        onlyFeatured,
        sortBy,
        query,
      }),
    [trails, activeHub, activeTrailheadId, onlyFeatured, sortBy, query]
  );

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const targetTag = (e.target as HTMLElement)?.tagName;
    if (targetTag === 'INPUT' || targetTag === 'SELECT') return;

    e.preventDefault();
    const ids = items.map((t) => t.properties.id);
    const delta: 1 | -1 = e.key === 'ArrowDown' ? 1 : -1;
    const nextId = stepTrailSelection(ids, selectedTrailId, delta);
    if (!nextId) return;

    onSelectSiblingTrail(nextId);
    requestAnimationFrame(() => {
      const btn = listRef.current?.querySelector<HTMLButtonElement>(
        `button[data-trail-id="${CSS.escape(nextId)}"]`
      );
      btn?.focus();
      btn?.scrollIntoView({ block: 'nearest' });
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ popover: 'manual' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      data-testid="hub-trails-palette"
      className="isolated-panel hub-trails-popover fixed inset-x-3 bottom-[calc(120px+env(safe-area-inset-bottom,0px))] top-auto w-auto max-w-[calc(100vw-1.5rem)] lg:inset-auto lg:max-w-none lg:left-[456px] lg:top-[72px] lg:w-[324px] max-h-[46dvh] lg:max-h-[calc(100dvh-96px)] [@media(max-height:520px)]:bottom-2 [@media(max-height:520px)]:top-20 [@media(max-height:520px)]:max-h-none [@media(max-height:520px)]:overflow-y-auto z-30 m-0 rounded-2xl border border-slate-700/85 bg-basalt-900/95 p-0 text-slate-100 shadow-2xl backdrop-blur-xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 bg-basalt-950/85 px-3.5 py-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 shrink-0">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 id={titleId} className="text-xs font-extrabold tracking-tight text-white truncate">
              Hub Trails ({totalAtHub})
            </h2>
            <p className="text-[10px] text-slate-400 truncate">
              Click or ↑/↓ to compare live in 3D
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="close-hub-trails-palette"
          onClick={onClose}
          aria-label="Close Hub Trails selector"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-basalt-900 text-slate-400 hover:border-slate-600 hover:text-white transition shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Controls: 38-Hub Switcher + Scope + Sort + Optional Filter */}
      <div className="space-y-2 border-b border-slate-800/80 px-3 py-2.5 shrink-0">
        <div className="space-y-1 min-w-0">
          <label
            htmlFor={selectId}
            className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300/90"
          >
            <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Trailhead Hub</span>
          </label>
          <select
            id={selectId}
            data-testid="hub-trails-select"
            value={activeHub?.id || activeTrailheadId}
            onChange={(e) => {
              setQuery('');
              onSelectHubTrailhead(e.target.value);
            }}
            className="w-full min-w-0 max-w-full rounded-lg border border-slate-700 bg-basalt-950 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
          >
            {zoneGroups.map((group) => (
              <optgroup key={group.zone} label={group.zone}>
                {group.hubs.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.name} ({hub.totalCount})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Scope + Sort Row */}
        <div className="flex items-center justify-between gap-1.5 text-[10.5px]">
          <div
            className="inline-flex rounded-lg border border-slate-800 bg-basalt-950 p-0.5"
            role="group"
            aria-label="Filter hub routes"
          >
            <button
              type="button"
              data-testid="hub-scope-all"
              aria-pressed={!effectiveOnlyFeatured}
              onClick={() => setOnlyFeatured(false)}
              className={`rounded-md px-2 py-0.5 font-bold transition ${
                !effectiveOnlyFeatured
                  ? 'bg-amber-400 text-basalt-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              All ({totalAtHub})
            </button>
            <button
              type="button"
              data-testid="hub-scope-featured"
              disabled={featuredAtHub === 0}
              aria-pressed={effectiveOnlyFeatured}
              onClick={() => setOnlyFeatured(true)}
              className={`inline-flex items-center gap-0.5 rounded-md px-2 py-0.5 font-bold transition ${
                effectiveOnlyFeatured
                  ? 'bg-amber-400 text-basalt-950'
                  : featuredAtHub === 0
                  ? 'text-slate-600 cursor-not-allowed'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Featured ({featuredAtHub})</span>
            </button>
          </div>

          <div
            className="inline-flex rounded-lg border border-slate-800 bg-basalt-950 p-0.5"
            role="group"
            aria-label="Sort hub routes"
          >
            {(
              [
                ['featured', 'Top'],
                ['short', 'Short'],
                ['climb', 'Climb'],
              ] as Array<[HubSortMode, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                data-testid={`hub-sort-${mode}`}
                aria-pressed={sortBy === mode}
                onClick={() => setSortBy(mode)}
                className={`rounded-md px-1.5 py-0.5 font-semibold transition ${
                  sortBy === mode
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Input for Large Hubs (e.g., Rocket Gulch 52 routes) */}
        {totalAtHub > 6 && (
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              data-testid="hub-trails-filter-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${totalAtHub} trails at this hub…`}
              aria-label="Filter trails at active trailhead"
              className="w-full rounded-lg border border-slate-800 bg-basalt-950 pl-8 pr-2.5 py-1 text-xs text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Scrollable Sibling Trail List */}
      <div
        ref={listRef}
        data-testid="hub-trails-list"
        onKeyDown={handleListKeyDown}
        className="flex-1 min-h-[110px] overflow-y-auto p-2.5 space-y-1"
      >
        {networkStatus === 'loading' && (
          <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-[11px] text-sky-200">
            Loading full regional trail network…
          </div>
        )}

        {networkStatus === 'error' && (
          <div
            data-testid="hub-trails-network-error"
            className="flex items-center justify-between gap-2 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-2 text-[11px] text-rose-200"
          >
            <span>Regional trail network failed to load.</span>
            {onRequireFullNetwork && (
              <button
                type="button"
                data-testid="hub-trails-network-retry"
                onClick={onRequireFullNetwork}
                className="rounded-md border border-rose-400/60 bg-rose-500/25 px-2 py-0.5 font-bold text-white hover:bg-rose-500/40 transition shrink-0"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {items.map((trail) => {
          const isSelected = trail.properties.id === selectedTrailId;
          const diff = trail.properties.difficulty;
          const diffDot =
            diff === 'Easy'
              ? 'bg-emerald-400'
              : diff === 'Moderate'
              ? 'bg-sky-400'
              : 'bg-amber-400';

          return (
            <button
              key={trail.properties.id}
              type="button"
              data-testid={`hub-trail-item-${trail.properties.id}`}
              data-trail-id={trail.properties.id}
              aria-current={isSelected ? 'true' : undefined}
              onClick={() => onSelectSiblingTrail(trail.properties.id)}
              className={`w-full rounded-xl border px-2.5 py-2 text-left transition ${
                isSelected
                  ? 'border-amber-400 bg-amber-500/20 text-white shadow-sm'
                  : 'border-slate-800/90 bg-basalt-950/80 text-slate-200 hover:border-slate-600 hover:bg-basalt-800/75'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${diffDot}`} aria-hidden="true" />
                  {trail.properties.hero && (
                    <Sparkles className="h-3 w-3 text-amber-400 shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-xs font-bold truncate">{trail.properties.name}</span>
                </div>
                {isSelected && (
                  <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase text-basalt-950 shrink-0">
                    Active
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2 text-[10.5px] text-slate-400 pl-3.5">
                <span className="truncate">{trail.properties.surface}</span>
                <span className="font-mono text-slate-300 shrink-0">
                  {trail.properties.length_mi} mi • +{trail.properties.elevation_gain_ft}&apos;
                </span>
              </div>
            </button>
          );
        })}

        {items.length === 0 && networkStatus !== 'loading' && networkStatus !== 'error' && (
          <div className="rounded-lg border border-slate-800 bg-basalt-950/70 px-3 py-4 text-center text-xs text-slate-400">
            {query.trim()
              ? `No routes match \u201c${query.trim()}\u201d at this trailhead.`
              : 'No routes available at this trailhead.'}
          </div>
        )}
      </div>
    </dialog>
  );
};
