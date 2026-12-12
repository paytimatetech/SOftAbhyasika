import type { OwnerProfileSettingRow } from '../types/dashboard';

export const OWNER_ACCOUNT_DATA = {
  initials: 'TS',
  name: 'Tejas Sharma',
  location: 'Abhyasika Main Branch',
  branchContext: 'Main Branch • ID: BR-01 (Operational)',
  phone: '+91 98201 44521',
  email: 'tejas.sharma@abhyasika.com',
  tenure: 'Managing since Aug 2023',
};

export const ACCOUNT_IDENTITY_ROWS: OwnerProfileSettingRow[] = [
  {
    id: 'personal-info',
    icon: 'user',
    title: 'Personal Information',
    description: 'Full name, emergency contact, date.',
    details: [
      { label: 'Full Legal Name', value: 'Tejas Rajendra Sharma' },
      { label: 'Emergency Contact', value: '+91 98201 99104 (Home)' },
      { label: 'Onboarding Date', value: '14 Aug 2023' },
    ],
  },
  {
    id: 'branch-info',
    icon: 'building',
    title: 'Branch Information',
    description: 'Study halls, amenities, desk capacity.',
    details: [
      { label: 'Branch Name', value: 'Abhyasika Main Branch (BR-01)' },
      { label: 'Study Zones', value: 'Hall A, Hall B, Silent AC Cubicles' },
      { label: 'Licensed Capacity', value: '60 Study Desks + 18 Lockers' },
    ],
  },
];

export const SECURITY_GOVERNANCE_ROWS: OwnerProfileSettingRow[] = [
  {
    id: 'security-login',
    icon: 'shield',
    title: 'Security & Login',
    badgeText: '2FA On',
    description: 'Password updated 45 days ago.',
    details: [
      { label: 'Two-Factor Auth', value: 'Enabled (Authenticator App)' },
      { label: 'Last Password Update', value: '45 days ago' },
      { label: 'Trusted Devices', value: '2 active terminals' },
    ],
  },
  {
    id: 'privacy-permissions',
    icon: 'privacy',
    title: 'Privacy & Permissions',
    description: 'Audit log tracking, staff access rule.',
    details: [
      { label: 'Audit Trail', value: 'Immutable shift ledger active' },
      { label: 'Staff Access Rule', value: 'PIN required for fee reversals' },
      { label: 'Data Masking', value: 'Partial phone masking enabled' },
    ],
  },
];

export const SUPPORT_LEGAL_ROWS: OwnerProfileSettingRow[] = [
  {
    id: 'help-support',
    icon: 'help',
    title: 'Help & Support',
    description: 'Operator priority desk, help docs & guides.',
    details: [
      { label: 'Priority Desk', value: 'Dedicated Enterprise SLA (< 30m)' },
      { label: 'Documentation', value: 'AMS Owner & POS Handbook v2.8' },
      { label: 'Support Channel', value: '+91 20 2543 8810' },
    ],
  },
  {
    id: 'terms-conditions',
    icon: 'file',
    title: 'Terms & Conditions',
    description: 'Compliance guidelines & Student Privacy.',
    details: [
      { label: 'Policy Version', value: 'Enterprise Agreement 2026.2' },
      { label: 'Student Privacy', value: 'DPDP Act Compliant Storage' },
    ],
  },
];
