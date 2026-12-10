import { RefreshCw } from 'lucide-react';

interface PaymentReconciliationCardProps {
  isSyncing?: boolean;
  onSync: () => void;
}

/**
 * Compact status card showing Main Desk Terminal shift reconciliation state.
 */
export function PaymentReconciliationCard({
  isSyncing = false,
  onSync,
}: PaymentReconciliationCardProps) {
  return (
    <section
      aria-label="Payment Reconciliation Status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      <div className="min-w-0">
        <p className="text-[12.5px] font-semibold text-[#101828]">
          Main Desk Terminal • Shift #102
        </p>
        <div className="mt-1 flex items-center gap-1.5 text-[11.5px] font-medium text-[#027A48]">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#12B76A] opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#12B76A]" />
          </span>
          <span>Reconciled to digital ledger (UPI &amp; Cash).</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onSync}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-1.5 text-[11.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
      >
        <RefreshCw
          className={`h-3.5 w-3.5 text-[#2684E8] ${isSyncing ? 'animate-spin' : ''}`}
          strokeWidth={1.9}
        />
        <span>Sync</span>
      </button>
    </section>
  );
}
