import type { OwnerSettingsRowData } from '../types/dashboard';

export const OWNER_BRANCH_OPTIONS = [
  'Main Branch • Pune',
  'North Wing Annex • Pune',
  'City Center Study Hall • Pune',
];

export const BRANCH_IDENTITY_ROWS: OwnerSettingsRowData[] = [
  {
    id: 'branch-details',
    icon: 'building',
    title: 'Branch Details',
    description: 'Library name, address, tax registration.',
    previewDetails: [
      { label: 'Entity Name', value: 'Abhyasika Study (AMS-HQ)' },
      { label: 'Address', value: 'Karve Road, Deccan Gymkhana, Pune' },
      { label: 'GST / Tax ID', value: '27AABCA8942K1Z5' },
    ],
  },
  {
    id: 'contact-info',
    icon: 'phone',
    title: 'Contact Information',
    description: 'Official phone, support email, emergency contact.',
    previewDetails: [
      { label: 'Desk Helpline', value: '+91 20 2543 8810' },
      { label: 'Support Email', value: 'ops@abhyasikastudy.in' },
      { label: 'Emergency Escalation', value: '+91 98220 11204 (Sunil Kadam)' },
    ],
  },
  {
    id: 'opening-hours',
    icon: 'clock',
    title: 'Opening Hours',
    description: 'Standard daily timings, cleaning breaks.',
    previewDetails: [
      { label: 'Operating Window', value: '06:00 AM – 11:30 PM (Daily)' },
      { label: 'Night Shift Window', value: '09:00 PM – 07:00 AM (AC Pods)' },
      { label: 'Sanitization Break', value: '02:00 PM – 02:30 PM' },
    ],
  },
];

export const STUDY_HALL_OPERATIONS_ROWS: OwnerSettingsRowData[] = [
  {
    id: 'seat-room-config',
    icon: 'seat',
    title: 'Seat and Room Configuration',
    description: 'Reading halls, cabins, seat count & layout.',
    highImpact: true,
    previewDetails: [
      { label: 'Study Hall A', value: '30 Pods (AC Zone + Power)' },
      { label: 'Study Hall B', value: '18 Pods (Quiet Wing)' },
      { label: 'Silent Cubicles', value: '12 Booths (Individual AC)' },
    ],
  },
  {
    id: 'shifts-slots',
    icon: 'calendar-clock',
    title: 'Shifts & Time Slots',
    description: 'Morning (6 AM – 12 PM), Evening, Night.',
    previewDetails: [
      { label: 'Morning Slot', value: '06:00 AM – 12:00 PM' },
      { label: 'Evening Slot', value: '02:00 PM – 08:00 PM' },
      { label: 'Night Slot', value: '09:00 PM – 07:00 AM' },
    ],
  },
  {
    id: 'membership-plans',
    icon: 'card',
    title: 'Membership Plans',
    description: 'Monthly AC, Reserved Desk, Non-AC.',
    highImpact: true,
    previewDetails: [
      { label: 'Reserved Desk Monthly AC', value: '₹3,000 / month' },
      { label: 'Standard Monthly Desk', value: '₹2,200 / month' },
      { label: 'Full Day Quiet Pass', value: '₹4,200 / month' },
    ],
  },
  {
    id: 'fee-configuration',
    icon: 'rupee',
    title: 'Fee Configuration',
    description: 'Base pricing, late fee grace periods, discounts.',
    previewDetails: [
      { label: 'Late Fee Grace', value: '3 Days Post Due Date' },
      { label: 'Late Penalty', value: '₹50 / day after grace' },
      { label: 'Security Deposit', value: '₹1,000 (Refundable)' },
    ],
  },
  {
    id: 'attendance-rules',
    icon: 'user-check',
    title: 'Attendance Rules',
    description: 'Grace period (15m), biometric cutoff & policies.',
    previewDetails: [
      { label: 'Check-in Grace', value: '15 mins before slot start' },
      { label: 'Auto Check-out', value: 'Enabled at shift end + 15m' },
      { label: 'Manual Punch Audit', value: 'Last-4 Govt ID required' },
    ],
  },
];

export const ACCESS_SECURITY_ROWS: OwnerSettingsRowData[] = [
  {
    id: 'staff-roles',
    icon: 'users',
    title: 'Staff Roles & Permissions',
    description: 'Manager, attendance cashier, front-desk roles.',
    previewDetails: [
      { label: 'Owner (Master)', value: 'Sunil Kadam • Full Access' },
      { label: 'Front Desk Staff', value: 'Rahul Sharma • Desk & Fee Ops' },
      { label: 'Gate Attendant', value: 'Scanner & Check-in Only' },
    ],
  },
  {
    id: 'account-security',
    icon: 'shield',
    title: 'Account Security',
    description: 'Owner PIN, 2FA, biometric app lock, access control.',
    highImpact: true,
    previewDetails: [
      { label: 'Owner PIN', value: 'Enabled (4-digit hardware PIN)' },
      { label: '2FA Verification', value: 'Active via Authenticator' },
      { label: 'POS Auto-Lock', value: '5 mins idle timeout' },
    ],
  },
];

export const PREFERENCES_ROWS: OwnerSettingsRowData[] = [
  {
    id: 'notifications',
    icon: 'bell',
    title: 'Notification Preferences',
    description: 'Daily closing summary, shift occupancy alerts.',
    previewDetails: [
      { label: 'Daily Closing Tally', value: 'WhatsApp & Email at 10:30 PM' },
      { label: 'Occupancy Alert', value: 'Trigger at 90% capacity' },
    ],
  },
  {
    id: 'date-time-fiscal',
    icon: 'sliders',
    title: 'Date, Time & Fiscal Period',
    description: 'Timezone (IST), DD/MM/YYYY, fiscal year.',
    previewDetails: [
      { label: 'Timezone', value: 'Asia/Kolkata (IST, UTC+05:30)' },
      { label: 'Date Format', value: 'DD/MM/YYYY' },
      { label: 'Fiscal Year', value: 'Apr 2026 – Mar 2027' },
    ],
  },
  {
    id: 'help-support',
    icon: 'help',
    title: 'Help & Support',
    description: 'Documentation, POS terminal guide, troubleshooting.',
    previewDetails: [
      { label: 'POS Guide', value: 'Abhyasika Enterprise Manual v2.4' },
      { label: 'Priority Desk', value: 'SLA Response < 30 mins' },
    ],
  },
];

export const DATA_AUDIT_ROWS: OwnerSettingsRowData[] = [
  {
    id: 'export-data',
    icon: 'download',
    title: 'Export System Data',
    description: 'Admissions ledger, fee receipts archive.',
    badgeText: 'ADMIN',
    previewDetails: [
      { label: 'Admissions Ledger', value: '128 Students (CSV / PDF)' },
      { label: 'Fee Receipts Archive', value: 'FY 2026–27 Signed Ledger' },
    ],
  },
  {
    id: 'backup-sync',
    icon: 'cloud',
    title: 'Backup & Cloud Sync',
    description: 'Last synced 12m ago • Automated daily.',
    previewDetails: [
      { label: 'Cloud Snapshot', value: 'Last synced 12m ago (Encrypted)' },
      { label: 'Retention Policy', value: '365-day immutable audit log' },
    ],
  },
];
