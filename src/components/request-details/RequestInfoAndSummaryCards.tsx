import { Armchair, ArrowRight, LayoutGrid, Quote } from 'lucide-react';
import type { StudentRequestTrackingStatus } from '../../types/dashboard';

export function RequestStatusPill({
  status,
}: {
  status: StudentRequestTrackingStatus;
}) {
  const styles: Record<StudentRequestTrackingStatus, { wrap: string; dot: string }> = {
    Pending: {
      wrap: 'bg-[#FFF4E5] text-[#C78320]',
      dot: 'bg-[#C78320]',
    },
    'Under Review': {
      wrap: 'bg-[#FFF4E5] text-[#C78320]',
      dot: 'bg-[#C78320]',
    },
    Approved: {
      wrap: 'bg-[#EAF8F0] text-[#12B76A]',
      dot: 'bg-[#12B76A]',
    },
    Rejected: {
      wrap: 'bg-[#FEE4E2] text-[#F04438]',
      dot: 'bg-[#F04438]',
    },
    Cancelled: {
      wrap: 'bg-[#F2F4F7] text-[#667085]',
      dot: 'bg-[#667085]',
    },
  };

  const active = styles[status];

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${active.wrap}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active.dot}`} />
      <span>{status}</span>
    </span>
  );
}

/**
 * Top Request Information card with Seat Change title, REQ-2026-1042 ID, status pill, and submission metadata.
 */
export function RequestInfoCard({
  status,
}: {
  status: StudentRequestTrackingStatus;
}) {
  return (
    <section
      aria-label="Request Information"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-2.5 border-b border-[#EAECF0] pb-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F2F4F7] text-[#101828]">
            <LayoutGrid className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[14.5px] font-semibold leading-tight text-[#101828]">
              Seat Change
            </h2>
            <p className="mt-0.5 text-[10.5px] font-medium text-[#667085]">
              REQ-2026-1042
            </p>
          </div>
        </div>

        <RequestStatusPill status={status} />
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-3 text-[11px]">
        <div>
          <p className="text-[10px] font-medium text-[#667085]">Submitted Date</p>
          <p className="mt-0.5 font-semibold text-[#101828]">
            06 Oct 2026 • 09:42 AM
          </p>
        </div>

        <div className="text-right sm:text-left">
          <p className="text-[10px] font-medium text-[#667085]">Library Hall</p>
          <p className="mt-0.5 font-semibold text-[#101828]">
            Study Hall A • Ground Fl.
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Request Summary card showing Current Seat A-24 vs Requested Seat A-31, quote reason, and shift/hall rows.
 */
export function RequestSummaryCard() {
  return (
    <section
      aria-label="Request Summary"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13.5px] font-semibold text-[#101828]">Request Summary</h3>
        <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#667085]">
          Relocation
        </span>
      </div>

      {/* Seat Comparison Container */}
      <div className="mt-3.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-[14px] bg-[#F2F4F7] p-3.5">
        {/* Left: Current Seat */}
        <div className="min-w-0">
          <p className="text-[9.5px] font-medium text-[#667085]">Current Seat</p>
          <div className="mt-1 flex items-center gap-1.5">
            <Armchair className="h-4 w-4 shrink-0 text-[#475467]" strokeWidth={1.9} />
            <span className="text-[16px] font-bold text-[#101828]">A-24</span>
          </div>
          <p className="mt-1.5 text-[9.5px] font-medium text-[#667085]">Current Zone</p>
          <p className="truncate text-[10.5px] font-semibold text-[#344054]">
            Row A • Standard Desk
          </p>
        </div>

        {/* Center: Circular Arrow */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAECF0] bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </div>

        {/* Right: Requested Seat */}
        <div className="min-w-0 text-right">
          <p className="text-[9.5px] font-medium text-[#667085]">Requested Seat</p>
          <div className="mt-1 flex items-center justify-end gap-1.5">
            <Armchair className="h-4 w-4 shrink-0 text-[#C78320]" strokeWidth={1.9} />
            <span className="text-[16px] font-bold text-[#C78320]">A-31</span>
          </div>
          <p className="mt-1.5 text-[9.5px] font-medium text-[#667085]">Target Zone</p>
          <p className="truncate text-[10.5px] font-semibold text-[#101828]">
            Quiet Window • Garden View
          </p>
        </div>
      </div>

      {/* Submitted Reason */}
      <div className="mt-3.5">
        <p className="text-[10.5px] font-medium text-[#667085]">Submitted Reason</p>
        <div className="mt-1.5 flex items-start gap-2 rounded-[11px] bg-[#F2F4F7] p-3">
          <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#667085]" strokeWidth={1.9} />
          <p className="text-[11.5px] italic text-[#344054]">
            &ldquo;Would like a quieter location.&rdquo;
          </p>
        </div>
      </div>

      {/* Additional Allocation Information Rows */}
      <div className="mt-3.5 divide-y divide-[#EAECF0] border-t border-[#EAECF0] text-[11px]">
        <div className="flex items-center justify-between gap-2 py-2.5">
          <span className="font-medium text-[#667085]">Shift Allocation</span>
          <span className="font-semibold text-[#101828]">
            Morning (06:00 AM – 12:00 PM)
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2.5 pb-0.5">
          <span className="font-medium text-[#667085]">Hall Category</span>
          <span className="font-semibold text-[#101828]">
            Air-Conditioned Silence Wing
          </span>
        </div>
      </div>
    </section>
  );
}
