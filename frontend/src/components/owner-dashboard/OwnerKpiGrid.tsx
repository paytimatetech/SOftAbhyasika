import { ArrowUpRight } from 'lucide-react';
import type { NavTabId, OwnerKpiMetric } from '../../types/dashboard';

interface OwnerKpiGridProps {
  metrics: OwnerKpiMetric[];
  onNavigate: (tab: NavTabId) => void;
}

const BADGE_TONES = {
  green: 'border-[#A6F4C5] bg-[#EAF5EF] text-[#12B76A]',
  amber: 'border-[#FEDF89] bg-[#FFF4DE] text-[#B54708]',
  red: 'border-[#FECDCA] bg-[#FCEBEC] text-[#F04438]',
  blue: 'border-[#B2DDFF] bg-[#EFF8FF] text-[#2684E8]',
};

/**
 * 2-column mobile / 4-column desktop executive KPI grid for the Owner Dashboard.
 */
export function OwnerKpiGrid({ metrics, onNavigate }: OwnerKpiGridProps) {
  return (
    <section
      aria-label="Executive Financial and Capacity KPIs"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      {metrics.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => item.targetNav && onNavigate(item.targetNav)}
          className="group flex flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-3.5 text-left shadow-[0_1px_3px_rgba(16,24,40,0.04)] transition-all hover:border-[#2684E8] hover:shadow-[0_4px_12px_rgba(16,24,40,0.06)] sm:p-4"
        >
          <div className="flex w-full items-start justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              {item.label}
            </span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 text-[#98A2B3] transition-colors group-hover:text-[#2684E8]"
              strokeWidth={2}
            />
          </div>

          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="text-[20px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[23px]">
              {item.value}
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${BADGE_TONES[item.badgeTone]}`}
            >
              {item.badgeText}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] font-medium text-[#667085]">{item.subtitle}</p>
        </button>
      ))}
    </section>
  );
}
