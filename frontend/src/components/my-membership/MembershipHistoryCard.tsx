import { History } from 'lucide-react';
import { MEMBERSHIP_HISTORY_LIST } from '../../data/mockMyMembership';
import { MembershipStatusBadge } from './CurrentMembershipCard';

/**
 * Compact Membership History card displaying past Monthly AC cycles and Expired pills.
 */
export function MembershipHistoryCard() {
  return (
    <section
      aria-label="Membership History"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2 pb-3">
        <h3 className="text-[13px] font-semibold text-[#101828]">Membership History</h3>
        <span className="rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#667085]">
          Past Cycles
        </span>
      </div>

      <div className="divide-y divide-[#EAECF0] border-t border-[#EAECF0]">
        {MEMBERSHIP_HISTORY_LIST.map((entry) => (
          <div key={entry.id} className="flex items-center justify-between gap-3 py-3 last:pb-0">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
                <History className="h-4 w-4" strokeWidth={1.85} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-[#101828]">
                  {entry.planName}
                </p>
                <p className="mt-0.5 text-[10.5px] text-[#667085]">{entry.dateRange}</p>
              </div>
            </div>

            <MembershipStatusBadge status="EXPIRED" />
          </div>
        ))}
      </div>
    </section>
  );
}
