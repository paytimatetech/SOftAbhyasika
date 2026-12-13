import {
  BadgeCheck,
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  Inbox,
  IndianRupee,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  QrCode,
  Receipt,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  User,
  UserCheck,
  UserCog,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import type { NavTabId, StaffProfile } from '../types/dashboard';
import { StatusBadge } from './StatusBadge';

const SIDEBAR_ITEMS: { id: NavTabId; label: string }[] = [
  { id: 'home', label: 'Staff Dashboard' },
  { id: 'owner-dashboard', label: 'Owner Dashboard' },
  { id: 'branches', label: 'Branches & HQ' },
  { id: 'staff-management', label: 'Staff & Shifts' },
  { id: 'roles-permissions', label: 'Roles & Permissions' },
  { id: 'students', label: 'Students' },
  { id: 'student-home', label: 'Student Home' },
  { id: 'student-notifications', label: 'Student Alerts' },
  { id: 'student-attendance', label: 'Student Attendance' },
  { id: 'student-fees', label: 'Student Fees' },
  { id: 'request-details', label: 'Request Tracking' },
  { id: 'create-request', label: 'Create Request' },
  { id: 'student-facilities', label: 'Student Facilities' },
  { id: 'create-facility-ticket', label: 'Report Facility Issue' },
  { id: 'ticket-details', label: 'Ticket Details' },
  { id: 'student-profile', label: 'Student Profile' },
  { id: 'edit-student-profile', label: 'Edit Student Profile' },
  { id: 'my-membership', label: 'My Membership' },
  { id: 'seats', label: 'Seats' },
  { id: 'lockers', label: 'Lockers' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'qr-scanner', label: 'Scan Attendance QR' },
  { id: 'staff-notifications', label: 'Staff Alerts' },
  { id: 'owner-attendance', label: 'Owner Attendance' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'fees', label: 'Fees & Dues' },
  { id: 'owner-fees', label: 'Cashflow & Ledger' },
  { id: 'expenses', label: 'Expenses & Payouts' },
  { id: 'reports', label: 'Reports & Audits' },
  { id: 'requests', label: 'Student Requests' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'more', label: 'Owner Settings' },
  { id: 'plans-config', label: 'Plans, Fees & Shifts' },
  { id: 'owner-profile', label: 'Owner Profile' },
  { id: 'auth', label: 'Login / Register' },
];

const NAV_ICONS: Record<NavTabId, typeof LayoutDashboard> = {
  auth: LogIn,
  home: LayoutDashboard,
  'owner-dashboard': Building2,
  branches: Building2,
  'staff-management': Users,
  'roles-permissions': ShieldCheck,
  students: Users,
  'student-home': LayoutDashboard,
  'student-notifications': Bell,
  'student-attendance': CalendarCheck,
  'student-fees': IndianRupee,
  'request-details': Inbox,
  'create-request': Inbox,
  'student-facilities': Wrench,
  'create-facility-ticket': Wrench,
  'ticket-details': Wrench,
  'student-profile': User,
  'edit-student-profile': UserCog,
  'my-membership': BadgeCheck,
  seats: LayoutGrid,
  lockers: KeyRound,
  attendance: ClipboardCheck,
  'qr-scanner': QrCode,
  'staff-notifications': Bell,
  'owner-attendance': UserCheck,
  fees: IndianRupee,
  'owner-fees': Wallet,
  expenses: Receipt,
  reports: BarChart3,
  requests: Inbox,
  facilities: Wrench,
  reminders: Bell,
  more: Settings,
  'plans-config': SlidersHorizontal,
  'owner-profile': User,
};

interface SidebarNavProps {
  activeNav: NavTabId;
  onSelect: (id: NavTabId) => void;
  selectedBranch: string;
  selectedShift: string;
  profile: StaffProfile;
}

/**
 * Sticky left navigation sidebar shown on Tablet (md) and Laptop/Desktop (lg+) screens.
 */
export function SidebarNav({
  activeNav,
  onSelect,
  selectedBranch,
  selectedShift,
  profile,
}: SidebarNavProps) {
  return (
    <aside
      aria-label="Sidebar Navigation"
      className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-[228px] lg:w-[256px] md:shrink-0 md:flex-col md:justify-between md:border-r md:border-[#EAECF0] md:bg-white md:p-4"
    >
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 border-b border-[#EAECF0] pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#101828] text-[15px] font-bold tracking-tight text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
            A
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
              AMS PORTAL
            </p>
            <p className="truncate text-[14px] font-semibold text-[#101828]">AMS Staff App</p>
          </div>
        </div>

        {/* Active Branch / Shift Context */}
        <div className="mt-4 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#667085]">
            Active Workspace
          </p>
          <p className="mt-1 truncate text-[12.5px] font-semibold text-[#101828]">
            {selectedBranch}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#667085]">{selectedShift}</p>
        </div>

        {/* Navigation Links */}
        <nav className="mt-5 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const isActive = activeNav === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[14px] font-medium transition-all ${
                  isActive
                    ? 'bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]'
                    : 'text-[#475467] hover:bg-[#F7F8FA] hover:text-[#101828]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={isActive ? 2 : 1.85} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Staff Card Footer */}
      <div className="rounded-[14px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#101828] text-[12px] font-semibold text-white">
            {profile.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold text-[#101828]">{profile.name}</p>
            <p className="truncate text-[10.5px] text-[#667085]">{profile.role}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between border-t border-[#EAECF0] pt-2">
          <span className="text-[10.5px] font-medium tabular-nums text-[#667085]">
            {profile.shiftTiming}
          </span>
          <StatusBadge label="Live" variant="live" dot pulse />
        </div>
      </div>
    </aside>
  );
}
