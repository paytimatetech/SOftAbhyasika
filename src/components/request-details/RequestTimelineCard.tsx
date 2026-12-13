import { Check, Clock } from 'lucide-react';
import type { StudentRequestTrackingStatus } from '../../types/dashboard';

interface RequestTimelineCardProps {
  status: StudentRequestTrackingStatus;
}

/**
 * Vertical 3-step progress timeline card (Submitted -> Under Review -> Decision).
 */
export function RequestTimelineCard({ status }: RequestTimelineCardProps) {
  const isCancelled = status === 'Cancelled';

  return (
    <section
      aria-label="Request Timeline"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13.5px] font-semibold text-[#101828]">Request Timeline</h3>
        <span
          className={`text-[11px] font-semibold ${
            isCancelled ? 'text-[#667085]' : 'text-[#C78320]'
          }`}
        >
          {isCancelled ? 'Closed' : 'Step 2 of 3'}
        </span>
      </div>

      {/* Vertical 3-Step Timeline */}
      <div className="relative mt-4 space-y-5 pl-1">
        {/* Step 1: Submitted (Completed) */}
        <div className="relative flex items-start gap-3">
          <span
            aria-hidden="true"
            className="absolute left-[11px] top-6 h-[calc(100%+12px)] w-[2px] bg-[#EAECF0]"
          />
          <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#101828] text-white">
            <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-[#101828]">Submitted</p>
            <p className="mt-0.5 text-[10.5px] text-[#667085]">
              06 Oct 2026 • 09:42 AM
            </p>
          </div>
        </div>

        {/* Step 2: Under Review (Current) */}
        <div className="relative flex items-start gap-3">
          <span
            aria-hidden="true"
            className="absolute left-[11px] top-6 h-[calc(100%+12px)] w-[2px] bg-[#EAECF0]"
          />
          <span
            className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
              isCancelled
                ? 'bg-[#F2F4F7] ring-4 ring-[#F2F4F7]'
                : 'bg-[#C78320] ring-4 ring-[#FFF4E5]'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-white" />
          </span>
          <div>
            <p
              className={`text-[12.5px] font-semibold ${
                isCancelled ? 'text-[#667085]' : 'text-[#C78320]'
              }`}
            >
              Under Review
            </p>
            <p className="mt-0.5 text-[10.5px] text-[#667085]">
              {isCancelled
                ? 'Withdrawn by student prior to coordinator decision'
                : 'Pending Desk Coordinator Review'}
            </p>
          </div>
        </div>

        {/* Step 3: Decision (Upcoming) */}
        <div className="relative flex items-start gap-3">
          <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7]">
            <span className="h-2 w-2 rounded-full bg-[#98A2B3]" />
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-[#667085]">
              {isCancelled ? 'Cancelled' : 'Decision'}
            </p>
            <p className="mt-0.5 text-[10.5px] text-[#98A2B3]">
              {isCancelled ? 'Queue slot released' : 'Not yet available'}
            </p>
          </div>
        </div>
      </div>

      {/* Notice */}
      <div className="mt-4 flex items-start gap-2 rounded-[11px] bg-[#F2F4F7] p-3 text-[10.5px] leading-relaxed text-[#667085]">
        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#475467]" strokeWidth={1.9} />
        <span>
          Library administrators typically resolve seat relocation inquiries within 24
          hours.
        </span>
      </div>
    </section>
  );
}
