import { BadgeCheck, ChevronRight } from 'lucide-react';

interface MembershipOverviewCardProps {
  onOpenMembership: () => void;
}

/**
 * Compact Membership Overview card displaying Monthly AC Plan, remaining days, and 79% dark-navy validity progress bar.
 */
export function MembershipOverviewCard({
  onOpenMembership,
}: MembershipOverviewCardProps) {
  return (
    <section
      aria-label="Membership Overview"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
            <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.9} />
          </span>
          <h3 className="text-[13px] font-semibold text-[#101828]">Membership</h3>
        </div>

        <button
          type="button"
          onClick={onOpenMembership}
          className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] py-1 pl-2.5 pr-1.5 text-[10.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <span>Monthly AC Plan</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#667085]" strokeWidth={2} />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-medium text-[#667085]">Valid until 28 Oct 2026</span>
        <span className="font-semibold text-[#101828]">22 days remaining</span>
      </div>

      {/* Rounded Progress Bar (~79% remaining validity) */}
      <div
        role="progressbar"
        aria-valuenow={79}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EAECF0]"
      >
        <div className="h-full w-[79%] rounded-full bg-[#101828]" />
      </div>
    </section>
  );
}
