import { ArrowRight, Smartphone, Wallet } from 'lucide-react';
import type { OwnerWeeklyIntakeItem } from '../../types/dashboard';

interface OwnerRevenueChartCardProps {
  weeklyData: OwnerWeeklyIntakeItem[];
  onOpenLedger: () => void;
}

/**
 * Multi-channel (UPI vs Cash) 7-day revenue overview card for the Owner Dashboard.
 */
export function OwnerRevenueChartCard({
  weeklyData,
  onOpenLedger,
}: OwnerRevenueChartCardProps) {
  const maxDaily = Math.max(
    ...weeklyData.map((d) => d.upiAmount + d.cashAmount),
    60000,
  );

  return (
    <section
      aria-label="Revenue and Collections Overview"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
            MULTI-BRANCH INTAKE SPLIT
          </p>
          <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
            Weekly Cashflow Breakdown
          </h3>
        </div>

        <button
          type="button"
          onClick={onOpenLedger}
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-1.5 text-[11.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <span>Cashflow Ledger</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Stacked 7-Day Vertical Bars */}
      <div className="mt-5 grid grid-cols-7 items-end gap-2 sm:gap-4">
        {weeklyData.map((item) => {
          const total = item.upiAmount + item.cashAmount;
          const totalPct = Math.max(24, Math.round((total / maxDaily) * 100));
          const upiSharePct = Math.round((item.upiAmount / total) * 100);
          const cashSharePct = 100 - upiSharePct;
          const isToday = item.day === 'Today';

          return (
            <div key={item.id} className="flex flex-col items-center">
              <span className="mb-1.5 text-[10px] font-semibold tabular-nums text-[#475467]">
                ₹{(total / 1000).toFixed(0)}k
              </span>

              <div className="flex h-[112px] w-full items-end justify-center sm:h-[124px]">
                <div
                  style={{ height: `${totalPct}%` }}
                  className="flex w-full max-w-[30px] flex-col overflow-hidden rounded-t-[7px] rounded-b-[3px]"
                  title={`${item.day}: UPI ₹${item.upiAmount.toLocaleString('en-IN')} + Cash ₹${item.cashAmount.toLocaleString('en-IN')}`}
                >
                  <div
                    style={{ height: `${cashSharePct}%` }}
                    className="w-full bg-[#2684E8]"
                  />
                  <div
                    style={{ height: `${upiSharePct}%` }}
                    className={`w-full ${isToday ? 'bg-[#12B76A]' : 'bg-[#101828]'}`}
                  />
                </div>
              </div>

              <span
                className={`mt-2 text-[10.5px] ${
                  isToday ? 'font-bold text-[#12B76A]' : 'font-medium text-[#667085]'
                }`}
              >
                {item.day}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mode Breakdown Strip */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[#EAECF0] pt-3.5 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#101828] text-white">
              <Smartphone className="h-3.5 w-3.5" strokeWidth={1.9} />
            </span>
            <div>
              <p className="text-[10.5px] font-medium text-[#667085]">UPI &amp; QR Transfers</p>
              <p className="text-[12.5px] font-bold text-[#101828]">₹2,18,400</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#101828]">
            64%
          </span>
        </div>

        <div className="flex items-center justify-between rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#2684E8] text-white">
              <Wallet className="h-3.5 w-3.5" strokeWidth={1.9} />
            </span>
            <div>
              <p className="text-[10.5px] font-medium text-[#667085]">Cash POS Drawers</p>
              <p className="text-[12.5px] font-bold text-[#101828]">₹1,24,400</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#175CD3]">
            36%
          </span>
        </div>
      </div>
    </section>
  );
}
