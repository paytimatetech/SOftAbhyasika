import { ChevronRight, Receipt } from 'lucide-react';

interface FeesAndAttendanceSectionProps {
  pendingInr?: number;
  dueLabel?: string;
  feeStatusLabel?: string;
  attendanceRatePct?: number;
  presentDays?: number;
  absentDays?: number;
  lateDays?: number;
  onViewFees: () => void;
  onViewAttendanceLogs: () => void;
}

/**
 * Side-by-side equal-width Fees and Attendance summary cards bound to live PostgreSQL student records.
 */
export function FeesAndAttendanceSection({
  pendingInr = 0,
  dueLabel = 'No pending dues',
  feeStatusLabel = 'Clear',
  attendanceRatePct = 0,
  presentDays = 0,
  absentDays = 0,
  lateDays = 0,
  onViewFees,
  onViewAttendanceLogs,
}: FeesAndAttendanceSectionProps) {
  const hasDue = pendingInr > 0;

  return (
    <section
      aria-label="Fees and Attendance Statistics"
      className="grid grid-cols-2 gap-3"
    >
      {/* Card 1: Fees */}
      <article className="flex flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-4">
        <div>
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <Receipt className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.9} />
              <span className="text-[11.5px] font-semibold text-[#101828]">Fees</span>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                hasDue
                  ? 'bg-[#FFF4DE] text-[#F79009]'
                  : 'bg-[#EAF8F0] text-[#12B76A]'
              }`}
            >
              {feeStatusLabel}
            </span>
          </div>

          <p className="mt-2.5 text-[20px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[22px]">
            ₹{pendingInr.toLocaleString('en-IN')}
          </p>
          <p
            className={`mt-0.5 text-[10.5px] font-semibold ${
              hasDue ? 'text-[#F04438]' : 'text-[#12B76A]'
            }`}
          >
            {dueLabel}
          </p>
          <p className="mt-1 text-[10px] leading-snug text-[#667085]">
            {hasDue ? 'Pay at desk or view details.' : 'All invoices settled.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onViewFees}
          className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#F2F4F7] px-3 py-2 text-[11px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <span>View Fees</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#667085]" strokeWidth={2} />
        </button>
      </article>

      {/* Card 2: Attendance */}
      <article className="flex flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-4">
        <div>
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11.5px] font-semibold text-[#101828]">
              Attendance
            </span>
            <span className="rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[9.5px] font-semibold text-[#667085]">
              This Month
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[22px]">
              {attendanceRatePct}%
            </span>
            <span className="text-[10.5px] font-semibold text-[#12B76A]">
              {presentDays > 0 ? 'On Track' : 'New'}
            </span>
          </div>

          {/* 3-Column Mini Summary */}
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-[9px] bg-[#F7F8FA] px-1.5 py-1.5 text-center text-[9.5px]">
            <div>
              <p className="font-bold text-[#101828]">{presentDays}d</p>
              <p className="text-[#667085]">Present</p>
            </div>
            <div className="border-x border-[#EAECF0]">
              <p className="font-bold text-[#F04438]">{absentDays}d</p>
              <p className="text-[#667085]">Absent</p>
            </div>
            <div>
              <p className="font-bold text-[#F79009]">{lateDays}d</p>
              <p className="text-[#667085]">Late</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewAttendanceLogs}
          className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#F2F4F7] px-3 py-2 text-[11px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <span>View Logs</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#667085]" strokeWidth={2} />
        </button>
      </article>
    </section>
  );
}
