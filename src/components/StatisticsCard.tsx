import { Armchair, ClipboardList, IndianRupee, Users } from 'lucide-react';
import type { StatMetric } from '../types/dashboard';
import { StatusBadge } from './StatusBadge';

interface StatisticsCardProps {
  metric: StatMetric;
}

const ICON_MAP = {
  users: Users,
  seats: Armchair,
  tasks: ClipboardList,
  collections: IndianRupee,
};

const ICON_COLOR_MAP = {
  users: 'bg-[#EFF8FF] text-[#2684E8]',
  seats: 'bg-[#ECFDF3] text-[#12B76A]',
  tasks: 'bg-[#FFFAEB] text-[#F79009]',
  collections: 'bg-[#F2F4F7] text-[#101828]',
};

/**
 * Compact KPI statistics card with prominent icons, tabular numbers, and clear hierarchy.
 */
export function StatisticsCard({ metric }: StatisticsCardProps) {
  const Icon = ICON_MAP[metric.icon];

  return (
    <article className="flex h-full flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-[0.04em] text-[#667085]">
          {metric.label}
        </span>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] ${ICON_COLOR_MAP[metric.icon]}`}
        >
          <Icon className="h-[20px] w-[20px]" strokeWidth={1.85} />
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="tabular-nums text-[30px] font-bold leading-[34px] tracking-[-0.02em] text-[#101828] md:text-[32px]">
          {metric.primaryValue}
        </span>
        {metric.secondaryValue && (
          <span className="text-[13px] font-medium text-[#667085]">{metric.secondaryValue}</span>
        )}
      </div>

      {typeof metric.progressPercent === 'number' && (
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EAECF0]">
          <div
            className="h-full rounded-full bg-[#F79009] transition-all duration-300"
            style={{ width: `${metric.progressPercent}%` }}
          />
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[12px] font-medium leading-[16px] text-[#667085]">
          {metric.subtitle}
        </span>
        {metric.indicatorText && metric.indicatorVariant && (
          <StatusBadge label={metric.indicatorText} variant={metric.indicatorVariant} dot />
        )}
      </div>
    </article>
  );
}
