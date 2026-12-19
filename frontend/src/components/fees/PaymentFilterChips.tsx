import { Search, SlidersHorizontal, X } from 'lucide-react';

interface PaymentSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onFilterClick: () => void;
}

/**
 * Full-width search bar with left search icon and right filter button.
 */
export function PaymentSearchBar({ value, onChange, onFilterClick }: PaymentSearchBarProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative flex flex-1 items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667085]"
          strokeWidth={1.85}
        />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search student, desk, or invoice..."
          aria-label="Search student fees and invoices"
          className="w-full rounded-[12px] border border-[#EAECF0] bg-white py-2.5 pl-10 pr-9 text-[13px] text-[#101828] placeholder:text-[#98A2B3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[#667085] hover:bg-[#F2F4F7]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.85} />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onFilterClick}
        aria-label="Filter payment records"
        className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:bg-[#F7F8FA]"
      >
        <SlidersHorizontal className="h-4 w-4" strokeWidth={1.85} />
      </button>
    </div>
  );
}

interface PaymentFilterChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

/**
 * Reusable payment status filter chip.
 */
export function PaymentFilterChip({ label, selected, onClick }: PaymentFilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
        selected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.14)]'
          : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F7F8FA] hover:text-[#101828]'
      }`}
    >
      {label}
    </button>
  );
}
