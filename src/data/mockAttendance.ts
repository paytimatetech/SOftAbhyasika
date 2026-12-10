import type { AttendanceActivityRecord, AttendanceFilterTabId } from '../types/dashboard';

export const ATTENDANCE_DATES = [
  { label: 'Thu, 22 Oct 2026', isCurrent: false },
  { label: 'Fri, 23 Oct 2026', isCurrent: false },
  { label: 'Today, 24 Oct 2026', isCurrent: true },
];

export const ATTENDANCE_FILTER_TABS: { id: AttendanceFilterTabId; label: string }[] = [
  { id: 'all', label: 'All Events (54)' },
  { id: 'checkin', label: 'Check-in Only' },
  { id: 'checkout', label: 'Check-out Only' },
];

export const INITIAL_ATTENDANCE_EVENTS: AttendanceActivityRecord[] = [
  {
    id: 'att-1',
    name: 'Aarav Patel',
    initials: 'AP',
    studentId: 'STU-1024',
    status: 'checkin',
    seat: 'A-12',
    zone: 'General Reading Hall',
    time: '09:12 AM IST',
    entryMethod: 'QR Scanner #01 (Front Gate)',
    actions: [
      { id: 'view', label: 'View' },
      { id: 'edit', label: 'Edit', locked: true },
    ],
  },
  {
    id: 'att-2',
    name: 'Neha Deshmukh',
    initials: 'ND',
    studentId: 'STU-1089',
    status: 'override-checkin',
    seat: 'B-04',
    zone: 'AC Cabin 2',
    time: '08:45 AM IST',
    entryMethod: 'Desk Staff Override',
    overrideWarning: {
      title: 'Manual Override Logged',
      detail:
        'QR Card misplaced. Verified via Govt Aadhaar (Last 4 digits: 8841) by Staff Rahul S. (Desk #1).',
    },
    actions: [
      { id: 'view', label: 'View' },
      { id: 'audit', label: 'Audit' },
    ],
  },
  {
    id: 'att-3',
    name: 'Rohan Kulkarni',
    initials: 'RK',
    studentId: 'STU-1015',
    status: 'checkout',
    seat: 'C-19',
    zone: 'Silent Zone',
    time: '08:30 AM IST',
    entryMethod: 'Turnstile Gate #02',
    additionalInfo: 'Session: 2h 15m',
    actions: [{ id: 'view', label: 'View' }],
  },
  {
    id: 'att-4',
    name: 'Pooja Hegde',
    initials: 'PH',
    studentId: 'STU-1102',
    status: 'checkin',
    seat: 'A-08',
    zone: 'General Reading',
    time: '07:15 AM IST',
    entryMethod: 'QR Scanner #02',
    actions: [
      { id: 'view', label: 'View' },
      { id: 'edit', label: 'Edit' },
    ],
  },
  {
    id: 'att-5',
    name: 'Vikram Jain',
    initials: 'VJ',
    studentId: 'STU-1055',
    status: 'auto-checkout',
    seat: 'D-02',
    zone: 'Dedicated Desk',
    time: '07:05 AM IST',
    entryMethod: 'Shift End Auto-Punch',
    additionalInfo: 'Night Slot Ended',
    actions: [{ id: 'view', label: 'View' }],
  },
];
