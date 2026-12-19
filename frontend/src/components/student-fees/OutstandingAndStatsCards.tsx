import {
  Building2,
  Calendar,
  CheckCircle2,
  Lock,
  Receipt,
  Wallet,
} from 'lucide-react';

interface OutstandingBalanceCardProps {
  outstandingAmount: number;
  dueLabel: string;
  seatLabel: string;
  onPayNow: () => void;
}

/**
 * Hero white card displaying Outstanding Balance, due date strip, and full-width Pay Now action.
 */
export function OutstandingBalanceCard({
  outstandingAmount,
  dueLabel,
  seatLabel,
  onPayNow,
}: OutstandingBalanceCardProps) {
  const isPaid = outstandingAmount <= 0;

  return (
    <section
      aria-label="Outstanding Balance"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_2px_8px_rgba(16,24,40,0.04)] sm:p-5"
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.07em] text-[#667085]">
          OUTSTANDING BALANCE
        </span>

        {isPaid ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8F0] px-2.5 py-0.5 text-[10px] font-semibold text-[#12B76A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
            <span>Settled</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E5] px-2.5 py-0.5 text-[10px] font-semibold text-[#F79009]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F79009]" />
            <span>Pending</span>
          </span>
        )}
      </div>

      {/* Prominent Amount */}
      <div className="mt-2.5 flex items-baseline">
        <span className="text-[28px] font-bold leading-none tracking-[-0.02em] text-[#101828] sm:text-[30px]">
          ₹{outstandingAmount.toLocaleString('en-IN')}
        </span>
        <span className="text-[18px] font-bold text-[#667085]">.00</span>
      </div>

      {/* Light-Grey Info Strip */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[11px] bg-[#F2F4F7] px-3 py-2.5 text-[11px] font-medium text-[#344054]">
        <div className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.85} />
          <span>{dueLabel}</span>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <Building2 className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.85} />
          <span>{seatLabel}</span>
        </div>
      </div>

      {/* Pay Now Button */}
      <button
        type="button"
        disabled={isPaid}
        onClick={onPayNow}
        className={`mt-4 inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold transition-colors ${
          isPaid
            ? 'cursor-default bg-[#EAF8F0] text-[#12B76A]'
            : 'bg-[#030B20] text-white shadow-[0_3px_10px_rgba(3,11,32,0.18)] hover:bg-[#101828]'
        }`}
      >
        <Wallet className="h-4 w-4" strokeWidth={1.9} />
        <span>
          {isPaid
            ? 'All Membership Dues Cleared'
            : `Pay Now • ₹${outstandingAmount.toLocaleString('en-IN')}`}
        </span>
      </button>

      {/* Security Caption */}
      <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[10px] text-[#667085]">
        <Lock className="h-3 w-3 shrink-0" strokeWidth={1.9} />
        <span>Instant verification via UPI, Cards &amp; Net Banking.</span>
      </p>
    </section>
  );
}

interface StudentPaymentStatsRowProps {
  paidThisMonth: number;
  pendingAmount: number;
}

/**
 * Two equal-width payment statistic cards (Paid This Month + Pending Dues).
 */
export function StudentPaymentStatsRow({
  paidThisMonth,
  pendingAmount,
}: StudentPaymentStatsRowProps) {
  return (
    <section
      aria-label="Payment Summary Statistics"
      className="grid grid-cols-2 gap-3"
    >
      <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#667085]">Paid This Month</span>
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A]" />
        </div>
        <p className="mt-2 text-[19px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[21px]">
          ₹{paidThisMonth.toLocaleString('en-IN')}
        </p>
        <p className="mt-1 text-[10.5px] font-semibold text-[#12B76A]">
          {paidThisMonth > 0 ? 'Recorded in ledger' : 'No payments yet'}
        </p>
      </article>

      <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#667085]">Pending Dues</span>
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              pendingAmount === 0 ? 'bg-[#12B76A]' : 'bg-[#F79009]'
            }`}
          />
        </div>
        <p className="mt-2 text-[19px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[21px]">
          ₹{pendingAmount.toLocaleString('en-IN')}
        </p>
        <p
          className={`mt-1 text-[10.5px] font-semibold ${
            pendingAmount === 0 ? 'text-[#12B76A]' : 'text-[#F79009]'
          }`}
        >
          {pendingAmount === 0 ? 'Zero Dues' : 'Pending Invoice'}
        </p>
      </article>
    </section>
  );
}

interface LastPaymentVerifiedCardProps {
  receiptRef: string;
  amountText: string;
  onInspectReceipt: () => void;
}

/**
 * Compact horizontal verification badge card showing latest cleared receipt reference.
 */
export function LastPaymentVerifiedCard({
  receiptRef,
  amountText,
  onInspectReceipt,
}: LastPaymentVerifiedCardProps) {
  return (
    <section
      aria-label="Last Payment Verified"
      className="flex items-center justify-between gap-2.5 rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCE6FF] text-[#101828]">
          <CheckCircle2 className="h-4.5 w-4.5" strokeWidth={2} />
        </span>

        <div className="min-w-0">
          <p className="text-[10.5px] font-medium text-[#667085]">
            Last Payment Verified
          </p>
          <p className="truncate text-[12px] font-semibold text-[#101828]">
            {amountText}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onInspectReceipt}
        className="inline-flex shrink-0 items-center gap-1 rounded-[9px] border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
      >
        <Receipt className="h-3 w-3 text-[#667085]" strokeWidth={1.9} />
        <span>{receiptRef}</span>
      </button>
    </section>
  );
}
