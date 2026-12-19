interface ReminderSummaryCardProps {
  label: string;
  count: number;
  badgeText: string;
  tone: 'amber' | 'red' | 'grey';
}

const TONE_MAP = {
  amber: {
    dot: 'bg-[#F79009]',
    badge: 'border-[#FCE1AE] bg-[#FFF4DE] text-[#B54708]',
    number: 'text-[#101828]',
  },
  red: {
    dot: 'bg-[#F04438]',
    badge: 'border-[#F8D0D3] bg-[#FCEBEC] text-[#B42318]',
    number: 'text-[#F04438]',
  },
  grey: {
    dot: 'bg-[#667085]',
    badge: 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]',
    number: 'text-[#101828]',
  },
};

/**
 * Equal-width summary statistic tile for Due Soon, Overdue, and Scheduled reminders.
 */
export function ReminderSummaryCard({
  label,
  count,
  badgeText,
  tone,
}: ReminderSummaryCardProps) {
  const s = TONE_MAP[tone];

  return (
    <article className="flex h-full flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-3.5">
      <div className="flex items-center justify-between gap-1.5">
        <span className="inline-flex items-center gap-1.5 truncate text-[11px] font-semibold text-[#475467]">
          <span className={`h-2 w-2 shrink-0 rounded-full ${s.dot}`} />
          <span className="truncate">{label}</span>
        </span>
        <span
          className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9.5px] font-bold leading-[12px] ${s.badge}`}
        >
          {badgeText}
        </span>
      </div>

      <p
        className={`mt-2 tabular-nums text-[24px] font-bold leading-[28px] tracking-[-0.02em] sm:text-[26px] ${s.number}`}
      >
        {count}
      </p>
    </article>
  );
}
