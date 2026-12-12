import { Plus, Search, X } from 'lucide-react';
import type { CashflowFilterTabId } from '../../types/dashboard';

interface StudentSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Student search input for filtering cashflow ledger records by student, invoice, or desk.
 */
export function StudentSearchField({ value, onChange }: StudentSearchFieldProps) {
  return (
    <div className="relative flex-1">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
        strokeWidth={1.8}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Student, invoice ID, desk..."
        aria-label="Search student, invoice ID, or desk"
        className="h-[42px] w-full rounded-[11px] border border-[#EAECF0] bg-white pl-9 pr-8 text-[12.5px] text-[#101828] placeholder:text-[#98A2B3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus:border-[#2684E8] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      )}
    </div>
  );
}

interface RecordPaymentButtonProps {
  onClick: () => void;
}

/**
 * Primary dark navy '+ Record' action button matching the search field height.
 */
export function RecordPaymentButton({ onClick }: RecordPaymentButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-[11px] bg-[#101828] px-3.5 text-[12.5px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939] sm:px-4"
    >
      <Plus className="h-4 w-4" strokeWidth={2.1} />
      <span>Record</span>
    </button>
  );
}

interface PaymentFilterChipProps {
  label: string;
  count: number;
  isSelected: boolean;
  hasRedDot?: boolean;
  onClick: () => void;
}

/**
 * Horizontally scrollable payment filter chip with dark navy selected state.
 */
export function PaymentFilterChip({
  label,
  count,
  isSelected,
  hasRedDot = false,
  onClick,
}: PaymentFilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
        isSelected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.12)]'
          : 'border-[#EAECF0] bg-[#F2F4F7] text-[#475467] hover:border-[#D0D5DD] hover:bg-white'
      }`}
    >
      {hasRedDot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isSelected ? 'bg-[#FCA5A5]' : 'bg-[#F04438]'
          }`}
        />
      )}
      <span>
        {label} ({count})
      </span>
    </button>
  );
}

interface LedgerFilterRowProps {
  tabs: {
    id: CashflowFilterTabId;
    label: string;
    count: number;
    hasRedDot?: boolean;
  }[];
  activeFilter: CashflowFilterTabId;
  onSelectFilter: (id: CashflowFilterTabId) => void;
}

export function LedgerFilterRow({
  tabs,
  activeFilter,
  onSelectFilter,
}: LedgerFilterRowProps) {
  return (
    <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((tab) => (
        <PaymentFilterChip
          key={tab.id}
          label={tab.label}
          count={tab.count}
          hasRedDot={tab.hasRedDot}
          isSelected={activeFilter === tab.id}
          onClick={() => onSelectFilter(tab.id)}
        />
      ))}
    </div>
  );
}
