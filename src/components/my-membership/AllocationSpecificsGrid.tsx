import { Calendar, CalendarDays, Snowflake, Users } from 'lucide-react';
import { ALLOCATION_SPECIFICS } from '../../data/mockMyMembership';

const ALLOCATION_ICONS = {
  duration: Calendar,
  'seat-type': Snowflake,
  shift: Users,
  dates: CalendarDays,
};

/**
 * 2-column grid displaying Duration, Seat Type, Shift, and Dates allocation specifics.
 */
export function AllocationSpecificsGrid() {
  return (
    <section aria-label="Allocation Specifics" className="space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <h3 className="text-[12.5px] font-semibold text-[#101828]">Allocation Specifics</h3>
        <span className="text-[11px] font-medium text-[#667085]">Zone 02</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {ALLOCATION_SPECIFICS.map((card) => {
          const Icon = ALLOCATION_ICONS[card.id];
          return (
            <article
              key={card.id}
              className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                </span>
                <span className="text-[10.5px] font-medium text-[#667085]">
                  {card.label}
                </span>
              </div>

              <div className="mt-2.5">
                <p className="text-[13px] font-bold leading-snug text-[#101828]">
                  {card.mainValue}
                </p>
                <p className="mt-0.5 text-[10.5px] text-[#667085]">
                  {card.secondaryValue}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
