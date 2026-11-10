import React, { useMemo, useState } from 'react';
import { Activity, TrendingUp } from 'lucide-react';
import type { ElevationProfilePoint, TrailFeature } from '../types/trails';
import { buildElevationProfile } from '../utils/geo';

interface ElevationProfileChartProps {
  trail: TrailFeature;
  onHoverPoint: (pt: ElevationProfilePoint | null) => void;
}

export const ElevationProfileChart: React.FC<ElevationProfileChartProps> = ({
  trail,
  onHoverPoint,
}) => {
  const points = useMemo(() => buildElevationProfile(trail), [trail]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (points.length < 2) return null;

  const minElev = Math.min(...points.map((p) => p.elevationFt));
  const maxElev = Math.max(...points.map((p) => p.elevationFt));
  const elevSpan = Math.max(40, maxElev - minElev);
  const maxDist = Math.max(0.1, points[points.length - 1].distanceMi);

  const width = 460;
  const height = 128;
  const padLeft = 36;
  const padRight = 12;
  const padTop = 14;
  const padBottom = 22;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const toX = (distMi: number) => padLeft + (distMi / maxDist) * plotW;
  const toY = (elevFt: number) =>
    padTop + plotH - ((elevFt - minElev) / elevSpan) * plotH;

  const lineCoords = points.map((p) => `${toX(p.distanceMi).toFixed(1)},${toY(p.elevationFt).toFixed(1)}`);
  const polylinePath = `M ${lineCoords.join(' L ')}`;
  const areaPath = `${polylinePath} L ${toX(maxDist).toFixed(1)},${padTop + plotH} L ${padLeft},${padTop + plotH} Z`;

  const activePoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : points[Math.floor(points.length / 2)];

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
    gradeAbs >= 14
      ? 'text-rose-400'
      : gradeAbs >= 7
      ? 'text-amber-400'
      : 'text-emerald-400';

  return (
    <div
      data-testid="elevation-profile-card"
      className="rounded-xl border border-slate-800 bg-basalt-950/90 p-3 space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Activity className="h-3.5 w-3.5 text-amber-400" />
          <span>3D DEM Elevation &amp; Slope Profile</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className="text-slate-400">{ activePoint.distanceMi.toFixed(2) } mi</span>
          <span className="text-white font-semibold">{activePoint.elevationFt.toLocaleString()} ft</span>
          <span className={`font-semibold ${gradeColor}`}>
            {activePoint.gradePct > 0 ? `+${activePoint.gradePct}%` : `${activePoint.gradePct}%`} grade
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        data-testid="elevation-profile-svg"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="w-full h-32 cursor-crosshair select-none touch-none"
        role="img"
        aria-label={`Interactive elevation profile for ${trail.properties.name}`}
      >
        <defs>
          <linearGradient id="elevAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#10b981" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#090d11" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal Grid Lines */}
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

        {/* Area & Stroke */}
        <path d={areaPath} fill="url(#elevAreaGrad)" />
        <path
          d={polylinePath}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Active Hover Crosshair & Puck */}
        <line
          x1={toX(activePoint.distanceMi)}
          y1={padTop}
          x2={toX(activePoint.distanceMi)}
          y2={padTop + plotH}
          stroke="#34d399"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
        <circle
          cx={toX(activePoint.distanceMi)}
          cy={toY(activePoint.elevationFt)}
          r="5.5"
          fill="#10b981"
          stroke="#ffffff"
          strokeWidth="2"
        />

        {/* Distance X-axis labels */}
        <text
          x={padLeft}
          y={height - 5}
          fill="#64748b"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          0.0 mi
        </text>
        <text
          x={padLeft + plotW / 2}
          y={height - 5}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          Hover to scrub 3D trailside puck
        </text>
        <text
          x={width - padRight}
          y={height - 5}
          textAnchor="end"
          fill="#64748b"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          {maxDist.toFixed(2)} mi
        </text>
      </svg>

      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
        <span>
          Range: <strong className="text-slate-200">{minElev.toLocaleString()} ft</strong> –{' '}
          <strong className="text-slate-200">{maxElev.toLocaleString()} ft</strong>
        </span>
        <span className="inline-flex items-center gap-1 text-amber-300 font-mono">
          <TrendingUp className="h-3 w-3" />
          Max Grade {trail.properties.max_grade_pct}% (Avg {trail.properties.avg_grade_pct}%)
        </span>
      </div>
    </div>
  );
};
