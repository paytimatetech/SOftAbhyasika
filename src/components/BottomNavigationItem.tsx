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
  Menu,
  QrCode,
  Receipt,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  User,
  UserCog,
  Users,
  Wrench,
} from 'lucide-react';
import type { NavTabId } from '../types/dashboard';

export interface BottomNavConfig {
  id: NavTabId;
  label: string;
}

export const BOTTOM_NAV_ITEMS: BottomNavConfig[] = [
  { id: 'home', label: 'Home' },
  { id: 'students', label: 'Students' },
  { id: 'seats', label: 'Seats' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'fees', label: 'Fees' },
];

export const FACILITY_BOTTOM_NAV_ITEMS: BottomNavConfig[] = [
  { id: 'home', label: 'Home' },
  { id: 'students', label: 'Students' },
  { id: 'seats', label: 'Seats' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'facilities', label: 'Facilities' },
];

export const FEES_BOTTOM_NAV_ITEMS: BottomNavConfig[] = [
  { id: 'home', label: 'Home' },
  { id: 'students', label: 'Students' },
  { id: 'seats', label: 'Seats' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'fees', label: 'Fees' },
];

export const OWNER_BOTTOM_NAV_ITEMS: BottomNavConfig[] = [
  { id: 'home', label: 'Home' },
  { id: 'students', label: 'Students' },
  { id: 'seats', label: 'Seats' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'more', label: 'More' },
];

export const REMINDERS_BOTTOM_NAV_ITEMS: BottomNavConfig[] = OWNER_BOTTOM_NAV_ITEMS;

export const PROFILE_BOTTOM_NAV_ITEMS: BottomNavConfig[] = [
  { id: 'home', label: 'Home' },
  { id: 'students', label: 'Students' },
  { id: 'seats', label: 'Seats' },
  { id: 'fees', label: 'Fees' },
  { id: 'more', label: 'More' },
];

export const REPORTS_BOTTOM_NAV_ITEMS: BottomNavConfig[] = [
  { id: 'home', label: 'Home' },
  { id: 'students', label: 'Students' },
  { id: 'seats', label: 'Seats' },
  { id: 'fees', label: 'Fees' },
  { id: 'reports', label: 'Reports' },
];

export const OWNER_ATTENDANCE_BOTTOM_NAV_ITEMS: BottomNavConfig[] = [
  { id: 'home', label: 'Home' },
  { id: 'students', label: 'Students' },
  { id: 'seats', label: 'Seats' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'fees', label: 'Fees' },
  { id: 'more', label: 'More' },
];

const NAV_ICONS: Record<NavTabId, typeof LayoutDashboard> = {
  auth: LogIn,
  home: LayoutDashboard,
  'owner-dashboard': LayoutDashboard,
  branches: Building2,
  'staff-management': Users,
  'roles-permissions': ShieldCheck,
  'staff-notifications': Bell,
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
  'owner-attendance': ClipboardCheck,
  'qr-scanner': QrCode,
  more: Menu,
  'plans-config': SlidersHorizontal,
  requests: Inbox,
  facilities: Wrench,
  fees: IndianRupee,
  'owner-fees': IndianRupee,
  expenses: Receipt,
  reports: BarChart3,
  reminders: Bell,
  'owner-profile': User,
};

interface BottomNavigationItemProps {
  item: BottomNavConfig;
  isActive: boolean;
  onSelect: (id: NavTabId) => void;
  useSettingsIconForMore?: boolean;
  compact?: boolean;
}

/**
 * Reusable bottom navigation item with outline icon, crisp label, and dark navy active pill.
 */
export function BottomNavigationItem({
  item,
  isActive,
  onSelect,
  useSettingsIconForMore = false,
  compact = false,
}: BottomNavigationItemProps) {
  const Icon =
    useSettingsIconForMore && item.id === 'more' ? Settings : NAV_ICONS[item.id];

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={isActive ? 'page' : undefined}
      className={`flex flex-1 min-w-0 flex-col items-center justify-center gap-1 rounded-[12px] py-2 transition-all ${
        compact ? 'px-0.5' : 'px-1.5'
      } ${
        isActive
          ? 'bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.18)]'
          : 'text-[#667085] hover:bg-[#F7F8FA] hover:text-[#101828]'
      }`}
    >
      <Icon
        className={compact ? 'h-[19px] w-[19px]' : 'h-[21px] w-[21px]'}
        strokeWidth={isActive ? 2 : 1.85}
      />
      <span
        className={`truncate font-medium tracking-[0.01em] ${
          compact ? 'text-[10px] leading-[12px]' : 'text-[11px] leading-[13px]'
        }`}
      >
        {item.label}
      </span>
    </button>
  );
}
