import { Calendar, ChevronDown } from 'lucide-react';
import type { LiveStudentAttendanceResponse } from '../../services/studentApi';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface AttendanceCalendarCardProps {
  monthValue: string;
  monthLabel: string;
  monthOptions: LiveStudentAttendanceResponse['monthOptions'];
  days: LiveStudentAttendanceResponse['calendarDays'];
  leadingBlanks: number;
  onChangeMonth: (monthValue: string) => void;
  selectedDay: number;
  onSelectDay: (day: number) => void;
}

/**
 * Monthly Attendance Calendar card driven by live PostgreSQL attendance logs.
 */
export function AttendanceCalendarCard({
  monthValue,
  monthLabel,
  monthOptions,
  days,
  leadingBlanks,
  onChangeMonth,
  selectedDay,
  onSelectDay,
}: AttendanceCalendarCardProps) {
  const selectedDayInfo = days.find((d) => d.day === selectedDay) ?? days[0];

  return (
    <section
      aria-label="Attendance Calendar"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      {/* Calendar Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
          <h2 className="text-[13.5px] font-semibold text-[#101828]">
            Attendance Calendar
          </h2>
        </div>

        <div className="relative inline-flex items-center">
          <select
            aria-label="Select attendance calendar month"
            value={monthValue}
            onChange={(e) => {
              onChangeMonth(e.target.value);
              onSelectDay(1);
            }}
            className="appearance-none rounded-full border border-[#EAECF0] bg-[#F2F4F7] py-1 pl-3 pr-7 text-[11px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
          >
            {monthOptions.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#667085]"
            strokeWidth={2}
          />
        </div>
      </div>

      {/* Attendance Status Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-3 border-b border-[#EAECF0] pb-3 text-[10px] font-medium text-[#667085]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#12B76A]" />
          Present
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#F04438]" />
          Absent
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#F79009]" />
          Late
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#D0D5DD]" />
          Upcoming
        </span>
      </div>

      {/* Weekday Header */}
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_HEADERS.map((wd) => (
          <span
            key={wd}
            className="py-1 text-[10.5px] font-semibold text-[#667085]"
          >
            {wd}
          </span>
        ))}
      </div>

      {/* Calendar Date Grid */}
      <div className="mt-1 grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: leadingBlanks }).map((_, i) => (
          <div key={`blank-${i}`} className="h-10" />
        ))}

        {days.map((item) => {
          const isSelected = item.day === selectedDay;
          const isUpcoming = item.state === 'upcoming';

          const dotColor =
            item.state === 'present'
              ? 'bg-[#12B76A]'
              : item.state === 'absent'
                ? 'bg-[#F04438]'
                : item.state === 'late'
                  ? 'bg-[#F79009]'
                  : null;

          return (
            <button
              key={item.day}
              type="button"
              onClick={() => onSelectDay(item.day)}
              aria-current={isSelected ? 'date' : undefined}
              className="flex h-10 flex-col items-center justify-center gap-0.5 rounded-[10px] transition-colors hover:bg-[#F7F8FA]"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11.5px] font-semibold tabular-nums transition-colors ${
                  isSelected
                    ? 'bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.2)]'
                    : isUpcoming
                      ? 'text-[#98A2B3]'
                      : 'text-[#101828]'
                }`}
              >
                {item.label}
              </span>

              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dotColor ?? 'bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Selected Date Summary Strip */}
      {selectedDayInfo && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#F2F4F7] px-3 py-2 text-[11px]">
          <span className="font-semibold text-[#101828]">
            {selectedDayInfo.label} {monthLabel.split(' ')[0]} •{' '}
            <span className="capitalize">{selectedDayInfo.state}</span>
          </span>
          <span className="text-[#667085]">
            {selectedDayInfo.timing} ({selectedDayInfo.duration})
          </span>
        </div>
      )}
    </section>
  );
}
