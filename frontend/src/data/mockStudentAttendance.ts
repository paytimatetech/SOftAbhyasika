import type {
  StudentAttendanceCalendarDay,
  StudentAttendanceSession,
} from '../types/dashboard';

export const STUDENT_ATTENDANCE_MONTH_OPTIONS = ['Oct 2026', 'Sep 2026'];

export const WEEKDAY_HEADERS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

// October 2026 begins on Thursday -> 3 leading blank cells (Mo, Tu, We)
export const OCT_2026_LEADING_BLANKS = 3;

export const OCT_2026_CALENDAR_DAYS: StudentAttendanceCalendarDay[] = Array.from(
  { length: 31 },
  (_, idx) => {
    const day = idx + 1;
    const label = String(day).padStart(2, '0');

    if (day > 6) {
      return {
        day,
        label,
        state: 'upcoming',
        timing: 'Scheduled Morning Shift',
        duration: '—',
      };
    }

    if (day === 4) {
      return {
        day,
        label,
        state: 'absent',
        timing: 'No entry recorded.',
        duration: '0h 00m',
      };
    }

    if (day === 3) {
      return {
        day,
        label,
        state: 'late',
        timing: '08:38 AM – 11:45 AM',
        duration: '3h 07m',
      };
    }

    if (day === 5) {
      return {
        day,
        label,
        state: 'present',
        timing: '08:05 AM – 11:11 AM',
        duration: '3h 06m',
      };
    }

    if (day === 6) {
      return {
        day,
        label,
        state: 'present',
        timing: '08:02 AM – 11:52 AM',
        duration: '3h 50m',
      };
    }

    return {
      day,
      label,
      state: 'present',
      timing: '06:15 AM – 11:50 AM',
      duration: '5h 35m',
    };
  },
);

export const SEP_2026_CALENDAR_DAYS: StudentAttendanceCalendarDay[] = Array.from(
  { length: 30 },
  (_, idx) => {
    const day = idx + 1;
    const label = String(day).padStart(2, '0');

    if (day === 9 || day === 21) {
      return {
        day,
        label,
        state: 'absent',
        timing: 'No entry recorded.',
        duration: '0h 00m',
      };
    }
    if (day === 14) {
      return {
        day,
        label,
        state: 'late',
        timing: '08:42 AM – 11:55 AM',
        duration: '3h 13m',
      };
    }
    return {
      day,
      label,
      state: 'present',
      timing: '06:20 AM – 11:45 AM',
      duration: '5h 25m',
    };
  },
);

export const RECENT_STUDENT_ATTENDANCE_SESSIONS: StudentAttendanceSession[] = [
  {
    id: 'sas-1',
    dayNumber: '06',
    monthShort: 'OCT',
    title: 'Morning Shift',
    dayTag: 'Today',
    isTodayBadge: true,
    timingOrMessage: '08:02 AM – 11:52 AM',
    status: 'Present',
    duration: '3h 50m',
  },
  {
    id: 'sas-2',
    dayNumber: '05',
    monthShort: 'OCT',
    title: 'Morning Shift',
    dayTag: 'Yesterday',
    timingOrMessage: '08:05 AM – 11:11 AM',
    status: 'Present',
    duration: '3h 06m',
  },
  {
    id: 'sas-3',
    dayNumber: '04',
    monthShort: 'OCT',
    title: 'Morning Shift',
    dayTag: 'Thursday',
    timingOrMessage: 'No entry recorded.',
    isAbsentMessage: true,
    status: 'Absent',
    duration: '0h 00m',
  },
];

export const FULL_STUDENT_ATTENDANCE_HISTORY: StudentAttendanceSession[] = [
  ...RECENT_STUDENT_ATTENDANCE_SESSIONS,
  {
    id: 'sas-4',
    dayNumber: '03',
    monthShort: 'OCT',
    title: 'Morning Shift',
    dayTag: 'Saturday',
    timingOrMessage: '08:38 AM – 11:45 AM (Late)',
    status: 'Late',
    duration: '3h 07m',
  },
  {
    id: 'sas-5',
    dayNumber: '02',
    monthShort: 'OCT',
    title: 'Morning Shift',
    dayTag: 'Friday',
    timingOrMessage: '06:15 AM – 11:50 AM',
    status: 'Present',
    duration: '5h 35m',
  },
  {
    id: 'sas-6',
    dayNumber: '01',
    monthShort: 'OCT',
    title: 'Morning Shift',
    dayTag: 'Thursday',
    timingOrMessage: '06:12 AM – 11:55 AM',
    status: 'Present',
    duration: '5h 43m',
  },
];
