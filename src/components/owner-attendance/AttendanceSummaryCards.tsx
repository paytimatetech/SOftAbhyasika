interface AttendanceSummaryCardProps {
  label: string;
  value: number;
  description: string;
  indicatorColor: 'green' | 'red';
}

/**
 * Equal-width KPI summary card for Present, Absent, and Inside metrics.
 */
export function AttendanceSummaryCard({
  label,
  value,
  description,
  indicatorColor,
}: AttendanceSummaryCardProps) {
  const dotClass = indicatorColor === 'green' ? 'bg-[#12B76A]' : 'bg-[#F04438]';
  const descClass =
    indicatorColor === 'green' ? 'text-[#027A48]' : 'text-[#B42318]';

  return (
    <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-4">
      <div className="flex items-center justify-between gap-1.5">
        <span className="text-[11px] font-medium text-[#667085]">{label}</span>
        <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} />
      </div>

      <p className="mt-1.5 text-[20px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[22px]">
        {value}
      </p>

      <p className={`mt-1 truncate text-[10.5px] font-medium ${descClass}`}>
        {description}
      </p>
    </article>
  );
}

interface AttendanceSummaryRowProps {
  presentCount: number;
  absentCount: number;
  insideCount: number;
}

export function AttendanceSummaryRow({
  presentCount,
  absentCount,
  insideCount,
}: AttendanceSummaryRowProps) {
  return (
    <section aria-label="Attendance Summary Cards" className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
      <AttendanceSummaryCard
        label="Present"
        value={presentCount}
        description="+12 vs yesterday"
        indicatorColor="green"
      />
      <AttendanceSummaryCard
        label="Absent"
        value={absentCount}
        description="Actionable"
        indicatorColor="red"
      />
      <AttendanceSummaryCard
        label="Inside"
        value={insideCount}
        description="In Study Hall"
        indicatorColor="green"
      />
    </section>
  );
}
