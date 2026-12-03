import React, { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { Activity, MapPin } from 'lucide-react';
import type { ElevationProfilePoint, TrailFeature, TrailWaypoint } from '../types/trails';
import { buildElevationProfile, getSlopeGradeColor } from '../utils/geo';
import { buildGroupedSlopePaths, hoverProfileStore } from '../utils/hoverStore';

interface ElevationProfileChartProps {
  trail: TrailFeature;
  onFocusWaypoint?: (pt: ElevationProfilePoint) => void;
}

const WIDTH = 460;
const HEIGHT = 114;
const PAD_LEFT = 36;
const PAD_RIGHT = 12;
const PAD_TOP = 14;
const PAD_BOTTOM = 18;
const PLOT_W = WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_H = HEIGHT - PAD_TOP - PAD_BOTTOM;

interface StaticProfileBackdropProps {
  points: readonly ElevationProfilePoint[];
  waypoints: readonly TrailWaypoint[];
  minElev: number;
  maxElev: number;
  elevSpan: number;
  maxDist: number;
}

const StaticProfileBackdrop = React.memo<StaticProfileBackdropProps>(
  ({ points, waypoints, minElev, maxElev, elevSpan, maxDist }) => {
    const toX = (distMi: number) => PAD_LEFT + (distMi / maxDist) * PLOT_W;
    const toY = (elevFt: number) => PAD_TOP + PLOT_H - ((elevFt - minElev) / elevSpan) * PLOT_H;

    const { areaPath, slopePaths } = useMemo(() => {
      const lineCoords = points.map(
        (p) => `${toX(p.distanceMi).toFixed(1)},${toY(p.elevationFt).toFixed(1)}`
      );
      const area = `M ${lineCoords.join(' L ')} L ${toX(maxDist).toFixed(1)},${
        PAD_TOP + PLOT_H
      } L ${PAD_LEFT},${PAD_TOP + PLOT_H} Z`;
      const grouped = buildGroupedSlopePaths(points, toX, toY);
      return { areaPath: area, slopePaths: grouped };
    }, [points, minElev, elevSpan, maxDist]);

    return (
      <>
        <defs>
          <linearGradient id="elevAreaV2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#10b981" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#090d11" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal Reference Grid */}
        {[0, 0.5, 1].map((t) => {
          const y = PAD_TOP + t * PLOT_H;
          const val = Math.round(maxElev - t * elevSpan);
          return (
            <g key={t}>
              <line
                x1={PAD_LEFT}
                y1={y}
                x2={WIDTH - PAD_RIGHT}
                y2={y}
                stroke="#1e293b"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x={PAD_LEFT - 4}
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

        {/* Grouped Slope-Grade Colored Paths (<= 3 <path> nodes instead of ~160 <line> nodes) */}
        {slopePaths.map((group) => (
          <path
            key={group.stroke}
            d={group.d}
            fill="none"
            stroke={group.stroke}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}

        {/* Waypoint Markers Along the Curve */}
        {waypoints.map((wp) => {
          const pt = points[Math.min(points.length - 1, wp.vertexIndex)] || points[0];
          const cx = toX(pt.distanceMi);
          const cy = toY(pt.elevationFt);
          return (
            <circle
              key={wp.id}
              cx={cx}
              cy={cy}
              r="3.8"
              fill="#090d11"
              stroke="#fde047"
              strokeWidth="1.8"
            />
          );
        })}

        {/* Distance Axis Labels */}
        <text
          x={PAD_LEFT}
          y={HEIGHT - 3}
          fill="#64748b"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          0.0 mi
        </text>
        <text
          x={PAD_LEFT + PLOT_W / 2}
          y={HEIGHT - 3}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          Scrub or click waypoints below
        </text>
        <text
          x={WIDTH - PAD_RIGHT}
          y={HEIGHT - 3}
          textAnchor="end"
          fill="#64748b"
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          {maxDist.toFixed(2)} mi
        </text>
      </>
    );
  }
);

StaticProfileBackdrop.displayName = 'StaticProfileBackdrop';

function findClosestProfileIndex(points: readonly ElevationProfilePoint[], targetDist: number): number {
  let lo = 0;
  let hi = points.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid].distanceMi < targetDist) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  if (lo > 0) {
    const prevDiff = Math.abs(points[lo - 1].distanceMi - targetDist);
    const currDiff = Math.abs(points[lo].distanceMi - targetDist);
    if (prevDiff <= currDiff) return lo - 1;
  }
  return lo;
}

export const ElevationProfileChart: React.FC<ElevationProfileChartProps> = React.memo(
  ({ trail, onFocusWaypoint }) => {
    const points = useMemo(() => buildElevationProfile(trail), [trail]);
    const externalPoint = useSyncExternalStore(
      hoverProfileStore.subscribe,
      hoverProfileStore.getSnapshot
    );
    const svgRectRef = useRef<DOMRect | null>(null);

    useEffect(() => {
      svgRectRef.current = null;
      const clearRect = () => {
        svgRectRef.current = null;
      };
      window.addEventListener('resize', clearRect, { passive: true });
      return () => window.removeEventListener('resize', clearRect);
    }, [trail]);

    const bounds = useMemo(() => {
      if (points.length < 2) {
        return { minElev: 0, maxElev: 100, elevSpan: 100, maxDist: 1 };
      }
      let minElev = Infinity;
      let maxElev = -Infinity;
      for (const p of points) {
        if (p.elevationFt < minElev) minElev = p.elevationFt;
        if (p.elevationFt > maxElev) maxElev = p.elevationFt;
      }
      return {
        minElev,
        maxElev,
        elevSpan: Math.max(40, maxElev - minElev),
        maxDist: Math.max(0.1, points[points.length - 1].distanceMi),
      };
    }, [points]);

    const handlePointerEnter = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
      svgRectRef.current = e.currentTarget.getBoundingClientRect();
    }, []);

    const handlePointerMove = useCallback(
      (e: React.PointerEvent<SVGSVGElement>) => {
        if (points.length < 2) return;
        const rect =
          svgRectRef.current ?? (svgRectRef.current = e.currentTarget.getBoundingClientRect());
        if (rect.width <= 0) return;
        const relX = ((e.clientX - rect.left) / rect.width) * WIDTH;
        const clampedX = Math.max(PAD_LEFT, Math.min(WIDTH - PAD_RIGHT, relX));
        const targetDist = ((clampedX - PAD_LEFT) / PLOT_W) * bounds.maxDist;
        const bestIdx = findClosestProfileIndex(points, targetDist);
        hoverProfileStore.setPoint(points[bestIdx]);
      },
      [points, bounds.maxDist]
    );

    const handlePointerLeave = useCallback(() => {
      hoverProfileStore.setPoint(null);
    }, []);

    if (points.length < 2) return null;

    const { minElev, maxElev, elevSpan, maxDist } = bounds;
    const defaultIdx = Math.floor(points.length * 0.48);
    const activePoint = externalPoint ?? points[defaultIdx];
    const resolvedIdx = externalPoint ? externalPoint.index : defaultIdx;
    const waypoints = trail.properties.waypoints || [];

    const activeX =
      PAD_LEFT + (Math.max(0, Math.min(maxDist, activePoint.distanceMi)) / maxDist) * PLOT_W;
    const activeY =
      PAD_TOP +
      PLOT_H -
      ((Math.max(minElev, Math.min(maxElev, activePoint.elevationFt)) - minElev) / elevSpan) *
        PLOT_H;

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
        className="rounded-xl border border-slate-700/80 bg-basalt-950/95 p-2 lg:p-2.5 space-y-1 lg:space-y-1.5 shadow-inner"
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
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          data-testid="elevation-profile-svg"
          onPointerEnter={handlePointerEnter}
          onPointerDown={handlePointerMove}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerLeave}
          className="w-full h-20 sm:h-24 lg:h-28 cursor-crosshair select-none touch-none"
          role="img"
          aria-label={`Interactive slope-colored elevation profile for ${trail.properties.name}`}
        >
          <StaticProfileBackdrop
            points={points}
            waypoints={waypoints}
            minElev={minElev}
            maxElev={maxElev}
            elevSpan={elevSpan}
            maxDist={maxDist}
          />

          {/* Active Scrubber / Fly-Through Crosshair & Glowing Puck */}
          <line
            x1={activeX}
            y1={PAD_TOP}
            x2={activeX}
            y2={PAD_TOP + PLOT_H}
            stroke="#fde047"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
          <circle
            cx={activeX}
            cy={activeY}
            r="5.5"
            fill={getSlopeGradeColor(activePoint.gradePct)}
            stroke="#ffffff"
            strokeWidth="2.2"
          />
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
                    hoverProfileStore.setPoint(pt);
                  }}
                  onClick={() => {
                    hoverProfileStore.setPoint(pt);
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
  }
);

ElevationProfileChart.displayName = 'ElevationProfileChart';
