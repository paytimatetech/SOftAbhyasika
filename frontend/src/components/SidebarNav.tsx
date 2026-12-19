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
  LogOut,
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
import { ROLE_PORTAL_META, ROLE_SIDEBAR_ITEMS } from '../data/roleAccess';
import type { BackendUserDto } from '../services/authApi';
import type { AuthRoleId, NavTabId } from '../types/dashboard';
import { StatusBadge } from './StatusBadge';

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
  activeRole: AuthRoleId;
  activeNav: NavTabId;
  authUser?: BackendUserDto | null;
  onSelect: (id: NavTabId) => void;
  onSwitchAccount: () => void;
  selectedBranch: string;
  selectedShift: string;
}

/**
 * Sticky left navigation sidebar shown on Tablet (md) and Laptop/Desktop (lg+) screens.
 * Strictly filters visible modules to the currently authenticated portal role.
 */
export function SidebarNav({
  activeRole,
  activeNav,
  authUser,
  onSelect,
  onSwitchAccount,
  selectedBranch,
  selectedShift,
}: SidebarNavProps) {
  const sidebarItems = ROLE_SIDEBAR_ITEMS[activeRole];
  const meta = ROLE_PORTAL_META[activeRole];

  const displayName = authUser?.fullName ?? meta.userName;
  const displayInitials = authUser?.fullName
    ? authUser.fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('')
    : meta.userInitials;
  const displayRole = authUser
    ? authUser.studentProfile?.studentCode
      ? `Student • ${authUser.studentProfile.studentCode}`
      : authUser.role === 'OWNER'
        ? 'Library Owner • Master'
        : 'Front Desk Staff'
    : meta.userRoleLabel;

  return (
    <aside
      aria-label="Sidebar Navigation"
      className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-[232px] lg:w-[260px] md:shrink-0 md:flex-col md:justify-between md:border-r md:border-[#EAECF0] md:bg-white md:p-4"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 border-b border-[#EAECF0] pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#101828] text-[15px] font-bold tracking-tight text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
            A
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
              {meta.portalBadge}
            </p>
            <p className="truncate text-[14px] font-semibold text-[#101828]">{meta.appName}</p>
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

        {/* Role-Restricted Navigation Links */}
        <nav className="no-scrollbar mt-4 flex-1 space-y-1 overflow-y-auto pr-0.5">
          {sidebarItems.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const isActive = activeNav === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[13.5px] font-medium transition-all ${
                  isActive
                    ? 'bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]'
                    : 'text-[#475467] hover:bg-[#F7F8FA] hover:text-[#101828]'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={isActive ? 2 : 1.85} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Role Card Footer + Switch / Logout */}
      <div className="mt-3 rounded-[14px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#101828] text-[12px] font-semibold text-white">
            {displayInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold text-[#101828]">{displayName}</p>
            <p className="truncate text-[10.5px] text-[#667085]">{displayRole}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between border-t border-[#EAECF0] pt-2">
          <span className="text-[10.5px] font-medium tabular-nums text-[#667085]">
            {meta.footerMeta}
          </span>
          <StatusBadge label="Live" variant="live" dot pulse />
        </div>
        <button
          type="button"
          onClick={onSwitchAccount}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-[9px] border border-[#EAECF0] bg-white py-1.5 text-[11.5px] font-semibold text-[#101828] transition-colors hover:bg-[#FEE4E2] hover:text-[#B42318]"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span>Switch Role / Log Out</span>
        </button>
      </div>
    </aside>
  );
}
