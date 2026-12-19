import { History } from 'lucide-react';
import type { StudentAttendanceSession } from '../../types/dashboard';

interface RecentAttendanceSectionProps {
  sessions: StudentAttendanceSession[];
  onViewFullHistory: () => void;
}

/**
 * Recent Attendance session cards list + full-width View Full History pill button.
 */
export function RecentAttendanceSection({
  sessions,
  onViewFullHistory,
}: RecentAttendanceSectionProps) {
  return (
    <section aria-label="Recent Attendance" className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-[13.5px] font-semibold text-[#101828]">
          Recent Attendance
        </h2>
        <span className="text-[11px] font-medium text-[#667085]">
          {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
        </span>
      </div>

      {/* Session Cards */}
      <div className="space-y-2.5">
        {sessions.map((session) => {
          const isAbsent = session.status === 'Absent';

          return (
            <article
              key={session.id}
              className="flex items-center justify-between gap-3 rounded-[15px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
            >
              {/* Left Date Container + Session Info */}
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-11 shrink-0 flex-col items-center justify-center rounded-[11px] bg-[#F2F4F7] text-center">
                  <span className="text-[14px] font-bold leading-none text-[#101828]">
                    {session.dayNumber}
                  </span>
                  <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                    {session.monthShort}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-[12.5px] font-semibold text-[#101828]">
                      {session.title}
                    </h3>
                    {session.isTodayBadge ? (
                      <span className="rounded-full bg-[#DCE6FF] px-2 py-0.5 text-[9.5px] font-semibold text-[#101828]">
                        {session.dayTag}
                      </span>
                    ) : (
                      <span className="text-[10.5px] font-medium text-[#667085]">
                        • {session.dayTag}
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-1 text-[11px] ${
                      session.isAbsentMessage
                        ? 'font-medium text-[#F04438]'
                        : 'text-[#667085]'
                    }`}
                  >
                    {session.timingOrMessage}
                  </p>
                </div>
              </div>

              {/* Right Status Badge + Duration */}
              <div className="shrink-0 text-right">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    isAbsent
                      ? 'bg-[#FEE4E2] text-[#F04438]'
                      : 'bg-[#EAF8F0] text-[#12B76A]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isAbsent ? 'bg-[#F04438]' : 'bg-[#12B76A]'
                    }`}
                  />
                  <span>{session.status}</span>
                </span>

                <p className="mt-1.5 text-[11px] font-semibold tabular-nums text-[#344054]">
                  {session.duration}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* View Full History Button */}
      <button
        type="button"
        onClick={onViewFullHistory}
        className="mt-1 inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[#EAECF0] bg-white px-5 text-[12.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:bg-[#F2F4F7]"
      >
        <History className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
        <span>View Full History</span>
      </button>
    </section>
  );
}
