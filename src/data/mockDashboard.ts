import type {
  ActivityFeedItem,
  ConnectivityStatus,
  QuickActionItem,
  StaffProfile,
  StatMetric,
  UrgentTaskItem,
} from '../types/dashboard';

export const BRANCH_OPTIONS = [
  'Main Branch',
  'North Wing Annex',
  'City Center Study Hall',
];

export const SHIFT_OPTIONS = [
  'Shift 1 • Morning',
  'Shift 2 • Afternoon',
  'Shift 3 • Evening',
];

export const STAFF_PROFILE: StaffProfile = {
  initials: 'RS',
  name: 'Rahul Sharma',
  role: 'Front Desk Staff',
  date: 'Thursday, 24 Oct 2026',
  duty: 'Desk Duty',
  shiftTiming: '07:00 – 15:00',
  isLiveShift: true,
};

export const INITIAL_STATS: StatMetric[] = [
  {
    id: 'members-inside',
    label: 'MEMBERS INSIDE',
    primaryValue: '42',
    secondaryValue: '/ 60',
    subtitle: '70% Occupancy',
    indicatorText: 'Moderate',
    indicatorVariant: 'warning',
    icon: 'users',
    progressPercent: 70,
  },
  {
    id: 'available-seats',
    label: 'AVAILABLE SEATS',
    primaryValue: '18',
    secondaryValue: 'vacant',
    subtitle: 'Optimal Capacity',
    indicatorText: 'Optimal',
    indicatorVariant: 'success',
    icon: 'seats',
  },
  {
    id: 'pending-tasks',
    label: 'PENDING TASKS',
    primaryValue: '05',
    secondaryValue: 'requests',
    subtitle: '3 Seat Swaps • 2 Locker Requests',
    icon: 'tasks',
  },
  {
    id: 'shift-collections',
    label: 'SHIFT COLLECTIONS',
    primaryValue: '₹8,500',
    subtitle: '4 transactions • Cash & UPI',
    icon: 'collections',
  },
];

export const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'scan-qr',
    title: 'Scan QR',
    subtitle: 'Quick Check-in',
    icon: 'qr',
    variant: 'navy',
  },
  {
    id: 'add-student',
    title: 'Add Student',
    subtitle: 'New Admission',
    icon: 'user-plus',
    variant: 'light',
  },
  {
    id: 'collect-fee',
    title: 'Collect Fee',
    subtitle: 'Issue Receipt',
    icon: 'receipt',
    variant: 'light',
  },
  {
    id: 'seat-layout',
    title: 'Seat Layout',
    subtitle: 'Zone Overview',
    icon: 'grid',
    variant: 'navy',
  },
];

export const INITIAL_URGENT_TASKS: UrgentTaskItem[] = [
  {
    id: 'task-sr-88',
    studentName: 'Aditi Rao',
    codeOrDesk: '#SR-88',
    description: 'Requesting transfer: Desk D-11 → B-04',
    metaText: 'Morning Shift',
    statusVariant: 'blue',
    category: 'swap',
    actions: [
      { id: 'review', label: 'Review', style: 'secondary' },
      { id: 'assign', label: 'Assign', style: 'primary' },
    ],
  },
  {
    id: 'task-lr-12',
    studentName: 'Rohit Verma',
    codeOrDesk: '#LR-12',
    description: 'Locker Request: Locker L-08 (Upper Tier)',
    statusVariant: 'warning',
    category: 'locker',
    actions: [{ id: 'approve', label: 'Approve', style: 'primary' }],
  },
  {
    id: 'task-overdue-c19',
    studentName: 'Kiran Patil',
    codeLabel: 'Desk',
    codeOrDesk: 'C-19',
    description: 'Monthly renewal overdue 2 days.',
    amountDue: '₹2,200 due.',
    statusVariant: 'danger',
    category: 'overdue',
    actions: [
      { id: 'remind', label: 'Remind', style: 'danger-outline' },
      { id: 'collect', label: 'Collect', style: 'primary' },
    ],
  },
];

export const CONNECTIVITY_STATUS: ConnectivityStatus = {
  statusText: 'Primary Fiber WiFi Active',
  networkName: 'Library Main Router',
  connectedDevices: 38,
  internetSpeed: '240 Mbps',
  isActive: true,
};

export const INITIAL_ACTIVITIES: ActivityFeedItem[] = [
  {
    id: 'act-1',
    actorName: 'Tanmay Joshi',
    time: '09:12 AM',
    description: 'Checked in via Bio-Scanner',
    meta: 'Desk A-14 • Regular',
    type: 'checkin',
  },
  {
    id: 'act-2',
    actorName: 'Pooja Hegde',
    time: '08:50 AM',
    description: 'Monthly fee collected (₹1,500)',
    meta: 'Receipt #1042 • Cash',
    type: 'payment',
  },
  {
    id: 'act-3',
    actorName: 'Kunal Shinde',
    time: '08:35 AM',
    description: 'New student onboarding completed',
    meta: 'Desk C-03 Assigned',
    type: 'onboarding',
  },
  {
    id: 'act-4',
    actorName: 'Aditi Rao',
    time: '08:15 AM',
    description: 'Requested seat swap to B-04',
    meta: 'Transfer to B-04 • Pending',
    type: 'swap',
  },
];
