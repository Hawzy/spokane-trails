import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Compass,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { OriginLocation } from '../types/trails';
import { ADDRESS_PRESETS } from '../utils/geo';
import { filterLocalSpokanePlaces, searchSpokaneAddresses } from '../utils/telemetry';

interface AddressSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentOrigin: OriginLocation;
  onSelectOrigin: (origin: OriginLocation) => void;
  radiusMiles: number | null;
  onSelectRadius: (radius: number | null) => void;
}

const RADIUS_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Within 1 mi', value: 1 },
  { label: '3 mi', value: 3 },
  { label: '5 mi', value: 5 },
  { label: '15 mi', value: 15 },
  { label: 'All Spokane', value: null },
];

export const AddressSearchModal: React.FC<AddressSearchModalProps> = ({
  isOpen,
  onClose,
  currentOrigin,
  onSelectOrigin,
  radiusMiles,
  onSelectRadius,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const titleId = useId();
  const inputId = useId();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<OriginLocation[]>(ADDRESS_PRESETS);
  const [loading, setLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  // Sync native <dialog> showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 40);
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback for browsers without native closedby="any" support (per modern-web-guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCloseEvent = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleCloseEvent);

    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const handleBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isDialogContent) {
          dialog.close();
        }
      };
      dialog.addEventListener('click', handleBackdropClick);
      cleanupFallback = () => dialog.removeEventListener('click', handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener('close', handleCloseEvent);
      cleanupFallback?.();
    };
  }, [onClose]);

  // Instant local Spokane filtering + debounced 350ms Photon/Nominatim search
  useEffect(() => {
    let active = true;
    const instantLocal = filterLocalSpokanePlaces(query);
    if (instantLocal.length > 0) {
      setResults(instantLocal);
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      const matches = await searchSpokaneAddresses(query);
      if (active) {
        setResults(matches);
        setLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation unavailable — using Rocket Market South Hill');
      onSelectOrigin(ADDRESS_PRESETS[0]);
      onClose();
      return;
    }
    setGpsStatus('Acquiring GPS lock...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setGpsStatus(null);
        onSelectOrigin({
          label: 'My Current GPS Location',
          sublabel: `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°W`,
          lat: latitude,
          lng: longitude,
        });
        onClose();
      },
      () => {
        setGpsStatus('Using South Hill — Rocket Market default');
        onSelectOrigin(ADDRESS_PRESETS[0]);
        onClose();
      },
      { timeout: 5000 }
    );
  };

  // IME-safe Enter handler (per modern-web-guidance ime-safe-enter-submit)
  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
        return;
      }
      if (results.length > 0) {
        onSelectOrigin(results[0]);
        onClose();
      }
    }
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (results.length > 0) {
      onSelectOrigin(results[0]);
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      data-testid="address-search-dialog"
      className="w-full max-w-xl rounded-2xl border border-slate-700/80 bg-basalt-900/95 text-slate-100 shadow-2xl backdrop-blur-xl p-0 m-auto lg:ml-[468px] lg:mr-auto open:flex open:flex-col"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h2 id={titleId} className="text-base font-bold tracking-tight text-white">
              Start From Address — Spokane &amp; South Hill
            </h2>
            <p className="text-xs text-slate-400">
              Sort trails by proximity &amp; calculate exact drive, bike, or walk minutes
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="close-address-modal"
          onClick={onClose}
          aria-label="Close address search dialog"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-5 space-y-4 overflow-y-auto max-h-[80vh]">
        {/* Search Input Form */}
        <form onSubmit={handleFormSubmit} className="relative">
          <label htmlFor={inputId} className="sr-only">
            Enter a Spokane or Coeur d&apos;Alene street address, landmark, or neighborhood
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-basalt-950/90 px-3.5 py-2.5 focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-400/20">
            <Search className="h-4 w-4 text-amber-400 shrink-0" />
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              data-testid="address-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search Spokane address (e.g. 1301 E 43rd Ave, Manito, Perry St)..."
              className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="text-xs text-slate-400 hover:text-white px-1.5"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              data-testid="address-search-submit"
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-basalt-950 hover:bg-amber-400 transition shrink-0"
            >
              Set Pin
            </button>
          </div>
        </form>

        {/* Radius Filter Chips */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Search Radius Filter
            </span>
            <span className="text-xs text-amber-400 font-mono">
              {radiusMiles ? `Showing within ${radiusMiles} mi` : 'Showing all Spokane zones'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RADIUS_OPTIONS.map((opt) => {
              const active = radiusMiles === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  data-testid={`radius-chip-${opt.value ?? 'all'}`}
                  onClick={() => onSelectRadius(opt.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition border ${
                    active
                      ? 'bg-amber-500 text-basalt-950 border-amber-400 font-semibold shadow-sm'
                      : 'bg-basalt-800/80 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* GPS + Instant Spokane Presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Instant Spokane Starting Points
            </span>
            <button
              type="button"
              onClick={handleUseGps}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              Use My Current Location
            </button>
          </div>
          {gpsStatus && <p className="text-xs text-amber-300">{gpsStatus}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ADDRESS_PRESETS.map((preset) => {
              const isCurrent =
                Math.abs(currentOrigin.lat - preset.lat) < 0.001 &&
                Math.abs(currentOrigin.lng - preset.lng) < 0.001;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onSelectOrigin(preset);
                    onClose();
                  }}
                  className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    isCurrent
                      ? 'border-amber-400/70 bg-amber-500/15 text-white'
                      : 'border-slate-800 bg-basalt-800/60 text-slate-200 hover:border-slate-600 hover:bg-basalt-800'
                  }`}
                >
                  <Compass className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{preset.label}</div>
                    <div className="text-[11px] text-slate-400 truncate">{preset.sublabel}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Autocomplete Results List */}
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center justify-between">
            <span>{query ? 'Matching Spokane Locations' : 'Suggested South Hill & Metro Hubs'}</span>
            {loading && <span className="text-[11px] text-amber-400 animate-pulse">Searching Photon/OSM...</span>}
          </div>
          <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-basalt-950/60 overflow-hidden">
            {results.map((item, idx) => (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                data-testid={`address-result-${idx}`}
                onClick={() => {
                  onSelectOrigin(item);
                  onClose();
                }}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left hover:bg-slate-800/70 transition group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Navigation className="h-4 w-4 text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100 truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{item.sublabel}</div>
                  </div>
                </div>
                <span className="ml-2 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-amber-300 shrink-0">
                  {item.lat.toFixed(3)}, {item.lng.toFixed(3)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
};
