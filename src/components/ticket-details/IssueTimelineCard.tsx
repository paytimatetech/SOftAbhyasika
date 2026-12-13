import { Check, GitCommitHorizontal } from 'lucide-react';
import { TICKET_TIMELINE_EVENTS } from '../../data/mockTicketDetails';

/**
 * White rounded Issue Timeline card connecting Submitted, In Progress, and Resolved stages.
 */
export function IssueTimelineCard() {
  return (
    <section
      aria-label="Issue Timeline"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-start gap-2.5 border-b border-[#EAECF0] pb-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#F2F4F7] text-[#101828]">
          <GitCommitHorizontal className="h-4 w-4" strokeWidth={1.9} />
        </span>
        <div>
          <h3 className="text-[13.5px] font-semibold text-[#101828]">Issue Timeline</h3>
          <p className="mt-0.5 text-[10.5px] text-[#667085]">
            Actively tracked by facility operations.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-5 pl-1">
        {TICKET_TIMELINE_EVENTS.map((ev, index) => {
          const isLast = index === TICKET_TIMELINE_EVENTS.length - 1;

          return (
            <div key={ev.id} className="relative flex items-start gap-3">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute left-[11px] top-6 h-[calc(100%+12px)] w-[2px] bg-[#EAECF0]"
                />
              )}

              {ev.state === 'completed' ? (
                <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#101828] text-white">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                </span>
              ) : ev.state === 'active' ? (
                <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2684E8] ring-4 ring-[#EEF2FF]">
                  <span className="h-2 w-2 rounded-full bg-white" />
                </span>
              ) : (
                <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7]">
                  <span className="h-2 w-2 rounded-full bg-[#98A2B3]" />
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4
                    className={`text-[12.5px] font-semibold ${
                      ev.state === 'active'
                        ? 'text-[#2684E8]'
                        : ev.state === 'pending'
                          ? 'text-[#667085]'
                          : 'text-[#101828]'
                    }`}
                  >
                    {ev.title}
                  </h4>

                  <span
                    className={`text-[10.5px] font-medium ${
                      ev.state === 'pending' ? 'text-[#98A2B3]' : 'text-[#667085]'
                    }`}
                  >
                    {ev.rightText}
                  </span>
                </div>

                <p className="mt-0.5 text-[11px] leading-relaxed text-[#667085]">
                  {ev.description}
                </p>

                {ev.badgeText && (
                  <span className="mt-1.5 inline-block rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#344054]">
                    {ev.badgeText}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
