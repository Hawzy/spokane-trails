import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Camera,
  Car,
  CloudSun,
  Crosshair,
  ExternalLink,
  Mountain,
  Radio,
  ShieldAlert,
  Thermometer,
  X,
} from 'lucide-react';
import type { LiveTelemetry, TrailheadMetadata, WebcamInfo } from '../types/trails';
import { lngLatToTileXY } from '../utils/geo';
import { fetchSpokaneTelemetry } from '../utils/telemetry';

interface WebcamModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailheads: TrailheadMetadata[];
  initialTrailheadId?: string;
}

function estimateLotStatus(elevFt: number): {
  lotLabel: string;
  lotColor: string;
  surfaceLabel: string;
} {
  const hr = new Date().getHours();
  const isPeak = hr >= 9 && hr <= 16;
  if (elevFt >= 4500) {
    return {
      lotLabel: isPeak ? 'Moderate (~55% Full)' : 'Open Spaces (~20% Full)',
      lotColor: 'text-sky-300',
      surfaceLabel: 'Subalpine Frost / Early Snowline',
    };
  }
  return {
    lotLabel: isPeak ? 'Moderate (~45% Full)' : 'Light Traffic (~18% Full)',
    lotColor: 'text-emerald-300',
    surfaceLabel: 'Tacky Hero Dirt & Dry Pine Duff',
  };
}

export const WebcamModal: React.FC<WebcamModalProps> = ({
  isOpen,
  onClose,
  trailheads,
  initialTrailheadId,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  const allCameras = React.useMemo(() => {
    const list: { cam: WebcamInfo; trailhead: TrailheadMetadata }[] = [];
    for (const th of trailheads) {
      for (const cam of th.webcams || []) {
        list.push({ cam, trailhead: th });
      }
    }
    return list;
  }, [trailheads]);

  const [selectedCamId, setSelectedCamId] = useState<string>(() => {
    const match = allCameras.find((c) => c.trailhead.id === initialTrailheadId);
    return match?.cam.id || allCameras[0]?.cam.id || 'iller-creek-cam';
  });

  const [camTelemetry, setCamTelemetry] = useState<LiveTelemetry | null>(null);
  const [aerialZoom, setAerialZoom] = useState<16 | 17>(16);

  useEffect(() => {
    if (initialTrailheadId) {
      const match = allCameras.find((c) => c.trailhead.id === initialTrailheadId);
      if (match) setSelectedCamId(match.cam.id);
    }
  }, [initialTrailheadId, allCameras]);

  const activeEntry =
    allCameras.find((c) => c.cam.id === selectedCamId) || allCameras[0];

  // Fetch live NWS hourly sparkline for the active camera's exact coordinates & elevation
  useEffect(() => {
    if (!activeEntry || !isOpen) return;
    let active = true;
    const coords = activeEntry.cam.coordinates || activeEntry.trailhead.coordinates;
    fetchSpokaneTelemetry(coords[1], coords[0], activeEntry.cam.elevation_ft).then((data) => {
      if (active) setCamTelemetry(data);
    });
    return () => {
      active = false;
    };
  }, [activeEntry, isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Fallback for browsers without closedby="any" support (per modern-web-guidance)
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

  const camCoords = activeEntry
    ? activeEntry.cam.coordinates || activeEntry.trailhead.coordinates
    : ([-117.2721, 47.6004] as [number, number]);
  const centerTile = lngLatToTileXY(camCoords[0], camCoords[1], aerialZoom);
  const lotStatus = estimateLotStatus(activeEntry?.cam.elevation_ft || 2400);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      data-testid="webcam-modal-dialog"
      className="w-full max-w-[700px] rounded-2xl border border-slate-700/80 bg-basalt-900/95 text-slate-100 shadow-2xl backdrop-blur-xl p-0 m-auto lg:ml-[458px] lg:mr-auto open:flex open:flex-col"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <h2 id={titleId} className="text-base font-bold tracking-tight text-white">
              Spokane Trailhead Aerial Recon &amp; Live Webcams
            </h2>
            <p className="text-xs text-slate-400">
              Aerial trailhead staging view, NWS 12h forecast sparkline &amp; Spokane County camera feeds
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          data-testid="close-webcam-modal"
          aria-label="Close trailhead webcam modal"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 max-h-[82vh] overflow-y-auto">
        {/* Left Camera Selector List */}
        <div className="md:col-span-5 space-y-1.5 max-h-[430px] overflow-y-auto pr-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Spokane Trailhead Stations ({allCameras.length})
          </div>
          {allCameras.map(({ cam, trailhead }) => {
            const active = cam.id === activeEntry?.cam.id;
            return (
              <button
                key={cam.id}
                type="button"
                data-testid={`webcam-item-${cam.id}`}
                onClick={() => setSelectedCamId(cam.id)}
                className={`w-full rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-emerald-400/70 bg-emerald-500/15 text-white shadow-sm'
                    : 'border-slate-800 bg-basalt-800/50 text-slate-300 hover:border-slate-700 hover:bg-basalt-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate">{cam.title}</span>
                  <span className="inline-flex items-center gap-1 rounded bg-slate-900/90 px-1.5 py-0.5 text-[10px] font-mono text-emerald-400 shrink-0">
                    <Radio className="h-2.5 w-2.5 animate-pulse" />
                    {cam.elevation_ft}&apos;
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                  {trailhead.zone} • {cam.provider}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Live Aerial Viewfinder + NWS Hourly Sparkline + County Portal Link */}
        {activeEntry && (
          <div className="md:col-span-7 flex flex-col justify-between rounded-xl border border-slate-800 bg-basalt-950/90 p-3.5 space-y-3">
            <div className="space-y-3">
              {/* Real High-Res Trailhead Aerial Satellite Recon Mosaic */}
              <div className="relative overflow-hidden rounded-xl border border-slate-700/90 bg-basalt-900 h-44">
                <div className="grid grid-cols-3 grid-rows-2 w-[135%] h-[135%] -ml-[17%] -mt-[12%] opacity-90 contrast-110">
                  {[-1, 0, 1].map((dy) =>
                    [-1, 0, 1].slice(0, 3).map((dx) => {
                      if (dy === 1) return null;
                      const tx = centerTile.x + dx;
                      const ty = centerTile.y + dy;
                      return (
                        <img
                          key={`${aerialZoom}-${tx}-${ty}`}
                          src={`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${aerialZoom}/${ty}/${tx}`}
                          alt=""
                          className="w-full h-full object-cover select-none pointer-events-none"
                          loading="eager"
                        />
                      );
                    })
                  )}
                </div>

                {/* Tactical Recon HUD Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-basalt-950 via-basalt-950/25 to-basalt-950/55 p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-basalt-950/85 border border-emerald-400/50 px-2.5 py-0.5 text-emerald-300 font-semibold">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                      AERIAL STAGING RECON • {activeEntry.cam.id.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        data-testid="webcam-aerial-zoom-toggle"
                        onClick={() => setAerialZoom((z) => (z === 16 ? 17 : 16))}
                        className="rounded-md bg-basalt-950/90 border border-slate-600 px-2 py-0.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 font-semibold transition"
                      >
                        {aerialZoom === 16 ? '🔍 Lot Zoom 17x' : '🗺️ Approach 16x'}
                      </button>
                      <span className="rounded-md bg-basalt-950/85 border border-slate-700 px-2 py-0.5 text-amber-300 font-bold">
                        {activeEntry.cam.elevation_ft.toLocaleString()}&apos;
                      </span>
                    </div>
                  </div>

                  {/* Center Crosshair Reticle */}
                  <div className="flex items-center justify-center pointer-events-none">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full border border-amber-400/70 bg-amber-500/10">
                      <Crosshair className="h-5 w-5 text-amber-300" />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white drop-shadow">
                        {activeEntry.cam.title}
                      </h3>
                      <p className="text-[11px] text-slate-200 drop-shadow">
                        {camCoords[1].toFixed(4)}°N, {camCoords[0].toFixed(4)}°W
                      </p>
                    </div>
                    {camTelemetry && (
                      <div className="rounded-lg bg-basalt-950/90 border border-slate-700 px-2.5 py-1 text-right font-mono">
                        <div className="text-xs font-bold text-white">
                          {camTelemetry.tempF}°F • {camTelemetry.windMph}
                        </div>
                        <div className="text-[10px] text-emerald-300">
                          AQI {camTelemetry.usAqi} ({camTelemetry.aqiLabel})
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Parking Lot Estimate & Surface Condition Bento */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-slate-800 bg-basalt-900/80 p-2.5 flex items-start gap-2">
                  <Car className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Est. Lot Activity</div>
                    <div className={`font-semibold ${lotStatus.lotColor}`}>
                      {lotStatus.lotLabel}
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-basalt-900/80 p-2.5 flex items-start gap-2">
                  <Mountain className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Surface Outlook</div>
                    <div className="font-semibold text-slate-200">{lotStatus.surfaceLabel}</div>
                  </div>
                </div>
              </div>

              {/* Live NWS 8-Period Temperature Trend Strip */}
              {camTelemetry && camTelemetry.hourly.length > 0 && (
                <div className="rounded-lg border border-slate-800 bg-basalt-900/60 p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                      <Thermometer className="h-3 w-3 text-amber-400" />
                      NWS Trailhead Temp Trend
                    </span>
                    <span className="inline-flex items-center gap-1 text-sky-300">
                      <CloudSun className="h-3 w-3" />
                      {camTelemetry.shortForecast}
                    </span>
                  </div>
                  <div className="grid grid-cols-8 gap-1 text-center font-mono">
                    {camTelemetry.hourly.map((h, i) => (
                      <div
                        key={`${h.hourLabel}-${i}`}
                        className="rounded bg-basalt-950/90 py-1 px-0.5 border border-slate-800/80"
                      >
                        <div className="text-[9px] text-slate-400 truncate">{h.hourLabel}</div>
                        <div className="text-[11px] font-bold text-amber-300">{h.tempF}°</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeEntry.trailhead.rules.warning_badge && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                  <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>{activeEntry.trailhead.rules.warning_badge}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <a
                href={activeEntry.cam.page_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-basalt-950 hover:bg-emerald-400 transition"
              >
                Open Official County Live Cam
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-amber-300 transition"
              >
                Spokane County Cams Portal
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};
