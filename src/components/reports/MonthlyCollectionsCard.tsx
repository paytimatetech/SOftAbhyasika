import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { DailyInflowPoint } from '../../types/dashboard';

interface DailyInflowLineChartProps {
  points: DailyInflowPoint[];
  dailyAvgText: string;
}

/**
 * Simple navy line chart with circular nodes and green highlight on the latest point.
 */
export function DailyInflowLineChart({ points, dailyAvgText }: DailyInflowLineChartProps) {
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);

  const width = 320;
  const height = 104;
  const padX = 22;
  const padTop = 18;
  const padBottom = 18;

  const amounts = points.map((p) => p.amount);
  const minVal = Math.min(...amounts) * 0.88;
  const maxVal = Math.max(...amounts) * 1.06;

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const norm = maxVal === minVal ? 0.5 : (pt.amount - minVal) / (maxVal - minVal);
    const y = height - padBottom - norm * (height - padTop - padBottom);
    return { ...pt, x, y };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const activePoint =
    coords.find((c) => c.id === hoveredPointId) ?? coords[coords.length - 1];

  return (
    <div className="mt-4 border-t border-[#EAECF0] pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] font-semibold text-[#101828]">7-Day Daily Inflow Activity</p>
        <div className="flex items-center gap-2">
          {activePoint && (
            <span className="rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-semibold text-[#101828]">
              {activePoint.label}: ₹{activePoint.amount.toLocaleString('en-IN')}
            </span>
          )}
          <span className="text-[11px] font-semibold text-[#667085]">{dailyAvgText}</span>
        </div>
      </div>

      <div className="mt-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[112px] w-full overflow-visible"
          role="img"
          aria-label="7-Day Daily Inflow Line Chart"
        >
          {/* Subtle horizontal guide lines */}
          {[0.25, 0.55, 0.85].map((ratio, idx) => (
            <line
              key={idx}
              x1={padX}
              x2={width - padX}
              y1={height * ratio}
              y2={height * ratio}
              stroke="#EAECF0"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          ))}

          {/* Primary Navy Trend Line */}
          <polyline
            fill="none"
            stroke="#101828"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />

          {/* Circular Data Nodes */}
          {coords.map((pt) => {
            const isHighlighted = pt.isLatest;
            return (
              <g
                key={pt.id}
                onMouseEnter={() => setHoveredPointId(pt.id)}
                onClick={() => setHoveredPointId(pt.id)}
                className="cursor-pointer"
              >
                {isHighlighted && (
                  <circle cx={pt.x} cy={pt.y} r="8" fill="#12B76A" fillOpacity="0.18" />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHighlighted ? '4.5' : '3.8'}
                  fill={isHighlighted ? '#12B76A' : '#FFFFFF'}
                  stroke={isHighlighted ? '#12B76A' : '#101828'}
                  strokeWidth="2.2"
                />
              </g>
            );
          })}
        </svg>

        {/* X-Axis Labels */}
        <div className="mt-1 grid grid-cols-5 text-center text-[10.5px]">
          {points.map((pt) => (
            <span
              key={pt.id}
              className={
                pt.isLatest ? 'font-bold text-[#12B76A]' : 'font-medium text-[#667085]'
              }
            >
              {pt.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

interface MonthlyCollectionsCardProps {
  collectionsAmount: string;
  targetText: string;
  points: DailyInflowPoint[];
  dailyAvgText: string;
}

/**
 * Full-width Monthly Collections summary card containing the 7-day inflow line chart.
 */
export function MonthlyCollectionsCard({
  collectionsAmount,
  targetText,
  points,
  dailyAvgText,
}: MonthlyCollectionsCardProps) {
  return (
    <section
      aria-label="Monthly Collections"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11.5px] font-medium text-[#667085]">Monthly Collections</p>
          <p className="mt-1 text-[22px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[24px]">
            {collectionsAmount}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#A6F4C5] bg-[#EAF5EF] px-2.5 py-0.5 text-[10px] font-semibold text-[#12B76A]">
            <ShieldCheck className="h-3 w-3" strokeWidth={2.1} />
            <span>Owner Authorized</span>
          </span>
          <p className="text-[11px] font-medium text-[#667085]">
            Target: <span className="font-semibold text-[#101828]">{targetText}</span>
          </p>
        </div>
      </div>

      <DailyInflowLineChart points={points} dailyAvgText={dailyAvgText} />
    </section>
  );
}
