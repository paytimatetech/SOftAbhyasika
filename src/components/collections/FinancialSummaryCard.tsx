import type { CashflowSummaryCardItem } from '../../types/dashboard';

interface FinancialSummaryCardProps {
  item: CashflowSummaryCardItem;
}

/**
 * Compact KPI summary card for the Cashflow & Dues Ledger 2x2 / 4-col grid.
 */
export function FinancialSummaryCard({ item }: FinancialSummaryCardProps) {
  const dotColor =
    item.indicatorVariant === 'green'
      ? 'bg-[#12B76A]'
      : item.indicatorVariant === 'amber'
        ? 'bg-[#F79009]'
        : null;

  const subtextClass =
    item.indicatorVariant === 'green'
      ? 'text-[#027A48] font-medium'
      : item.indicatorVariant === 'amber'
        ? 'text-[#B54708] font-medium'
        : item.indicatorVariant === 'action-badge'
          ? 'text-[#B42318] font-medium'
          : 'text-[#667085]';

  return (
    <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11.5px] font-medium text-[#667085]">{item.label}</span>

        {dotColor && <span className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`} />}

        {item.indicatorVariant === 'action-badge' && item.badgeText && (
          <span className="rounded-full border border-[#FECDCA] bg-[#FCEBEC] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.04em] text-[#F04438]">
            {item.badgeText}
          </span>
        )}
      </div>

      <p className="mt-2 text-[18px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[21px]">
        {item.amount}
      </p>

      <p className={`mt-1 text-[11px] ${subtextClass}`}>{item.subtext}</p>
    </article>
  );
}
