import type {
  PermissionDomainId,
  RolePermissionToggle,
  StaffRoleTemplate,
} from '../types/dashboard';

export const PERMISSION_DOMAIN_META: {
  id: PermissionDomainId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'students',
    title: 'Student & Admissions',
    subtitle: 'Profile lifecycle, onboarding & record edits',
  },
  {
    id: 'seats',
    title: 'Seat & Facility Ops',
    subtitle: 'Desk layout, shift slots & swap approvals',
  },
  {
    id: 'finance',
    title: 'Fees, Cash & Ledger',
    subtitle: 'POS receipts, concessions & refund controls',
  },
  {
    id: 'audit',
    title: 'Attendance, Audit & Exports',
    subtitle: 'Overrides, fiscal CSV/PDF exports & RBAC',
  },
];

export const PERMISSION_CATALOG: RolePermissionToggle[] = [
  {
    id: 'perm-student-add',
    domain: 'students',
    label: 'Register New Student',
    description: 'Create 4-step admissions and allocate biometric IDs',
  },
  {
    id: 'perm-student-edit',
    domain: 'students',
    label: 'Edit Student Profile',
    description: 'Update exam stream, contact info and study preferences',
  },
  {
    id: 'perm-student-archive',
    domain: 'students',
    label: 'Delete / Archive Student',
    description: 'Terminate active membership and release assigned desk',
    riskTag: 'High Risk',
    requiresPin: true,
  },
  {
    id: 'perm-seat-assign',
    domain: 'seats',
    label: 'Assign & Transfer Desks',
    description: 'Allocate vacant desks across Study Halls A, B & Silent Pods',
  },
  {
    id: 'perm-seat-swap',
    domain: 'seats',
    label: 'Approve Seat Swap Requests',
    description: 'Confirm or decline pending #SR shift & desk moves',
  },
  {
    id: 'perm-seat-maint',
    domain: 'seats',
    label: 'Lock Maintenance Seats',
    description: 'Mark damaged chairs or faulty electrical desks inactive',
  },
  {
    id: 'perm-fee-collect',
    domain: 'finance',
    label: 'Collect Fee & Issue POS Receipt',
    description: 'Record UPI / Cash drawer payments and print thermal slips',
  },
  {
    id: 'perm-fee-discount',
    domain: 'finance',
    label: 'Apply Discounts & Waivers',
    description: 'Grant fee concessions up to ₹1,000 per billing cycle',
    riskTag: 'PIN Guarded',
    requiresPin: true,
  },
  {
    id: 'perm-fee-refund',
    domain: 'finance',
    label: 'Process Refund / Void Receipt',
    description: 'Reverse cleared invoice ledger entries after shift close',
    riskTag: 'High Risk',
    requiresPin: true,
  },
  {
    id: 'perm-att-override',
    domain: 'audit',
    label: 'Manual Attendance Override',
    description: 'Log manual check-in when student QR or biometric fails',
  },
  {
    id: 'perm-export-data',
    domain: 'audit',
    label: 'Export Fiscal CSV & PDF Reports',
    description: 'Download full admission, fee ledger & occupancy reports',
    riskTag: 'PIN Guarded',
    requiresPin: true,
  },
  {
    id: 'perm-rbac-edit',
    domain: 'audit',
    label: 'Modify Staff Roles & Security',
    description: 'Change role templates, 2FA locks & POS terminal rules',
    riskTag: 'Owner Only',
    requiresPin: true,
  },
];

export const INITIAL_STAFF_ROLES: StaffRoleTemplate[] = [
  {
    id: 'role-owner',
    name: 'Owner / Lead Admin',
    description: 'Full multi-branch governance, fiscal ledger & security controls',
    badgeText: 'Root Access',
    isSystemLocked: true,
    assignedStaffCount: 1,
    assignedStaffNames: ['Tejas Sharma (AMS-HQ)'],
    enabledPermissionIds: PERMISSION_CATALOG.map((p) => p.id),
  },
  {
    id: 'role-manager',
    name: 'Branch Manager',
    description: 'Daily branch supervision, shift overrides & operational approvals',
    badgeText: 'Operations Lead',
    assignedStaffCount: 2,
    assignedStaffNames: ['Rahul Sharma', 'Sneha Kulkarni'],
    enabledPermissionIds: [
      'perm-student-add',
      'perm-student-edit',
      'perm-seat-assign',
      'perm-seat-swap',
      'perm-seat-maint',
      'perm-fee-collect',
      'perm-fee-discount',
      'perm-att-override',
      'perm-export-data',
    ],
  },
  {
    id: 'role-cashier',
    name: 'POS Cashier',
    description: 'Fee collections, dues reconciliation, reminders & receipt slips',
    badgeText: 'Finance Desk',
    assignedStaffCount: 3,
    assignedStaffNames: ['Sneha Kulkarni', 'Pooja Gaikwad', 'Kiran Joshi'],
    enabledPermissionIds: [
      'perm-student-add',
      'perm-seat-assign',
      'perm-fee-collect',
      'perm-export-data',
    ],
  },
  {
    id: 'role-frontdesk',
    name: 'Front Desk Staff',
    description: 'Admissions onboarding, QR gate check-ins & desk inspections',
    badgeText: 'Front Desk',
    assignedStaffCount: 6,
    assignedStaffNames: [
      'Rahul Sharma',
      'Amit Rao',
      'Pooja Gaikwad',
      'Vishal Rane',
      'Manoj Pawar',
      'Nikhil More',
    ],
    enabledPermissionIds: [
      'perm-student-add',
      'perm-student-edit',
      'perm-seat-assign',
      'perm-seat-maint',
      'perm-fee-collect',
      'perm-att-override',
    ],
  },
];
