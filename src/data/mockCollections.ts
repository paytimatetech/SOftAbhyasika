import type {
  CashflowFilterTabId,
  CashflowLedgerRecord,
  CashflowSummaryCardItem,
  IntakeTrendBar,
} from '../types/dashboard';

export const MONTH_SELECTOR_OPTIONS = ['Oct 2026', 'Sep 2026', 'Aug 2026'];

export const CASHFLOW_SUMMARY_CARDS: CashflowSummaryCardItem[] = [
  {
    id: 'collected',
    label: 'Collected (Oct)',
    amount: '₹1,28,450',
    subtext: '+14.2% vs Sep.',
    indicatorVariant: 'green',
  },
  {
    id: 'outstanding',
    label: 'Outstanding',
    amount: '₹28,400',
    subtext: '14 unpaid desks.',
    indicatorVariant: 'amber',
  },
  {
    id: 'overdue-slips',
    label: 'Overdue Slips',
    amount: '8 Accounts',
    subtext: 'Require reminder.',
    indicatorVariant: 'action-badge',
    badgeText: 'Action',
  },
  {
    id: 'receipts-cut',
    label: 'Receipts Cut',
    amount: '64',
    subtext: 'Avg ticket ₹2,006.',
    indicatorVariant: 'none',
  },
];

export const SEVEN_DAY_INTAKE_DATA: IntakeTrendBar[] = [
  { id: 'd1', dayLabel: 'F 02', valueLabel: '6.2k', valueAmount: 6.2 },
  { id: 'd2', dayLabel: 'S 03', valueLabel: '6.8k', valueAmount: 6.8 },
  { id: 'd3', dayLabel: 'S 04', valueLabel: '2.5k', valueAmount: 2.5 },
  { id: 'd4', dayLabel: 'M 05', valueLabel: '6.9k', valueAmount: 6.9 },
  { id: 'd5', dayLabel: 'T 06', valueLabel: '4.1k', valueAmount: 4.1 },
  { id: 'd6', dayLabel: 'W 07', valueLabel: '6.6k', valueAmount: 6.6 },
  { id: 'd7', dayLabel: 'Today', valueLabel: '6.3k', valueAmount: 6.3, isToday: true },
];

export const CASHFLOW_FILTER_TABS: {
  id: CashflowFilterTabId;
  label: string;
  count: number;
  hasRedDot?: boolean;
}[] = [
  { id: 'all', label: 'All', count: 72 },
  { id: 'pending', label: 'Pending', count: 14 },
  { id: 'overdue', label: 'Overdue', count: 8, hasRedDot: true },
  { id: 'paid', label: 'Paid', count: 50 },
];

export const INITIAL_CASHFLOW_RECORDS: CashflowLedgerRecord[] = [
  {
    id: 'cf-1',
    studentName: 'Rahul Sharma',
    desk: 'A-24',
    studentId: 'AMS-00124',
    shift: 'Morning Shift (06:00–14:00)',
    invoiceAmount: 2500,
    status: 'pending',
    statusText: 'Pending • Due in 2d',
    invoiceRef: '#AMS-INV-124',
    termOrDateLabel: 'Term',
    termOrDateValue: 'Oct Monthly',
  },
  {
    id: 'cf-2',
    studentName: 'Amit Patil',
    desk: 'B-12',
    studentId: 'AMS-00125',
    shift: 'Evening Shift (14:00–22:00)',
    invoiceAmount: 1800,
    status: 'overdue',
    statusText: 'Overdue 2 days',
    invoiceRef: '#AMS-INV-125',
    termOrDateLabel: 'Original Due',
    termOrDateValue: '06 Oct 2026',
  },
  {
    id: 'cf-3',
    studentName: 'Sneha Joshi',
    desk: 'C-08',
    studentId: 'AMS-00126',
    shift: 'Morning Slot • Paid via UPI',
    invoiceAmount: 2500,
    status: 'paid',
    statusText: 'Paid (05 Oct)',
    invoiceRef: '#AMS-INV-122',
    termOrDateLabel: 'Reference',
    termOrDateValue: 'UPI/2169448',
    secondaryDetailLabel: 'Signed by',
    secondaryDetailValue: 'Cashier Desk #01',
    paymentMethod: 'UPI',
    paymentReference: 'UPI/2169448',
    clearanceStatus: 'Cleared',
    signedBy: 'Cashier Desk #01',
  },
  {
    id: 'cf-4',
    studentName: 'Priya Shah',
    desk: 'B-18',
    studentId: 'AMS-00127',
    shift: 'Full Day Reserve (Quarterly Plan)',
    invoiceAmount: 7000,
    status: 'overdue',
    statusText: 'Overdue 10 days',
    invoiceRef: '#AMS-INV-120',
    termOrDateLabel: 'Due',
    termOrDateValue: '28 Sep 2026',
  },
];
