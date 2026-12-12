import type {
  DailyInflowPoint,
  OperationalReportItem,
  ReportPeriodId,
} from '../types/dashboard';

export const REPORT_PERIOD_OPTIONS: {
  id: ReportPeriodId;
  label: string;
  rangeText: string;
  durationBadge: string;
  fiscalBadge: string;
  exportTag: string;
  collectionsAmount: string;
  targetText: string;
  activeStudents: string;
  growthText: string;
  occupancyPct: number;
  occupancyDesks: string;
  dailyAvgText: string;
}[] = [
  {
    id: 'today',
    label: 'Today',
    rangeText: '24 Oct 2026',
    durationBadge: '1 day',
    fiscalBadge: 'Live Shift',
    exportTag: '24 Oct 2026',
    collectionsAmount: '₹6,300',
    targetText: '₹7,000 (90%)',
    activeStudents: '218',
    growthText: '+2 today',
    occupancyPct: 79.2,
    occupancyDesks: '190/240 desks',
    dailyAvgText: 'Avg: ₹6,300/day',
  },
  {
    id: '7d',
    label: '7 Days',
    rangeText: '18 Oct 2026 – 24 Oct 2026',
    durationBadge: '7 days',
    fiscalBadge: 'Week 43',
    exportTag: '18–24 Oct 2026',
    collectionsAmount: '₹42,800',
    targetText: '₹45,000 (95%)',
    activeStudents: '218',
    growthText: '+4 this week',
    occupancyPct: 81.0,
    occupancyDesks: '194/240 desks',
    dailyAvgText: 'Avg: ₹6,114/day',
  },
  {
    id: 'month',
    label: 'Month',
    rangeText: '01 Oct 2026 – 31 Oct 2026',
    durationBadge: '31 days',
    fiscalBadge: 'Fiscal Q3',
    exportTag: 'Oct 2026',
    collectionsAmount: '₹1,28,450',
    targetText: '₹1,31,000 (98%)',
    activeStudents: '218',
    growthText: '+6 this month',
    occupancyPct: 82.5,
    occupancyDesks: '198/240 desks',
    dailyAvgText: 'Avg: ₹4,140/day',
  },
  {
    id: 'custom',
    label: 'Custom',
    rangeText: '01 Oct 2026 – 24 Oct 2026',
    durationBadge: '24 days',
    fiscalBadge: 'Custom Slice',
    exportTag: 'Custom Oct 2026',
    collectionsAmount: '₹1,09,200',
    targetText: '₹1,15,000 (95%)',
    activeStudents: '218',
    growthText: '+6 in range',
    occupancyPct: 82.5,
    occupancyDesks: '198/240 desks',
    dailyAvgText: 'Avg: ₹4,550/day',
  },
];

export const SEVEN_DAY_DAILY_INFLOW: DailyInflowPoint[] = [
  { id: 'in-1', label: '24 Oct', amount: 3650 },
  { id: 'in-2', label: '26 Oct', amount: 4280 },
  { id: 'in-3', label: '28 Oct', amount: 3890 },
  { id: 'in-4', label: '30 Oct', amount: 4460 },
  { id: 'in-5', label: 'Today', amount: 4920, isLatest: true },
];

export const OPERATIONAL_REPORTS: OperationalReportItem[] = [
  {
    id: 'rep-students',
    icon: 'students',
    title: 'Student Directory & Admissions',
    description:
      'Active students (218), new admissions (24), paused accounts (6), and vacated desks (4).',
    metricBadge: '248 Total Records',
    exportLabel: 'CSV',
    exportType: 'csv',
    sampleColumns: ['Student ID', 'Name', 'Desk', 'Plan Status'],
    sampleRows: [
      ['STU-1024', 'Aarav Patel', 'A-12', 'Active • AC Reserved'],
      ['STU-1089', 'Priya Sharma', 'B-04', 'Active • Full Day'],
      ['STU-0942', 'Rohan Deshmukh', 'Hold', 'Paused (Resumes 01 Nov)'],
    ],
  },
  {
    id: 'rep-seats',
    icon: 'seats',
    title: 'Seat Utilization & Capacity',
    description:
      'Shift breakdown: 198 occupied desks, 42 available, 2 under repair/maintenance. Net occupancy 82.5%.',
    metricBadge: 'Real-time Matrix',
    exportLabel: 'PDF',
    exportType: 'pdf',
    sampleColumns: ['Zone', 'Occupied', 'Vacant', 'Maintenance'],
    sampleRows: [
      ['Study Hall A', '52', '06', '02'],
      ['Study Hall B', '78', '18', '00'],
      ['Silent Cubicles', '68', '18', '00'],
    ],
  },
  {
    id: 'rep-attendance',
    icon: 'attendance',
    title: 'Student Attendance & Shift Logs',
    description:
      'Daily check-in/out timestamps, absentee lists, late arrivals grouped by Morning, Evening, and Night shifts.',
    metricBadge: '96.4% Avg Presence',
    exportLabel: 'CSV',
    exportType: 'csv',
    sampleColumns: ['Shift Window', 'Present', 'Late', 'Presence %'],
    sampleRows: [
      ['Morning (06:00–14:00)', '108', '4', '97.2%'],
      ['Evening (14:00–22:00)', '64', '3', '95.8%'],
      ['Night Owl (22:00–06:00)', '26', '1', '96.1%'],
    ],
  },
  {
    id: 'rep-fees',
    icon: 'fees',
    title: 'Fee Collections & Dues Ledger',
    description:
      'Receipts cut (64), cash vs UPI breakdown, ₹28,400 outstanding across 8 overdue accounts.',
    metricBadge: '₹1,28,450 Cleared',
    exportLabel: 'Tax PDF',
    exportType: 'pdf',
    sampleColumns: ['Invoice Ref', 'Mode', 'Amount', 'Status'],
    sampleRows: [
      ['#AMS-INV-122', 'UPI/2169448', '₹2,500', 'Cleared'],
      ['#AMS-INV-124', 'Pending', '₹2,500', 'Due in 2d'],
      ['#AMS-INV-125', 'Overdue', '₹1,800', '2d Overdue'],
    ],
  },
  {
    id: 'rep-renewals',
    icon: 'renewals',
    title: 'Membership Renewals & Expiries',
    description:
      '14 plans expiring within 7 days, 32 auto-renewals scheduled, renewal rate 88.2%.',
    metricBadge: '14 Due Soon',
    exportLabel: 'CSV',
    exportType: 'csv',
    sampleColumns: ['Member', 'Desk', 'Expiry Date', 'Plan Fee'],
    sampleRows: [
      ['Rahul Sharma', 'A-24', '10 Oct 2026', '₹2,500/mo'],
      ['Sneha Kulkarni', 'C-05', '09 Oct 2026', '₹6,800/qtr'],
      ['Amit Patil', 'B-12', '06 Oct 2026', '₹1,800 Overdue'],
    ],
  },
];
