import type {
  StaffNotificationCategory,
  StaffNotificationItem,
} from '../types/dashboard';

export const STAFF_NOTIFICATION_TABS: {
  id: StaffNotificationCategory;
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'fee-followup', label: 'Fee Follow-ups' },
  { id: 'seat-locker', label: 'Seat & Locker' },
  { id: 'system-shift', label: 'System & Shift' },
];

export const INITIAL_STAFF_NOTIFICATIONS: StaffNotificationItem[] = [
  {
    id: 'sn-1',
    category: 'fee-followup',
    priority: 'urgent',
    title: 'Monthly Renewal Overdue 2 Days',
    contextChip: 'Kiran Patil • Desk C-19',
    message:
      '₹2,200 overdue since 22 Oct. Automated WhatsApp reminder queued — call student or collect at Desk #01.',
    timeAgo: 'Just now',
    isUnread: true,
    primaryActionLabel: 'Collect ₹2,200',
    targetNav: 'fees',
  },
  {
    id: 'sn-2',
    category: 'seat-locker',
    priority: 'urgent',
    title: 'Seat Swap Approval Required (#SR-88)',
    contextChip: 'Aditi Rao • D-11 → B-04',
    message:
      'Morning Shift student requested quiet AC corner B-04 (currently vacant). Verify slot availability and assign.',
    timeAgo: '12m ago',
    isUnread: true,
    primaryActionLabel: 'Review Transfer',
    targetNav: 'requests',
  },
  {
    id: 'sn-3',
    category: 'system-shift',
    priority: 'urgent',
    title: 'QR Card Misplaced — Manual Override Logged',
    contextChip: 'Neha Deshmukh • STU-1089',
    message:
      'Morning entry verified via Govt Aadhaar (8841). Remind student to issue replacement QR card before tomorrow.',
    timeAgo: '28m ago',
    isUnread: true,
    primaryActionLabel: 'View Attendance',
    targetNav: 'attendance',
  },
  {
    id: 'sn-4',
    category: 'fee-followup',
    priority: 'reminder',
    title: 'Membership Expires in 4 Days',
    contextChip: 'Priya Sharma • Desk B-04',
    message:
      'Dedicated Hall Pass (₹1,800 due) expires 28 Oct 2026. Send renewal link during afternoon check-out.',
    timeAgo: '45m ago',
    isUnread: true,
    primaryActionLabel: 'Send Reminder',
  },
  {
    id: 'sn-5',
    category: 'seat-locker',
    priority: 'reminder',
    title: 'Locker Allocation Pending (#LR-12)',
    contextChip: 'Rohit Verma • Locker L-08',
    message:
      'Upper Tier locker request submitted. Assign locker master key after verifying ₹250 deposit.',
    timeAgo: '1h ago',
    isUnread: true,
    primaryActionLabel: 'Assign Locker',
    targetNav: 'requests',
  },
  {
    id: 'sn-6',
    category: 'system-shift',
    priority: 'system',
    title: 'Shift 1 Handover Checklist Due at 02:45 PM',
    contextChip: 'Front Desk #01 • Rahul Sharma',
    message:
      'Reconcile Cash & UPI drawer tally (₹8,500 collected so far) and lock Shift #102 before Pooja G. takes over.',
    timeAgo: '1h ago',
    isUnread: true,
    primaryActionLabel: 'Open Fee Tally',
    targetNav: 'fees',
  },
  {
    id: 'sn-7',
    category: 'fee-followup',
    priority: 'reminder',
    title: '1-Day Demo Slot Follow-up Call',
    contextChip: 'Ananya Joshi • UPSC Enquiry',
    message:
      'Requested quiet corner booth trial for Morning Shift. Call before 04:00 PM to convert to admission.',
    timeAgo: '2h ago',
    isUnread: false,
    primaryActionLabel: 'Call & Follow Up',
    targetNav: 'students',
  },
  {
    id: 'sn-8',
    category: 'system-shift',
    priority: 'system',
    title: 'Primary Fiber WiFi & Bio-Scanner Healthy',
    contextChip: 'Library Main Router • 240 Mbps',
    message:
      '38 student devices online. Turnstile Gates #01 & #02 synced with zero offline queue.',
    timeAgo: '3h ago',
    isUnread: false,
    primaryActionLabel: 'Acknowledge',
  },
];
