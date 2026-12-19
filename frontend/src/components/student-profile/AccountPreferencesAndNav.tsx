import {
  ArrowLeftRight,
  CalendarCheck,
  ChevronRight,
  FileText,
  Fingerprint,
  Home,
  Lock,
  LogOut,
  Receipt,
  ShieldCheck,
  SlidersHorizontal,
  UserCog,
} from 'lucide-react';
import { STUDENT_FLOATING_NAV_ITEMS } from '../../data/mockStudentProfile';

export type StudentAccountActionId =
  | 'edit-profile'
  | 'login-method'
  | 'privacy'
  | 'terms'
  | 'logout';

interface AccountPreferencesCardProps {
  onSelectAction: (id: StudentAccountActionId) => void;
}

const ACCOUNT_ITEMS: {
  id: StudentAccountActionId;
  title: string;
  description: string;
  icon: typeof UserCog;
  isDanger?: boolean;
}[] = [
  {
    id: 'edit-profile',
    title: 'Edit Profile',
    description: 'Update personal contact info.',
    icon: UserCog,
  },
  {
    id: 'login-method',
    title: 'Change Login Method',
    description: 'Phone OTP & Biometrics enabled.',
    icon: Fingerprint,
  },
  {
    id: 'privacy',
    title: 'Privacy & Permissions',
    description: 'Manage session and device access.',
    icon: ShieldCheck,
  },
  {
    id: 'terms',
    title: 'Terms of Service & Rules',
    description: 'Abhyasika quiet hours and conduct code.',
    icon: FileText,
  },
  {
    id: 'logout',
    title: 'Log Out',
    description: 'Safely log out from this device.',
    icon: LogOut,
    isDanger: true,
  },
];

/**
 * Vertically stacked Account & Preferences card with 5 interactive navigation rows.
 */
export function AccountPreferencesCard({
  onSelectAction,
}: AccountPreferencesCardProps) {
  return (
    <section aria-label="Account and Preferences" className="space-y-2">
      <h3 className="px-0.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#667085]">
        ACCOUNT &amp; PREFERENCES
      </h3>

      <div className="divide-y divide-[#EAECF0] overflow-hidden rounded-[16px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        {ACCOUNT_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectAction(item.id)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#F9FAFB]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    item.isDanger
                      ? 'bg-[#FCEBEC] text-[#F04438]'
                      : 'bg-[#F2F4F7] text-[#101828]'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.85} />
                </span>

                <div className="min-w-0">
                  <p
                    className={`text-[13px] font-semibold leading-tight ${
                      item.isDanger ? 'text-[#F04438]' : 'text-[#101828]'
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#667085]">
                    {item.description}
                  </p>
                </div>
              </div>

              <ChevronRight
                className={`h-4 w-4 shrink-0 ${
                  item.isDanger ? 'text-[#F04438]' : 'text-[#98A2B3]'
                }`}
                strokeWidth={2}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Centered security footer card below Account & Preferences.
 */
export function StudentSecurityFooter() {
  return (
    <footer className="flex flex-col items-center justify-center py-4 text-center">
      <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#667085]">
        <Lock className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.9} />
        <span>256-bit Student Data Protection</span>
      </div>
      <p className="mt-1 text-[10.5px] text-[#98A2B3]">
        Abhyasika Student App v2.4.1 (Build 412)
      </p>
    </footer>
  );
}

interface StudentFloatingBottomNavProps {
  activeTab: 'home' | 'attendance' | 'fees' | 'requests' | 'more';
  onSelectTab: (id: 'home' | 'attendance' | 'fees' | 'requests' | 'more') => void;
}

const FLOATING_ICONS = {
  home: Home,
  attendance: CalendarCheck,
  fees: Receipt,
  requests: ArrowLeftRight,
  more: SlidersHorizontal,
};

/**
 * Dark navy floating pill bottom navigation with bright lime-green (#D9F500) active highlight on Home.
 */
export function StudentFloatingBottomNav({
  activeTab,
  onSelectTab,
}: StudentFloatingBottomNavProps) {
  return (
    <div className="pointer-events-none fixed bottom-3 left-0 right-0 z-30 flex justify-center px-3 md:hidden">
      <nav
        aria-label="Student Portal Navigation"
        className="pointer-events-auto flex w-full max-w-[390px] items-center justify-between gap-1 rounded-[22px] bg-[#101828] p-1.5 shadow-[0_10px_28px_rgba(16,24,40,0.34)]"
      >
        {STUDENT_FLOATING_NAV_ITEMS.map((item) => {
          const Icon = FLOATING_ICONS[item.id];
          const isSelected = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isSelected ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[16px] px-1 py-2 transition-all ${
                isSelected
                  ? 'bg-[#D9F500] text-[#101828] shadow-[0_2px_8px_rgba(217,245,0,0.3)]'
                  : 'text-[#98A2B3] hover:text-white'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={isSelected ? 2.2 : 1.85} />
              <span className="text-[10px] font-semibold leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
