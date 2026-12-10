import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

interface AttendanceStatCardProps {
  label: string;
  value: number | string;
  description: string;
  indicator: 'present' | 'in' | 'out';
}

/**
 * Equal-width statistic tile for Present, In, and Out attendance totals.
 */
export function AttendanceStatCard({
  label,
  value,
  description,
  indicator,
}: AttendanceStatCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-[#475467]">{label}</span>

        {indicator === 'present' && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#ECFDF3]">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#12B76A] opacity-65" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-[#12B76A]" />
            </span>
          </span>
        )}
        {indicator === 'in' && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#ECFDF3] text-[#12B76A]">
            <ArrowDownLeft className="h-[18px] w-[18px]" strokeWidth={2.1} />
          </span>
        )}
        {indicator === 'out' && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#F2F4F7] text-[#667085]">
            <ArrowUpRight className="h-[18px] w-[18px]" strokeWidth={2.1} />
          </span>
        )}
      </div>

      <p className="mt-2.5 tabular-nums text-[32px] font-bold leading-[36px] tracking-[-0.02em] text-[#101828] md:text-[36px]">
        {value}
      </p>

      <p className="mt-1.5 text-[12.5px] font-medium text-[#667085]">{description}</p>
    </article>
  );
}
