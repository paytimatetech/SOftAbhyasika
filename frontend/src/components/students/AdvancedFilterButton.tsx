import { SlidersHorizontal } from 'lucide-react';

interface AdvancedFilterButtonProps {
  count: number;
  onClick?: () => void;
}

/**
 * Filter toolbar trigger button with outline icon and active filter count badge.
 */
export function AdvancedFilterButton({ count, onClick }: AdvancedFilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:bg-[#F7F8FA]"
    >
      <SlidersHorizontal className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.75} />
      <span>Filters</span>
      {count > 0 && (
        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#101828] px-1 text-[10px] font-semibold tabular-nums text-white">
          {count}
        </span>
      )}
    </button>
  );
}
