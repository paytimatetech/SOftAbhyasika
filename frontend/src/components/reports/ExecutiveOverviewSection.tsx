import { RefreshCw } from 'lucide-react';

interface OccupancyProgressBarProps {
  percent: number;
}

/**
 * Clean progress track visualizing branch desk utilization percentage.
 */
export function OccupancyProgressBar({ percent }: OccupancyProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EAECF0]"
    >
      <div
        style={{ width: `${clamped}%` }}
        className="h-full rounded-full bg-[#12B76A] transition-all duration-300"
      />
    </div>
  );
}

interface ExecutiveOverviewSectionProps {
  activeStudents: string;
  growthText: string;
  occupancyPct: number;
  occupancyDesks: string;
  isSyncing: boolean;
  onSync: () => void;
}

/**
 * Executive Overview block displaying Active Students and Occupancy Rate summary cards.
 */
export function ExecutiveOverviewSection({
  activeStudents,
  growthText,
  occupancyPct,
  occupancyDesks,
  isSyncing,
  onSync,
}: ExecutiveOverviewSectionProps) {
  return (
    <section aria-label="Executive Overview" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          EXECUTIVE OVERVIEW
        </h3>
        <button
          type="button"
          onClick={onSync}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#667085] transition-colors hover:text-[#101828]"
        >
          <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin text-[#2684E8]' : ''}`} />
          <span>{isSyncing ? 'Syncing...' : 'Synced 12m ago'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Card 1: Active Students */}
        <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-4">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11.5px] font-medium text-[#667085]">Active Students</span>
            <span className="rounded-full bg-[#EAF5EF] px-2 py-0.5 text-[9.5px] font-semibold text-[#12B76A]">
              {growthText}
            </span>
          </div>

          <p className="mt-2 text-[20px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[22px]">
            {activeStudents}
          </p>

          <p className="mt-1.5 text-[11px] text-[#667085]">Cap: 240 registered</p>
        </article>

        {/* Card 2: Occupancy Rate */}
        <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-4">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11.5px] font-medium text-[#667085]">Occupancy Rate</span>
            <span className="rounded-full bg-[#EAF5EF] px-2 py-0.5 text-[9.5px] font-semibold text-[#12B76A]">
              Optimal
            </span>
          </div>

          <p className="mt-2 text-[20px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[22px]">
            {occupancyPct.toFixed(1)}%
          </p>

          <div>
            <OccupancyProgressBar percent={occupancyPct} />
            <p className="mt-1.5 text-[11px] text-[#667085]">{occupancyDesks}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
