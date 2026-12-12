import { Calendar, ChevronDown, Lock, ShieldCheck, User } from 'lucide-react';
import { MONTH_SELECTOR_OPTIONS } from '../../data/mockCollections';

interface MonthSelectorProps {
  selectedMonth: string;
  onChangeMonth: (month: string) => void;
  compact?: boolean;
}

/**
 * Reusable calendar month dropdown selector (default: Oct 2026).
 */
export function MonthSelector({
  selectedMonth,
  onChangeMonth,
  compact = false,
}: MonthSelectorProps) {
  return (
    <div className="relative inline-flex items-center">
      <Calendar
        className={`pointer-events-none absolute left-2.5 text-[#475467] ${
          compact ? 'h-3.5 w-3.5' : 'h-4 w-4'
        }`}
        strokeWidth={1.9}
      />
      <select
        aria-label="Select billing month"
        value={selectedMonth}
        onChange={(e) => onChangeMonth(e.target.value)}
        className={`appearance-none rounded-[10px] border border-[#EAECF0] bg-white font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:bg-[#F9FAFB] focus:border-[#2684E8] focus:outline-none ${
          compact
            ? 'py-1.5 pl-8 pr-7 text-[11.5px]'
            : 'py-2 pl-9 pr-8 text-[12.5px]'
        }`}
      >
        {MONTH_SELECTOR_OPTIONS.map((month) => (
          <option key={month} value={month}>
            {month}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#667085]"
        strokeWidth={2}
      />
    </div>
  );
}

/**
 * Slim security & clearance banner shown directly beneath the application header.
 */
export function AuditedLedgerBanner() {
  return (
    <div className="border-b border-[#EAECF0] bg-[#F2F4F7]/90">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 md:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#344054]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A] ring-2 ring-[#EAF5EF]" />
          <span className="font-semibold text-[#101828]">Audited Ledger Mode</span>
          <span className="text-[#98A2B3]">•</span>
          <span className="inline-flex items-center gap-1 text-[#475467]">
            Cashier
            <Lock className="h-3 w-3 text-[#667085]" strokeWidth={2} />
            Owner Clearance
          </span>
        </div>

        <span className="hidden items-center gap-1 text-[11px] font-medium text-[#667085] sm:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={2} />
          Immutable Shift Tally
        </span>
      </div>
    </div>
  );
}

interface CashflowHeaderProps {
  selectedMonth: string;
  onChangeMonth: (month: string) => void;
  onProfileClick: () => void;
}

/**
 * Compact AMS Owner Application Header for Fees & Collections.
 */
export function CashflowHeader({
  selectedMonth,
  onChangeMonth,
  onProfileClick,
}: CashflowHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md">
      <div className="border-b border-[#EAECF0]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
          {/* Left: ABHYASIKA POS + Fees */}
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#2684E8]">
              ABHYASIKA POS
            </p>
            <h1 className="text-[17px] font-semibold leading-tight text-[#101828] sm:text-[18px]">
              Fees
            </h1>
          </div>

          {/* Right: Month Selector + Owner Profile Icon */}
          <div className="flex items-center gap-2.5">
            <MonthSelector
              selectedMonth={selectedMonth}
              onChangeMonth={onChangeMonth}
              compact
            />

            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open Owner Profile"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.08)] transition-colors hover:bg-[#1D2939]"
            >
              <User className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </div>

      <AuditedLedgerBanner />
    </header>
  );
}
