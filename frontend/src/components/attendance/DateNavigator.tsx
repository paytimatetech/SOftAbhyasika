import { Building2, Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';

interface DateNavigatorProps {
  dateLabel: string;
  isCurrent: boolean;
  onPrev: () => void;
  onNext: () => void;
  disablePrev?: boolean;
  disableNext?: boolean;
}

/**
 * Horizontal date navigation card with previous/next arrows, calendar icon, and CURRENT pill.
 */
export function DateNavigator({
  dateLabel,
  isCurrent,
  onPrev,
  onNext,
  disablePrev = false,
  disableNext = false,
}: DateNavigatorProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EAECF0] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] md:px-4">
      <button
        type="button"
        onClick={onPrev}
        disabled={disablePrev}
        aria-label="Previous day"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0] disabled:opacity-40"
      >
        <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={1.9} />
      </button>

      <div className="flex min-w-0 items-center justify-center gap-2.5">
        <Calendar className="h-[18px] w-[18px] shrink-0 text-[#2684E8]" strokeWidth={1.85} />
        <span className="truncate text-[14.5px] font-semibold text-[#101828] md:text-[15px]">
          {dateLabel}
        </span>
        {isCurrent && (
          <span className="shrink-0 rounded-full border border-[#A6F4C5] bg-[#ECFDF3] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#027A48]">
            CURRENT
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={disableNext}
        aria-label="Next day"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0] disabled:opacity-40"
      >
        <ChevronRight className="h-[18px] w-[18px]" strokeWidth={1.9} />
      </button>
    </div>
  );
}

interface ShiftSelectorChipsProps {
  branchLabel: string;
  shiftLabel: string;
  onBranchChipClick?: () => void;
  onShiftChipClick?: () => void;
}

/**
 * Horizontally scrollable branch and shift context chips.
 */
export function ShiftSelectorChips({
  branchLabel,
  shiftLabel,
  onBranchChipClick,
  onShiftChipClick,
}: ShiftSelectorChipsProps) {
  return (
    <div className="no-scrollbar -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
      <button
        type="button"
        onClick={onBranchChipClick}
        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#EAECF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:bg-[#F7F8FA]"
      >
        <Building2 className="h-4 w-4 text-[#2684E8]" strokeWidth={1.85} />
        <span>{branchLabel}</span>
      </button>

      <button
        type="button"
        onClick={onShiftChipClick}
        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#EAECF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:bg-[#F7F8FA]"
      >
        <Clock className="h-4 w-4 text-[#667085]" strokeWidth={1.85} />
        <span className="tabular-nums">{shiftLabel}</span>
      </button>
    </div>
  );
}
