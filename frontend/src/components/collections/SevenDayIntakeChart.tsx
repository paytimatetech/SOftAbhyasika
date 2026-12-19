import type { IntakeTrendBar } from '../../types/dashboard';

interface SevenDayIntakeChartProps {
  bars: IntakeTrendBar[];
}

/**
 * Seven-day vertical intake bar chart card with light-blue bars and dark navy Today highlight.
 */
export function SevenDayIntakeChart({ bars }: SevenDayIntakeChartProps) {
  const maxVal = Math.max(...bars.map((b) => b.valueAmount), 7);

  return (
    <section
      aria-label="7-Day Intake Trend"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-[14px] font-semibold text-[#101828]">7-Day Intake Trend</h2>
          <p className="mt-0.5 text-[11.5px] text-[#667085]">
            Desk POS &amp; direct UPI (₹42.8k total)
          </p>
        </div>

        <div className="flex items-center gap-3 text-[10.5px] font-medium text-[#667085]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#93C5FD]" />
            Prior Days
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#101828]" />
            Today
          </span>
        </div>
      </div>

      {/* 7-column bar chart */}
      <div className="mt-5 grid grid-cols-7 items-end gap-2 sm:gap-4">
        {bars.map((bar) => {
          const heightPct = Math.max(22, Math.round((bar.valueAmount / maxVal) * 100));

          return (
            <div key={bar.id} className="flex flex-col items-center">
              <span
                className={`mb-1.5 text-[10px] font-semibold tabular-nums sm:text-[11px] ${
                  bar.isToday ? 'text-[#101828]' : 'text-[#475467]'
                }`}
              >
                {bar.valueLabel}
              </span>

              <div className="flex h-[108px] w-full items-end justify-center sm:h-[124px]">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full max-w-[34px] rounded-t-[7px] rounded-b-[3px] transition-all ${
                    bar.isToday
                      ? 'bg-[#101828] shadow-[0_2px_6px_rgba(16,24,40,0.18)]'
                      : 'bg-[#BFDBFE] hover:bg-[#93C5FD]'
                  }`}
                  title={`${bar.dayLabel}: ₹${bar.valueLabel}`}
                />
              </div>

              <span
                className={`mt-2 text-[10.5px] sm:text-[11px] ${
                  bar.isToday ? 'font-bold text-[#101828]' : 'font-medium text-[#667085]'
                }`}
              >
                {bar.dayLabel}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
