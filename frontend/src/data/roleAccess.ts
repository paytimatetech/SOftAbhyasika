import type { AuthRoleId, NavTabId } from '../types/dashboard';

export const ROLE_HOME_NAV: Record<AuthRoleId, NavTabId> = {
  student: 'student-home',
  staff: 'home',
  owner: 'owner-dashboard',
};

export const ROLE_ALLOWED_TABS: Record<AuthRoleId, NavTabId[]> = {
  student: [
    'student-home',
    'student-notifications',
    'student-attendance',
    'student-fees',
    'my-membership',
    'create-request',
    'request-details',
    'student-facilities',
    'create-facility-ticket',
    'ticket-details',
    'student-profile',
    'edit-student-profile',
  ],
  staff: [
    'home',
    'students',
    'seats',
    'lockers',
    'attendance',
    'qr-scanner',
    'requests',
    'facilities',
    'fees',
    'staff-notifications',
  ],
  owner: [
    'owner-dashboard',
    'branches',
    'staff-management',
    'roles-permissions',
    'owner-attendance',
    'owner-fees',
    'expenses',
    'reports',
    'reminders',
    'plans-config',
    'more',
    'owner-profile',
    'students',
    'seats',
    'lockers',
    'requests',
    'facilities',
    'fees',
  ],
};

export const ROLE_SIDEBAR_ITEMS: Record<
  AuthRoleId,
  { id: NavTabId; label: string }[]
> = {
  student: [
    { id: 'student-home', label: 'Student Home' },
    { id: 'student-notifications', label: 'Alerts & Notices' },
    { id: 'student-attendance', label: 'My Attendance' },
    { id: 'student-fees', label: 'Fees & Payments' },
    { id: 'my-membership', label: 'My Membership' },
    { id: 'create-request', label: 'New Request' },
    { id: 'request-details', label: 'Request Tracking' },
    { id: 'student-facilities', label: 'Facility Tickets' },
    { id: 'create-facility-ticket', label: 'Report Issue' },
    { id: 'ticket-details', label: 'Ticket Details' },
    { id: 'student-profile', label: 'My Profile' },
    { id: 'edit-student-profile', label: 'Edit Profile' },
  ],
  staff: [
    { id: 'home', label: 'Staff Dashboard' },
    { id: 'students', label: 'Students' },
    { id: 'seats', label: 'Seat Management' },
    { id: 'lockers', label: 'Lockers & Keys' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'qr-scanner', label: 'Scan Attendance QR' },
    { id: 'requests', label: 'Student Requests' },
    { id: 'facilities', label: 'Facilities' },
    { id: 'fees', label: 'Fees & Dues' },
    { id: 'staff-notifications', label: 'Staff Alerts' },
  ],
  owner: [
    { id: 'owner-dashboard', label: 'Owner Dashboard' },
    { id: 'branches', label: 'Branches & HQ' },
    { id: 'staff-management', label: 'Staff & Shifts' },
    { id: 'roles-permissions', label: 'Roles & Permissions' },
    { id: 'owner-attendance', label: 'Attendance Log' },
    { id: 'owner-fees', label: 'Cashflow & Ledger' },
    { id: 'expenses', label: 'Expenses & Payouts' },
    { id: 'reports', label: 'Reports & Audits' },
    { id: 'reminders', label: 'Reminders' },
    { id: 'plans-config', label: 'Plans, Fees & Shifts' },
    { id: 'more', label: 'Owner Settings' },
    { id: 'owner-profile', label: 'Owner Profile' },
    { id: 'students', label: 'Students Directory' },
    { id: 'seats', label: 'Seat Matrix' },
    { id: 'lockers', label: 'Locker Vault' },
    { id: 'requests', label: 'Desk Requests' },
    { id: 'facilities', label: 'Facility Tickets' },
  ],
};

export const ROLE_PORTAL_META: Record<
  AuthRoleId,
  {
    portalBadge: string;
    appName: string;
    userInitials: string;
    userName: string;
    userRoleLabel: string;
    footerMeta: string;
  }
> = {
  student: {
    portalBadge: 'STUDENT PORTAL',
    appName: 'Abhyasika App',
    userInitials: 'RS',
    userName: 'Rahul Sharma',
    userRoleLabel: 'Student • Desk A-24',
    footerMeta: 'Morning (06:00–12:00)',
  },
  staff: {
    portalBadge: 'AMS STAFF',
    appName: 'AMS Staff Desk',
    userInitials: 'RS',
    userName: 'Rahul Sharma',
    userRoleLabel: 'Front Desk Staff',
    footerMeta: '07:00 – 15:00',
  },
  owner: {
    portalBadge: 'OWNER PORTAL',
    appName: 'Abhyasika HQ',
    userInitials: 'TS',
    userName: 'Tejas Sharma',
    userRoleLabel: 'Library Owner • Master',
    footerMeta: 'All 3 Branches Live',
  },
};
