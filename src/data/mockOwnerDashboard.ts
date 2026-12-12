import type {
  BranchSummaryItem,
  OwnerApprovalItem,
  OwnerKpiMetric,
  OwnerWeeklyIntakeItem,
  StaffOnDutyItem,
} from '../types/dashboard';

export const OWNER_DASHBOARD_BRANCH_FILTERS = [
  'All Branches (3)',
  'Main Branch • Pune',
  'FC Road Annexe',
  'Kothrud Study Wing',
];

export const OWNER_KPI_METRICS: OwnerKpiMetric[] = [
  {
    id: 'kpi-rev',
    label: 'MONTHLY REVENUE (OCT)',
    value: '₹3,42,800',
    badgeText: '+14.8%',
    badgeTone: 'green',
    subtitle: 'Target ₹3.60L (95.2%)',
    targetNav: 'owner-fees',
  },
  {
    id: 'kpi-occ',
    label: 'NET OCCUPANCY',
    value: '82.5%',
    badgeText: 'Optimal',
    badgeTone: 'green',
    subtitle: '198 / 240 Main • 446 Total',
    targetNav: 'seats',
  },
  {
    id: 'kpi-dues',
    label: 'PENDING DUES',
    value: '₹28,400',
    badgeText: '8 Overdue',
    badgeTone: 'red',
    subtitle: '14 unpaid desks awaiting action',
    targetNav: 'owner-fees',
  },
  {
    id: 'kpi-students',
    label: 'ACTIVE STUDENTS',
    value: '218',
    badgeText: '+12 New',
    badgeTone: 'blue',
    subtitle: '6 paused • 12 active enquiries',
    targetNav: 'students',
  },
];

export const OWNER_WEEKLY_INTAKE: OwnerWeeklyIntakeItem[] = [
  { id: 'w1', day: 'Mon', upiAmount: 28000, cashAmount: 14000 },
  { id: 'w2', day: 'Tue', upiAmount: 31500, cashAmount: 16200 },
  { id: 'w3', day: 'Wed', upiAmount: 26400, cashAmount: 12800 },
  { id: 'w4', day: 'Thu', upiAmount: 35200, cashAmount: 19400 },
  { id: 'w5', day: 'Fri', upiAmount: 33800, cashAmount: 17500 },
  { id: 'w6', day: 'Sat', upiAmount: 39100, cashAmount: 23100 },
  { id: 'w7', day: 'Today', upiAmount: 24400, cashAmount: 21400 },
];

export const BRANCH_SUMMARY_LIST: BranchSummaryItem[] = [
  {
    id: 'br-main',
    name: 'Main Branch • Pune',
    code: 'AMS-HQ',
    revenue: '₹1,28,450',
    occupancyText: '198/240 seats (82.5%)',
    occupancyPct: 82.5,
    dutyLead: 'Lead: Rahul Sharma',
    statusLabel: 'Online',
    statusTone: 'green',
  },
  {
    id: 'br-fc',
    name: 'FC Road Annexe',
    code: 'BR-02',
    revenue: '₹1,18,900',
    occupancyText: '142/160 seats (88.8%)',
    occupancyPct: 88.8,
    dutyLead: 'Lead: Sneha Kulkarni',
    statusLabel: 'Online',
    statusTone: 'green',
  },
  {
    id: 'br-kothrud',
    name: 'Kothrud Study Wing',
    code: 'BR-03',
    revenue: '₹95,450',
    occupancyText: '106/140 seats (75.7%)',
    occupancyPct: 75.7,
    dutyLead: 'Lead: Amit Rao',
    statusLabel: '1 Maint. Ticket',
    statusTone: 'amber',
  },
];

export const INITIAL_OWNER_APPROVALS: OwnerApprovalItem[] = [
  {
    id: 'apr-1',
    code: '#AUTH-09',
    title: 'Shift #102 Cash Drawer Closing Tally',
    subtitle: 'Rahul Sharma • Physical ₹8,500 matched with POS ledger',
    badgeText: 'Clearance',
    tone: 'green',
    primaryActionLabel: 'Verify & Lock',
  },
  {
    id: 'apr-2',
    code: '#AUTH-12',
    title: 'Quarterly Fee Concession (10%)',
    subtitle: 'Priya Shah • Seat B-18 • Merit renewal waiver ₹700',
    badgeText: 'Approval',
    tone: 'blue',
    primaryActionLabel: 'Approve',
  },
  {
    id: 'apr-3',
    code: '#TCK-205',
    title: 'AC Cabin #2 Compressor Service Quote',
    subtitle: 'Vendor estimate ₹1,800 • Study Hall A Silent Zone',
    badgeText: 'Maintenance',
    tone: 'amber',
    primaryActionLabel: 'Authorize ₹1,800',
  },
];

export const ACTIVE_STAFF_ON_DUTY: StaffOnDutyItem[] = [
  {
    id: 'st-1',
    initials: 'RS',
    name: 'Rahul Sharma',
    roleTerminal: 'Front Desk #01 • Main Branch',
    shiftWindow: '07:00 – 15:00',
    status: 'Live',
  },
  {
    id: 'st-2',
    initials: 'SK',
    name: 'Sneha Kulkarni',
    roleTerminal: 'Cashier #02 • FC Road Annexe',
    shiftWindow: '06:00 – 14:00',
    status: 'Live',
  },
  {
    id: 'st-3',
    initials: 'AR',
    name: 'Amit Rao',
    roleTerminal: 'Supervisor • Kothrud Wing',
    shiftWindow: '06:00 – 14:00',
    status: 'Break',
  },
];
