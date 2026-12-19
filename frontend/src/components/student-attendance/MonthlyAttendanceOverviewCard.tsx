interface MonthlyAttendanceOverviewCardProps {
  monthLabel: string;
  monthLongUpper: string;
  ratePct: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
}

/**
 * Circular SVG progress ring showing attendance percentage with dark navy stroke.
 */
export function CircularAttendanceProgress({ percent }: { percent: number }) {
  const size = 96;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex h-[96px] w-[96px] shrink-0 items-center justify-center rounded-full bg-white">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EAECF0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#101828"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>

      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-[22px] font-bold leading-none tracking-[-0.02em] text-[#101828]">
          {percent}%
        </span>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
          RATE
        </span>
      </div>
    </div>
  );
}

/**
 * Monthly Attendance Overview card featuring period badges, 86% circular progress, and Present/Absent/Late rows.
 */
export function MonthlyAttendanceOverviewCard({
  monthLabel,
  monthLongUpper,
  ratePct,
  presentDays,
  absentDays,
  lateDays,
}: MonthlyAttendanceOverviewCardProps) {
  const isCurrent = monthLabel === new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return (
    <section
      aria-label="Monthly Attendance Overview"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      {/* Period Selection Badges */}
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          {isCurrent ? 'THIS MONTH' : 'SELECTED MONTH'}
        </span>
        <span className="rounded-full bg-[#DCE6FF]/60 px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#101828]">
          {monthLongUpper}
        </span>
      </div>

      {/* Two-Column Progress Ring + Statistics */}
      <div className="mt-4 flex items-center gap-4 sm:gap-6">
        <CircularAttendanceProgress percent={ratePct} />

        <div className="flex-1 divide-y divide-[#EAECF0] rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-1">
          <div className="flex items-center justify-between gap-2 py-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#12B76A]" />
              <span className="text-[11.5px] font-medium text-[#344054]">Present</span>
            </div>
            <span className="text-[12px] font-bold text-[#101828]">
              {presentDays} {presentDays === 1 ? 'day' : 'days'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 py-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F04438]" />
              <span className="text-[11.5px] font-medium text-[#344054]">Absent</span>
            </div>
            <span className="text-[12px] font-bold text-[#101828]">
              {absentDays} {absentDays === 1 ? 'day' : 'days'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 py-2">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F79009]" />
              <span className="text-[11.5px] font-medium text-[#344054]">Late</span>
            </div>
            <span className="text-[12px] font-bold text-[#101828]">
              {lateDays} {lateDays === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
