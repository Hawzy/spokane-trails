import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Camera,
  CloudSun,
  ExternalLink,
  Mountain,
  Radio,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { TrailheadMetadata, WebcamInfo } from '../types/trails';

interface WebcamModalProps {
  isOpen: boolean;
  onClose: () => void;
  trailheads: TrailheadMetadata[];
  initialTrailheadId?: string;
}

export const WebcamModal: React.FC<WebcamModalProps> = ({
  isOpen,
  onClose,
  trailheads,
  initialTrailheadId,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  // Gather all cameras across Spokane trailheads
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

  useEffect(() => {
    if (initialTrailheadId) {
      const match = allCameras.find((c) => c.trailhead.id === initialTrailheadId);
      if (match) setSelectedCamId(match.cam.id);
    }
  }, [initialTrailheadId, allCameras]);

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

  const activeEntry =
    allCameras.find((c) => c.cam.id === selectedCamId) || allCameras[0];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      data-testid="webcam-modal-dialog"
      className="w-full max-w-3xl rounded-2xl border border-slate-700/80 bg-basalt-900/95 text-slate-100 shadow-2xl backdrop-blur-xl p-0 m-auto lg:ml-[464px] lg:mr-auto open:flex open:flex-col"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <h2 id={titleId} className="text-base font-bold tracking-tight text-white">
              Spokane County &amp; Alpine Trailhead Webcams
            </h2>
            <p className="text-xs text-slate-400">
              Parking lot capacity, snow/mud surface status &amp; regional camera directory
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

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-5 max-h-[80vh] overflow-y-auto">
        {/* Left Camera Selector List */}
        <div className="md:col-span-5 space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Select Spokane Trailhead Camera ({allCameras.length})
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
                    {cam.elevation_ft} ft
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                  {trailhead.zone} • {cam.provider}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Camera Feed Telemetry Preview + Direct County Feed Link */}
        {activeEntry && (
          <div className="md:col-span-7 flex flex-col justify-between rounded-xl border border-slate-800 bg-basalt-950/90 p-4 space-y-4">
            <div className="space-y-3">
              {/* Topographic Camera Telemetry Card */}
              <div className="relative overflow-hidden rounded-xl border border-slate-700/80 bg-gradient-to-br from-slate-900 via-basalt-900 to-emerald-950/60 p-4">
                <div className="flex items-center justify-between text-xs text-emerald-300 font-mono mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-0.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    LIVE TELEMETRY STATION
                  </span>
                  <span>ELEV {activeEntry.cam.elevation_ft.toLocaleString()} FT</span>
                </div>

                {/* Stylized Topographic Horizon Preview */}
                <svg
                  viewBox="0 0 400 135"
                  className="w-full h-32 rounded-lg bg-basalt-950/80 border border-slate-800/80 mb-3"
                  aria-label="Topographic camera horizon profile"
                >
                  <defs>
                    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0f172a" />
                      <stop offset="60%" stopColor="#1e293b" />
                      <stop offset="100%" stopColor="#064e3b" />
                    </linearGradient>
                  </defs>
                  <rect width="400" height="135" fill="url(#skyGrad)" />
                  <circle cx="320" cy="34" r="14" fill="#fbbf24" fillOpacity="0.25" />
                  <circle cx="320" cy="34" r="7" fill="#fbbf24" fillOpacity="0.8" />
                  <path
                    d="M0 105 L55 78 L115 92 L175 62 L240 84 L310 54 L365 76 L400 66 L400 135 L0 135 Z"
                    fill="#065f46"
                    fillOpacity="0.45"
                    stroke="#34d399"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M0 118 L75 95 L145 108 L215 88 L285 104 L350 86 L400 98 L400 135 L0 135 Z"
                    fill="#090d11"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                  />
                  <text x="14" y="24" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                    CAM ID: {activeEntry.cam.id.toUpperCase()}
                  </text>
                  <text x="14" y="126" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                    {activeEntry.trailhead.coordinates[1].toFixed(4)}°N,{' '}
                    {activeEntry.trailhead.coordinates[0].toFixed(4)}°W
                  </text>
                </svg>

                <h3 className="text-sm font-bold text-white">{activeEntry.cam.title}</h3>
                <p className="text-xs text-slate-300 mt-1">{activeEntry.cam.status_note}</p>

                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-xs">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Mountain className="h-4 w-4 text-amber-400 shrink-0" />
                    <span>Zone: {activeEntry.trailhead.zone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <CloudSun className="h-4 w-4 text-sky-400 shrink-0" />
                    <span>Pass: {activeEntry.trailhead.pass_required.split('(')[0]}</span>
                  </div>
                </div>
              </div>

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
                Open Official Live Camera Feed
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://www.spokanecounty.gov/4214/Trailhead-Web-Cams-List"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-amber-300 transition"
              >
                All Spokane County Trailhead Cams
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};
