import React, { useMemo, useState } from 'react';
import { Activity, MapPin } from 'lucide-react';
import type { ElevationProfilePoint, TrailFeature } from '../types/trails';
import { buildElevationProfile, getSlopeGradeColor } from '../utils/geo';

interface ElevationProfileChartProps {
  trail: TrailFeature;
  onHoverPoint: (pt: ElevationProfilePoint | null) => void;
  onFocusWaypoint?: (pt: ElevationProfilePoint) => void;
  externalActiveIndex?: number | null;
}

export const ElevationProfileChart: React.FC<ElevationProfileChartProps> = ({
  trail,
  onHoverPoint,
  onFocusWaypoint,
  externalActiveIndex = null,
}) => {
  const points = useMemo(() => buildElevationProfile(trail), [trail]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (points.length < 2) return null;

  const minElev = Math.min(...points.map((p) => p.elevationFt));
  const maxElev = Math.max(...points.map((p) => p.elevationFt));
  const elevSpan = Math.max(40, maxElev - minElev);
  const maxDist = Math.max(0.1, points[points.length - 1].distanceMi);

  const width = 460;
  const height = 114;
  const padLeft = 36;
  const padRight = 12;
  const padTop = 14;
  const padBottom = 18;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const toX = (distMi: number) => padLeft + (distMi / maxDist) * plotW;
  const toY = (elevFt: number) => padTop + plotH - ((elevFt - minElev) / elevSpan) * plotH;

  const lineCoords = points.map(
    (p) => `${toX(p.distanceMi).toFixed(1)},${toY(p.elevationFt).toFixed(1)}`
  );
  const areaPath = `M ${lineCoords.join(' L ')} L ${toX(maxDist).toFixed(1)},${
    padTop + plotH
  } L ${padLeft},${padTop + plotH} Z`;

  const resolvedIdx =
    externalActiveIndex !== null && points[externalActiveIndex]
      ? externalActiveIndex
      : hoveredIdx !== null && points[hoveredIdx]
      ? hoveredIdx
      : Math.floor(points.length * 0.48);

  const activePoint = points[resolvedIdx];
  const waypoints = trail.properties.waypoints || [];

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(padLeft, Math.min(width - padRight, relX));
    const targetDist = ((clampedX - padLeft) / plotW) * maxDist;

    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < points.length; i++) {
      const diff = Math.abs(points[i].distanceMi - targetDist);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    setHoveredIdx(bestIdx);
    onHoverPoint(points[bestIdx]);
  };

  const handlePointerLeave = () => {
    setHoveredIdx(null);
    onHoverPoint(null);
  };

  const gradeAbs = Math.abs(activePoint.gradePct);
  const gradeColor =
    gradeAbs >= 13
      ? 'text-rose-400'
      : gradeAbs >= 6
      ? 'text-amber-300'
      : 'text-emerald-400';

  return (
    <div
      data-testid="elevation-profile-card"
      className="rounded-xl border border-slate-700/80 bg-basalt-950/95 p-2.5 space-y-1.5 shadow-inner"
    >
      {/* Header + Live Scrubber Readout */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
          <Activity className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span>Slope-Grade 3D Profile</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className="text-slate-400">{activePoint.distanceMi.toFixed(2)} mi</span>
          <span className="text-white font-bold">{activePoint.elevationFt.toLocaleString()}&apos;</span>
          <span className={`font-bold ${gradeColor}`}>
            {activePoint.gradePct > 0 ? `+${activePoint.gradePct}%` : `${activePoint.gradePct}%`}
          </span>
        </div>
      </div>

      {/* Accessible Slope-Grade Legend (Text + Shape + Color) */}
      <div className="flex items-center justify-between text-[10px] text-slate-400 px-0.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>&lt;6% Cruiser</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-amber-400" />
            <span>6–13% Moderate</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rotate-45 bg-rose-500" />
            <span>13%+ Steep Chute</span>
          </span>
        </div>
        <span className="font-mono text-slate-400">
          {minElev.toLocaleString()}&apos;–{maxElev.toLocaleString()}&apos;
        </span>
      </div>

      {/* Interactive Slope-Colored SVG Profile */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        data-testid="elevation-profile-svg"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="w-full h-28 cursor-crosshair select-none touch-none"
        role="img"
        aria-label={`Interactive slope-colored elevation profile for ${trail.properties.name}`}
      >
        <defs>
          <linearGradient id="elevAreaV2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#10b981" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#090d11" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal Reference Grid */}
        {[0, 0.5, 1].map((t) => {
          const y = padTop + t * plotH;
          const val = Math.round(maxElev - t * elevSpan);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#1e293b"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={padLeft - 4}
                y={y + 3}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                {val}&apos;
              </text>
            </g>
          );
        })}

        {/* Subtle Topographic Area Fill */}
        <path d={areaPath} fill="url(#elevAreaV2)" />

        {/* FATMAP-Style Per-Segment Slope-Grade Colored Ribbon */}
        {points.map((pt, i) => {
          if (i === 0) return null;
          const prev = points[i - 1];
          const stroke = getSlopeGradeColor(pt.gradePct);
          return (
            <line
              key={i}
              x1={toX(prev.distanceMi)}
              y1={toY(prev.elevationFt)}
              x2={toX(pt.distanceMi)}
              y2={toY(pt.elevationFt)}
              stroke={stroke}
              strokeWidth="3"
              strokeLinecap="round"
            />
          );
        })}

        {/* Waypoint Markers Along the Curve */}
        {waypoints.map((wp) => {
          const pt = points[Math.min(points.length - 1, wp.vertexIndex)] || points[0];
          const cx = toX(pt.distanceMi);
          const cy = toY(pt.elevationFt);
          return (
            <g key={wp.id}>
              <circle
                cx={cx}
                cy={cy}
                r="3.8"
                fill="#090d11"
                stroke="#fde047"
                strokeWidth="1.8"
              />
            </g>
          );
        })}

        {/* Active Scrubber / Fly-Through Crosshair & Glowing Puck */}
        <line
          x1={toX(activePoint.distanceMi)}
          y1={padTop}
          x2={toX(activePoint.distanceMi)}
          y2={padTop + plotH}
          stroke="#fde047"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
        <circle
          cx={toX(activePoint.distanceMi)}
          cy={toY(activePoint.elevationFt)}
          r="5.5"
          fill={getSlopeGradeColor(activePoint.gradePct)}
          stroke="#ffffff"
          strokeWidth="2.2"
        />

        {/* Distance Axis Labels */}
        <text
          x={padLeft}
          y={height - 3}
          fill="#64748b"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          0.0 mi
        </text>
        <text
          x={padLeft + plotW / 2}
          y={height - 3}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Scrub or click waypoints below
        </text>
        <text
          x={width - padRight}
          y={height - 3}
          textAnchor="end"
          fill="#64748b"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          {maxDist.toFixed(2)} mi
        </text>
      </svg>

      {/* Interactive Trail Feature Waypoint Chips (e.g., 85 Box-Steps, Manito Rim, Creek Bench) */}
      {waypoints.length > 0 && (
        <div
          data-testid="trail-waypoints-strip"
          className="flex items-center gap-1.5 overflow-x-auto pt-0.5 pb-0.5"
        >
          {waypoints.map((wp) => {
            const pt = points[Math.min(points.length - 1, wp.vertexIndex)] || points[0];
            const isNear = Math.abs(resolvedIdx - wp.vertexIndex) <= 3;
            return (
              <button
                key={wp.id}
                type="button"
                title={`${wp.label} — ${wp.detail}`}
                onMouseEnter={() => {
                  setHoveredIdx(pt.index);
                  onHoverPoint(pt);
                }}
                onClick={() => {
                  setHoveredIdx(pt.index);
                  onHoverPoint(pt);
                  onFocusWaypoint?.(pt);
                }}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-semibold transition ${
                  isNear
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-800 bg-basalt-900/90 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                <MapPin className="h-2.5 w-2.5 text-amber-400 shrink-0" />
                <span>{wp.shortLabel}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
