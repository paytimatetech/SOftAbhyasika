import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import {
  fetchMyAttendance,
  type LiveStudentAttendanceResponse,
} from '../../services/studentApi';
import { AttendanceCalendarCard } from './AttendanceCalendarCard';
import { MonthlyAttendanceOverviewCard } from './MonthlyAttendanceOverviewCard';
import { RecentAttendanceSection } from './RecentAttendanceSection';
import { StudentAttendanceHeader } from './StudentAttendanceHeader';

interface StudentAttendanceViewProps {
  onBack: () => void;
  onOpenQrScanner: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Full-screen responsive Student Attendance Management screen (Live PostgreSQL).
 */
export function StudentAttendanceView({
  onBack,
  onOpenQrScanner,
  onProfileClick,
  onToast,
}: StudentAttendanceViewProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthKey);
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDate());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<LiveStudentAttendanceResponse | null>(null);

  const loadAttendance = useCallback(
    async (month: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchMyAttendance(month);
        setData(res);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Unable to load attendance logs';
        setError(msg);
        onToast(msg);
      } finally {
        setLoading(false);
      }
    },
    [onToast],
  );

  useEffect(() => {
    void loadAttendance(selectedMonth);
  }, [selectedMonth, loadAttendance]);

  const monthLabel = data?.monthLabel ?? selectedMonth;
  const sessions = data?.sessions ?? [];

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <StudentAttendanceHeader
        onBack={onBack}
        onQrScannerClick={onOpenQrScanner}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {loading && !data ? (
          <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center text-[13px] text-[#667085]">
            Loading your live attendance records…
          </div>
        ) : error && !data ? (
          <div className="rounded-[16px] border border-[#FECDCA] bg-white p-8 text-center shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
            <h3 className="text-[14px] font-semibold text-[#101828]">
              Could not load attendance
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">{error}</p>
            <button
              type="button"
              onClick={() => void loadAttendance(selectedMonth)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : data ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
            {/* Left Column: Monthly Overview + Calendar */}
            <div className="space-y-4 lg:col-span-6">
              <MonthlyAttendanceOverviewCard
                monthLabel={data.monthLabel}
                monthLongUpper={data.monthLongUpper}
                ratePct={data.summary.ratePct}
                presentDays={data.summary.presentDays}
                absentDays={data.summary.absentDays}
                lateDays={data.summary.lateDays}
              />

              <AttendanceCalendarCard
                monthValue={data.month}
                monthLabel={data.monthLabel}
                monthOptions={data.monthOptions}
                days={data.calendarDays}
                leadingBlanks={data.leadingBlanks}
                onChangeMonth={(m) => {
                  setSelectedMonth(m);
                  const opt = data.monthOptions.find((o) => o.value === m);
                  onToast(`Viewing attendance for ${opt?.label ?? m}`);
                }}
                selectedDay={selectedDay}
                onSelectDay={setSelectedDay}
              />
            </div>

            {/* Right Column: Recent Attendance Sessions + Full History */}
            <div className="lg:col-span-6">
              {sessions.length > 0 ? (
                <RecentAttendanceSection
                  sessions={sessions.map((s) => ({
                    ...s,
                    dayTag: s.monthShort,
                  }))}
                  onViewFullHistory={() => setHistoryOpen(true)}
                />
              ) : (
                <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
                  <h3 className="text-[14px] font-semibold text-[#101828]">
                    No Attendance Scans Yet
                  </h3>
                  <p className="mt-1 text-[12px] text-[#667085]">
                    Once you scan your pass at the library front desk for {monthLabel}, your
                    entry and exit sessions will appear here live.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </main>

      {/* Complete Monthly History Modal */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  COMPLETE MONTHLY LOG
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Attendance History • {monthLabel}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-[320px] space-y-2 overflow-y-auto pr-1 text-[12px]">
              {sessions.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3"
                >
                  <div>
                    <p className="font-semibold text-[#101828]">
                      {entry.dayNumber} {entry.monthShort} • {entry.title}
                    </p>
                    <p
                      className={`text-[10.5px] ${
                        entry.isAbsentMessage ? 'text-[#F04438]' : 'text-[#667085]'
                      }`}
                    >
                      {entry.timingOrMessage}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        entry.status === 'Absent'
                          ? 'bg-[#FEE4E2] text-[#F04438]'
                          : entry.status === 'Late'
                            ? 'bg-[#FFF4E5] text-[#F79009]'
                            : 'bg-[#EAF8F0] text-[#12B76A]'
                      }`}
                    >
                      {entry.status}
                    </span>
                    <p className="mt-1 text-[10.5px] font-semibold text-[#344054]">
                      {entry.duration}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              className="mt-4 w-full rounded-full bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Close History
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
