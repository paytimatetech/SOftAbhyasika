import { Check, Flag } from 'lucide-react';
import { ACTIVE_CYCLE_MILESTONES } from '../../data/mockMyMembership';
import type { MembershipTimelineMilestone } from '../../types/dashboard';

function TimelineMilestoneNode({ milestone }: { milestone: MembershipTimelineMilestone }) {
  if (milestone.state === 'completed') {
    return (
      <div className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#101828] text-white shadow-[0_2px_4px_rgba(16,24,40,0.16)]">
        <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
      </div>
    );
  }

  if (milestone.state === 'current') {
    return (
      <div className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#101828] shadow-[0_2px_6px_rgba(16,24,40,0.2)] ring-4 ring-[#F2F4F7]">
        <span className="h-2.5 w-2.5 rounded-full bg-white" />
      </div>
    );
  }

  return (
    <div className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] text-[#667085]">
      <Flag className="h-3.5 w-3.5" strokeWidth={1.9} />
    </div>
  );
}

/**
 * Horizontal 3-milestone membership cycle timeline card (Started -> Today -> Expiry).
 */
export function ActiveCycleTimelineCard() {
  return (
    <section
      aria-label="Active Cycle Timeline"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-semibold text-[#101828]">Active Cycle Timeline</h3>
        <span className="text-[11px] font-semibold text-[#667085]">Day 6 / 28</span>
      </div>

      {/* Horizontal Milestone Track */}
      <div className="relative mt-5 px-2">
        {/* Background Connecting Lines */}
        <div
          aria-hidden="true"
          className="absolute left-[16%] right-[16%] top-[13px] flex h-[2px]"
        >
          <div className="h-full w-1/2 rounded-l-full bg-[#101828]" />
          <div className="h-full w-1/2 rounded-r-full bg-[#EAECF0]" />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {ACTIVE_CYCLE_MILESTONES.map((ms) => (
            <div key={ms.id} className="flex flex-col items-center text-center">
              <TimelineMilestoneNode milestone={ms} />
              <p
                className={`mt-2 text-[11.5px] font-semibold ${
                  ms.state === 'upcoming' ? 'text-[#667085]' : 'text-[#101828]'
                }`}
              >
                {ms.label}
              </p>
              <p className="mt-0.5 text-[10px] font-medium text-[#98A2B3]">
                {ms.dateText}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
