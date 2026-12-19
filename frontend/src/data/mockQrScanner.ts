import type {
  RecentQrVerification,
  ScanFeedbackPreset,
} from '../types/dashboard';

export const QR_BRANCH_OPTIONS = ['Main Branch', 'FC Road Annexe', 'Kothrud Wing'];

export const QR_SHIFT_OPTIONS = [
  'Shift 1 (06:00 AM – 12:00 PM)',
  'Shift 2 (12:00 PM – 06:00 PM)',
  'Shift 3 (06:00 PM – 11:00 PM)',
];

export const SCAN_FEEDBACK_PRESETS: ScanFeedbackPreset[] = [
  {
    id: 'success-checkin',
    label: 'Success Check-in',
    heading: 'Check-in Confirmed',
    description: 'Morning Shift verified. Turnstile gate unlocked for STU-1024.',
    seatBadge: 'Seat A-12',
    tone: 'blue',
  },
  {
    id: 'checkout',
    label: 'Check-out',
    heading: 'Check-out Verified',
    description: 'Exit punch logged for STU-1024. Session duration: 3h 14m.',
    seatBadge: 'Seat A-12',
    tone: 'green',
  },
  {
    id: 'duplicate',
    label: 'Duplicate Entry',
    heading: 'Duplicate Entry Blocked',
    description: 'STU-1024 already scanned in at 06:14 AM for Morning Shift.',
    seatBadge: 'Seat A-12',
    tone: 'amber',
  },
];

export const INITIAL_RECENT_VERIFICATION: RecentQrVerification = {
  id: 'qr-ver-1',
  timestamp: '09:18 AM',
  initials: 'AP',
  name: 'Aarav Patel',
  statusLabel: 'Verified',
  studentId: 'STU-1024',
  seatInfo: 'A-12 (Ground Floor • Hall A)',
  membershipPlan: 'Reserved Desk Monthly AC',
  validUntil: 'Valid: 15 Nov',
};

export const MANUAL_LOOKUP_DIRECTORY: RecentQrVerification[] = [
  INITIAL_RECENT_VERIFICATION,
  {
    id: 'qr-ver-2',
    timestamp: '09:21 AM',
    initials: 'PS',
    name: 'Priya Sharma',
    statusLabel: 'Verified',
    studentId: 'STU-1089',
    seatInfo: 'B-04 (First Floor • Quiet Hall)',
    membershipPlan: 'Dedicated Hall Pass',
    validUntil: 'Valid: 28 Oct',
  },
  {
    id: 'qr-ver-3',
    timestamp: '09:24 AM',
    initials: 'PH',
    name: 'Pooja Hegde',
    statusLabel: 'Verified',
    studentId: 'STU-1102',
    seatInfo: 'A-08 (Ground Floor • Reading)',
    membershipPlan: 'Morning AC Desk',
    validUntil: 'Valid: 18 Nov',
  },
];
