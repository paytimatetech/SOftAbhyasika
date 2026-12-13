import { Building2, CheckCircle2, FileText, Wrench, Zap } from 'lucide-react';
import type { ExpenseCategoryId, OwnerExpenseRecord } from '../../types/dashboard';

const CATEGORY_META: Record<
  ExpenseCategoryId,
  { icon: typeof Building2; bg: string; color: string }
> = {
  rent: { icon: Building2, bg: 'bg-[#EFF8FF]', color: 'text-[#175CD3]' },
  utilities: { icon: Zap, bg: 'bg-[#FFF4E5]', color: 'text-[#B54708]' },
  payroll: { icon: FileText, bg: 'bg-[#EAF8F0]', color: 'text-[#027A48]' },
  maintenance: { icon: Wrench, bg: 'bg-[#FEF3F2]', color: 'text-[#B42318]' },
  supplies: { icon: FileText, bg: 'bg-[#F2F4F7]', color: 'text-[#344054]' },
};

interface ExpenseSummaryGridProps {
  totalOpex: number;
  dueAmount: number;
  paidCount: number;
  dueCount: number;
}

/**
 * 4-card Owner OpEx & Operating Margin summary row.
 */
export function ExpenseSummaryGrid({
  totalOpex,
  dueAmount,
  paidCount,
  dueCount,
}: ExpenseSummaryGridProps) {
  const grossRevenue = 342800;
  const netProfit = Math.max(0, grossRevenue - totalOpex);

  return (
    <section
      aria-label="Monthly Expense KPIs"
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      <div className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          OCT EXPENSES
        </span>
        <p className="mt-1 text-[21px] font-bold leading-tight text-[#101828]">
          ₹{totalOpex.toLocaleString('en-IN')}
        </p>
        <p className="mt-0.5 text-[11px] text-[#667085]">
          {paidCount + dueCount} vouchers logged
        </p>
      </div>

      <div className="rounded-[14px] border border-[#A6F4C5] bg-[#EAF8F0] p-3.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#027A48]">
          EST. NET SURPLUS
        </span>
        <p className="mt-1 text-[21px] font-bold leading-tight text-[#027A48]">
          ₹{netProfit.toLocaleString('en-IN')}
        </p>
        <p className="mt-0.5 text-[11px] text-[#027A48]">vs ₹3.42L collections</p>
      </div>

      <div className="rounded-[14px] border border-[#FEC84B] bg-[#FFFAEB] p-3.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#B54708]">
          UNPAID BILLS
        </span>
        <p className="mt-1 text-[21px] font-bold leading-tight text-[#B54708]">
          ₹{dueAmount.toLocaleString('en-IN')}
        </p>
        <p className="mt-0.5 text-[11px] text-[#B54708]">
          {dueCount} pending clearance
        </p>
      </div>

      <div className="rounded-[14px] border border-[#101828] bg-[#101828] p-3.5 text-white">
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/75">
          SETTLED VOUCHERS
        </span>
        <p className="mt-1 text-[21px] font-bold leading-tight">{paidCount}</p>
        <p className="mt-0.5 text-[11px] text-white/75">NEFT • UPI • Auto-Debit</p>
      </div>
    </section>
  );
}

interface ExpenseCategoryBreakdownProps {
  expenses: OwnerExpenseRecord[];
}

/**
 * Expense category share bars showing OpEx distribution.
 */
export function ExpenseCategoryBreakdown({
  expenses,
}: ExpenseCategoryBreakdownProps) {
  const total = Math.max(
    1,
    expenses.reduce((sum, e) => sum + e.amountInr, 0),
  );

  const buckets: { id: ExpenseCategoryId; label: string }[] = [
    { id: 'rent', label: 'Rent & Lease' },
    { id: 'payroll', label: 'Staff Payroll' },
    { id: 'utilities', label: 'Electricity, AC & Fiber' },
    { id: 'maintenance', label: 'Repairs & HVAC' },
    { id: 'supplies', label: 'Pantry & Cleaning' },
  ];

  return (
    <section
      aria-label="Category Spend Breakdown"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      <div className="border-b border-[#F2F4F7] pb-3">
        <h2 className="text-[14px] font-semibold text-[#101828]">
          OpEx Category Breakdown
        </h2>
        <p className="text-[11px] text-[#667085]">
          Monthly cost allocation across all study centers
        </p>
      </div>

      <div className="mt-3 space-y-3">
        {buckets.map((b) => {
          const sum = expenses
            .filter((e) => e.category === b.id)
            .reduce((acc, e) => acc + e.amountInr, 0);
          const pct = Math.round((sum / total) * 100);
          return (
            <div key={b.id}>
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#344054]">{b.label}</span>
                <span className="font-semibold text-[#101828]">
                  ₹{sum.toLocaleString('en-IN')}{' '}
                  <span className="text-[10.5px] font-normal text-[#667085]">
                    ({pct}%)
                  </span>
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
                <div
                  className="h-full rounded-full bg-[#101828]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface ExpenseVoucherCardProps {
  item: OwnerExpenseRecord;
  onMarkPaid: (item: OwnerExpenseRecord) => void;
}

/**
 * Individual vendor payout / utility voucher card.
 */
export function ExpenseVoucherCard({
  item,
  onMarkPaid,
}: ExpenseVoucherCardProps) {
  const meta = CATEGORY_META[item.category];
  const Icon = meta.icon;

  return (
    <article className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] ${meta.bg} ${meta.color}`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-[#F2F4F7] px-1.5 py-0.5 text-[10px] font-bold text-[#344054]">
                {item.voucherCode}
              </span>
              <span className="text-[10.5px] font-medium text-[#667085]">
                {item.categoryLabel}
              </span>
            </div>
            <h3 className="mt-1 text-[13.5px] font-semibold text-[#101828]">
              {item.title}
            </h3>
            <p className="text-[11px] text-[#667085]">
              {item.vendorName} • {item.branchName}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[16px] font-bold text-[#101828]">
            ₹{item.amountInr.toLocaleString('en-IN')}
          </p>
          <span
            className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              item.status === 'paid'
                ? 'bg-[#EAF8F0] text-[#027A48]'
                : 'bg-[#FFF4E5] text-[#B54708]'
            }`}
          >
            {item.status === 'paid' ? 'Paid' : 'Pending Due'}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2F4F7] pt-2.5 text-[11px]">
        <span className="text-[#667085]">
          {item.dateText} • {item.paymentMode}
        </span>

        {item.status === 'due' ? (
          <button
            type="button"
            onClick={() => onMarkPaid(item)}
            className="inline-flex items-center gap-1 rounded-full bg-[#101828] px-3 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
          >
            <CheckCircle2 className="h-3 w-3 text-[#12B76A]" strokeWidth={2.2} />
            <span>Mark Paid</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 font-semibold text-[#027A48]">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
            Verified Voucher
          </span>
        )}
      </div>
    </article>
  );
}
