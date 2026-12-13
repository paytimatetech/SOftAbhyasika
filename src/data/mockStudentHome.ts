import type { NavTabId, StudentHomeRequestItem } from '../types/dashboard';

export const STUDENT_HOME_QUICK_ACTIONS: {
  id: 'my-seat' | 'fees-ledger' | 'attendance' | 'new-requests';
  title: string;
  subtitle: string;
  targetNav?: NavTabId;
}[] = [
  {
    id: 'my-seat',
    title: 'My Seat',
    subtitle: 'Desk A-24 & Plan',
    targetNav: 'my-membership',
  },
  {
    id: 'fees-ledger',
    title: 'Fees Ledger',
    subtitle: 'Receipts & dues',
    targetNav: 'student-fees',
  },
  {
    id: 'attendance',
    title: 'Attendance',
    subtitle: 'Daily check-in',
    targetNav: 'student-attendance',
  },
  {
    id: 'new-requests',
    title: 'New Requests',
    subtitle: 'Swap / Locker',
  },
];

export const INITIAL_STUDENT_RECENT_REQUEST: StudentHomeRequestItem = {
  id: 'req-std-1',
  title: 'Seat Swap Request',
  statusLabel: 'Pending Review',
  description: 'A-24 → B-12 (Corner Window)',
  submittedAt: 'Submitted Today, 9:15 AM',
};

export const STUDENT_HOME_BOTTOM_ITEMS: {
  id: 'home' | 'attendance' | 'fees' | 'requests' | 'more';
  label: string;
}[] = [
  { id: 'home', label: 'Home' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'fees', label: 'Fees' },
  { id: 'requests', label: 'Requests' },
  { id: 'more', label: 'More' },
];
