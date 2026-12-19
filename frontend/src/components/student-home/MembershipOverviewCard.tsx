import { BadgeCheck, ChevronRight } from 'lucide-react';

interface MembershipOverviewCardProps {
  planName?: string | null;
  validUntil?: string | null;
  daysRemaining?: number;
  validityPct?: number;
  onOpenMembership: () => void;
}

/**
 * Compact Membership Overview card bound to real PostgreSQL admission validity.
 */
export function MembershipOverviewCard({
  planName,
  validUntil,
  daysRemaining = 0,
  validityPct = 0,
  onOpenMembership,
}: MembershipOverviewCardProps) {
  const hasPlan = Boolean(planName);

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
          <span>{planName || 'No Active Plan'}</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#667085]" strokeWidth={2} />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-medium text-[#667085]">
          {hasPlan ? `Valid until ${validUntil}` : 'Complete admission at front desk'}
        </span>
        <span className="font-semibold text-[#101828]">
          {hasPlan ? `${daysRemaining} days remaining` : 'Inactive'}
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={hasPlan ? validityPct : 0}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EAECF0]"
      >
        <div
          className="h-full rounded-full bg-[#101828] transition-all"
          style={{ width: `${hasPlan ? validityPct : 0}%` }}
        />
      </div>
    </section>
  );
}
