import type {
  LibraryAnnouncementItem,
  StudentNotificationItem,
} from '../types/dashboard';

export const PINNED_LIBRARY_ANNOUNCEMENTS: LibraryAnnouncementItem[] = [
  {
    id: 'ann-1',
    title: 'Diwali Week Extended Quiet Study Hours',
    summary:
      'Study Hall A & B remain open 07:00 AM – 09:00 PM on 28 Oct – 02 Nov. AC HVAC servicing runs 01:00 PM – 03:00 PM on 29 Oct.',
    effectiveWindow: '28 Oct – 02 Nov 2026',
    branchTag: 'Main Branch • All Zones',
    pinned: true,
    tone: 'blue',
  },
  {
    id: 'ann-2',
    title: 'Wi-Fi 6 Dual-Band Upgrade Completed',
    summary:
      'Library Main Router switched to Primary Fiber (300 Mbps). Reconnect to Abhyasika-5G with your Student ID pass.',
    effectiveWindow: 'Active Now',
    branchTag: 'Ground & 2nd Floor',
    pinned: true,
    tone: 'success',
  },
  {
    id: 'ann-3',
    title: 'Afternoon Sanitization & Desk Audit Break',
    summary:
      'Routine desk cleaning & electrical safety check daily between 02:00 PM – 02:20 PM. Please lock valuable laptops or use lockers.',
    effectiveWindow: 'Daily • 20 mins',
    branchTag: 'Main Branch',
    tone: 'warning',
  },
];

export const INITIAL_STUDENT_NOTIFICATIONS: StudentNotificationItem[] = [
  {
    id: 'snot-1',
    category: 'fee',
    categoryLabel: 'Fee & Renewal',
    title: 'Monthly AC Fee Due in 4 Days',
    message:
      'Invoice #INV-2026-884 for ₹2,500.00 (Hall B-14 • Monthly AC) is due on 10 Oct 2026. Pay via UPI for instant receipt verification.',
    timeText: '25 mins ago',
    unread: true,
    priority: 'urgent',
    actionLabel: 'Pay Now',
    targetNav: 'student-fees',
  },
  {
    id: 'snot-2',
    category: 'seat',
    categoryLabel: 'Seat & Shifts',
    title: 'Seat Change #REQ-2026-1042 Under Coordinator Review',
    message:
      'Your request to transfer from Desk A-12 to Quiet Corner B-08 has passed Morning Slot vacancy verification.',
    timeText: '1h ago',
    unread: true,
    actionLabel: 'Track Request',
    targetNav: 'request-details',
  },
  {
    id: 'snot-3',
    category: 'facility',
    categoryLabel: 'Facility Ticket',
    title: 'Technician On-Site for Ticket #1042',
    message:
      'Lead Technician Rajeev M. (Badge #408) inspected Room A • Seat A-24 AC duct. Resolution ETA: within 2 hours.',
    timeText: '2h ago',
    unread: true,
    actionLabel: 'View Ticket',
    targetNav: 'ticket-details',
  },
  {
    id: 'snot-4',
    category: 'announcement',
    categoryLabel: 'Announcement',
    title: 'Upper Tier Lockers Opened for Morning Shift',
    message:
      '3 newly inspected lockers (L-05, L-08, L-14) are open for booking at Front Desk #01 (Key Deposit ₹500 refundable).',
    timeText: 'Yesterday • 06:40 PM',
    unread: false,
    actionLabel: 'Check Lockers',
    targetNav: 'my-membership',
  },
  {
    id: 'snot-5',
    category: 'seat',
    categoryLabel: 'Attendance',
    title: 'Morning Check-In Verified (06:12 AM IST)',
    message:
      'Recorded via QR Scanner #01 (Front Gate) • Desk A-24. Current monthly attendance stands at 86%.',
    timeText: 'Today • 06:12 AM',
    unread: false,
    actionLabel: 'Attendance Log',
    targetNav: 'student-attendance',
  },
];
