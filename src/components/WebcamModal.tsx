import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CloudSun,
  Compass,
  Crosshair,
  ExternalLink,
  Mountain,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Thermometer,
  X,
} from 'lucide-react';
import type { LiveTelemetry, TrailFeature, TrailheadMetadata, WebcamInfo } from '../types/trails';
import { lngLatToTileXY } from '../utils/geo';
import { fetchSpokaneTelemetry } from '../utils/telemetry';
import {
  buildWebcamActionLinks,
  deriveTrailheadStagingIntel,
  resolveAssociatedTrails,
} from '../utils/webcamHelpers';

interface WebcamModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailheads: TrailheadMetadata[];
  trails: TrailFeature[];
  initialTrailheadId?: string;
  onSelectTrailAndFly: (trailId: string) => void;
}

export const WebcamModal: React.FC<WebcamModalProps> = ({
  isOpen,
  onClose,
  trailheads,
  trails,
  initialTrailheadId,
  onSelectTrailAndFly,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  const allCameras = useMemo(() => {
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

  // Fallback for browsers without closedby="any" support (per modern-web-guidance `dialog` guide)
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
      const isOutside = (event: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (event: PointerEvent) => {
        pressedOutside = isOutside(event);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (pressedOutside && isOutside(event)) {
          dialog.close();
        }
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleCloseEvent);
      cleanupFallback?.();
    };
  }, [onClose]);

  const associatedTrails = useMemo(() => {
    if (!activeEntry) return [];
    return resolveAssociatedTrails(trails, activeEntry.trailhead.id, activeEntry.cam.title);
  }, [trails, activeEntry]);

  const actionLinks = useMemo(() => {
    if (!activeEntry) return null;
    return buildWebcamActionLinks(activeEntry.cam, activeEntry.trailhead);
  }, [activeEntry]);

  const stagingIntel = useMemo(() => {
    if (!activeEntry) return null;
    return deriveTrailheadStagingIntel(activeEntry.cam, activeEntry.trailhead, camTelemetry);
  }, [activeEntry, camTelemetry]);

  const camCoords = activeEntry
    ? activeEntry.cam.coordinates || activeEntry.trailhead.coordinates
    : ([-117.2721, 47.6004] as [number, number]);
  const centerTile = lngLatToTileXY(camCoords[0], camCoords[1], aerialZoom);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      data-testid="webcam-modal-dialog"
      className="isolated-panel w-full max-w-[740px] rounded-2xl border border-slate-700/80 bg-basalt-900/95 text-slate-100 shadow-2xl backdrop-blur-xl p-0 m-auto lg:ml-[458px] lg:mr-auto open:flex open:flex-col"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Camera className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 id={titleId} className="text-base font-bold tracking-tight text-white">
              Spokane Trailhead Aerial Recon &amp; Live Webcams
            </h1>
            <p className="text-xs text-slate-400">
              Aerial trailhead staging view, NWS hourly forecast, associated 3D trails &amp; agency camera feeds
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
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 max-h-[84vh] overflow-y-auto">
        {/* Left Camera Selector List */}
        <div className="md:col-span-5 space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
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
                    <Radio className="h-2.5 w-2.5 animate-pulse" aria-hidden="true" />
                    {cam.elevation_ft}&apos;
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                  {trailhead.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Live Aerial Viewfinder + Associated 3D Trails + NWS Sparkline + Agency Links */}
        {activeEntry && stagingIntel && actionLinks && (
          <div className="md:col-span-7 flex flex-col justify-between rounded-xl border border-slate-800 bg-basalt-950/90 p-3.5 space-y-3">
            <div className="space-y-2.5">
              {/* Real High-Res Trailhead Aerial Satellite Recon Mosaic */}
              <div className="relative overflow-hidden rounded-xl border border-slate-700/90 bg-basalt-900 h-40">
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
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-basalt-950/85 border border-emerald-400/50 px-2.5 py-0.5 text-emerald-300 font-semibold truncate max-w-[240px]">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                      {activeEntry.cam.provider.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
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
                    <div className="flex items-center justify-center h-9 w-9 rounded-full border border-amber-400/70 bg-amber-500/10">
                      <Crosshair className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-white drop-shadow truncate">
                        {activeEntry.cam.title}
                      </h2>
                      <p className="text-[11px] text-slate-200 drop-shadow truncate">
                        {activeEntry.trailhead.name} • {camCoords[1].toFixed(4)}°N, {camCoords[0].toFixed(4)}°W
                      </p>
                    </div>
                    {camTelemetry && (
                      <div className="rounded-lg bg-basalt-950/90 border border-slate-700 px-2.5 py-1 text-right font-mono shrink-0">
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

              {/* Associated Trails at This Trailhead — Direct 1-Click 3D Jump */}
              <div
                data-testid="webcam-associated-trails"
                className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Associated Trails at {activeEntry.trailhead.name.split(' (')[0]} ({associatedTrails.length})
                  </span>
                  <span className="text-[10px] text-amber-200/80 font-medium">
                    Click to inspect in 3D
                  </span>
                </div>

                {associatedTrails.length > 0 ? (
                  <div className="space-y-1 max-h-[124px] overflow-y-auto pr-0.5">
                    {associatedTrails.slice(0, 4).map((trail) => (
                      <button
                        key={trail.properties.id}
                        type="button"
                        data-testid={`webcam-fly-trail-${trail.properties.id}`}
                        onClick={() => onSelectTrailAndFly(trail.properties.id)}
                        className="w-full flex items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-basalt-950/90 px-2.5 py-1.5 text-left hover:border-amber-400/70 hover:bg-basalt-900 transition"
                      >
                        <div className="min-w-0 flex items-center gap-1.5">
                          {trail.properties.hero && (
                            <Sparkles className="h-3 w-3 text-amber-400 shrink-0" aria-hidden="true" />
                          )}
                          <span className="text-xs font-bold text-white truncate">
                            {trail.properties.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[10.5px] text-slate-300">
                            {trail.properties.length_mi} mi • +{trail.properties.elevation_gain_ft}&apos;
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-basalt-950">
                            <Compass className="h-2.5 w-2.5" aria-hidden="true" />
                            Fly 3D
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-300">
                    Loading regional trail connections for this hub…
                  </div>
                )}
              </div>

              {/* Real Verified Staging Feed Note & NWS Weather-Driven Tread Advisory */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div
                  data-testid="webcam-staging-intel-card"
                  className="rounded-lg border border-slate-800 bg-basalt-900/80 p-2.5 flex items-start gap-2"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">
                      Staging Feed &amp; Pass Rules
                    </div>
                    <div className="text-[11.5px] font-semibold text-slate-100 leading-snug">
                      {stagingIntel.cameraFeedNote}
                    </div>
                    <div className="text-[10.5px] text-emerald-300/95 truncate">
                      {stagingIntel.accessSummary}
                    </div>
                  </div>
                </div>
                <div
                  data-testid="webcam-surface-advisory-card"
                  className="rounded-lg border border-slate-800 bg-basalt-900/80 p-2.5 flex items-start gap-2"
                >
                  <Mountain className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">
                      NWS Weather &amp; Tread Advisory
                    </div>
                    <div className="text-[11.5px] font-semibold text-slate-200 leading-snug">
                      {stagingIntel.weatherSurfaceHint}
                    </div>
                  </div>
                </div>
              </div>

              {/* Live NWS 8-Period Temperature Trend Strip */}
              {camTelemetry && camTelemetry.hourly.length > 0 && (
                <div className="rounded-lg border border-slate-800 bg-basalt-900/60 p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                      <Thermometer className="h-3 w-3 text-amber-400" aria-hidden="true" />
                      NWS Trailhead Temp Trend
                    </span>
                    <span className="inline-flex items-center gap-1 text-sky-300">
                      <CloudSun className="h-3 w-3" aria-hidden="true" />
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
                  <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>{activeEntry.trailhead.rules.warning_badge}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <a
                href={actionLinks.primaryLink.href}
                data-testid="webcam-primary-feed-link"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-basalt-950 hover:bg-emerald-400 transition"
              >
                {actionLinks.primaryLink.label}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <div className="flex flex-wrap items-center gap-3">
                {actionLinks.secondaryLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-amber-300 transition"
                  >
                    {link.label}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};
