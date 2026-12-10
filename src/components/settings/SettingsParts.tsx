import {
  Armchair,
  Bell,
  Building2,
  CalendarClock,
  ChevronRight,
  Clock,
  Cloud,
  Download,
  HelpCircle,
  IdCard,
  IndianRupee,
  Phone,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { OwnerSettingsRowData, SettingsIconKey } from '../../types/dashboard';

const SETTINGS_ICONS: Record<SettingsIconKey, typeof Building2> = {
  building: Building2,
  phone: Phone,
  clock: Clock,
  seat: Armchair,
  'calendar-clock': CalendarClock,
  card: IdCard,
  rupee: IndianRupee,
  'user-check': UserCheck,
  users: Users,
  shield: Shield,
  bell: Bell,
  sliders: SlidersHorizontal,
  help: HelpCircle,
  download: Download,
  cloud: Cloud,
};

/**
 * Circular light-grey icon container used on every settings row.
 */
export function SettingsIconContainer({ icon }: { icon: SettingsIconKey }) {
  const Icon = SETTINGS_ICONS[icon];
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] text-[#344054] transition-colors group-hover:bg-[#101828] group-hover:text-white">
      <Icon className="h-[17px] w-[17px]" strokeWidth={1.85} />
    </span>
  );
}

/**
 * Reusable Admin badge pill (e.g. Export System Data).
 */
export function AdminBadge({ label = 'ADMIN' }: { label?: string }) {
  return (
    <span className="rounded-[5px] border border-[#B2DDFF] bg-[#EFF8FF] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.05em] text-[#175CD3]">
      {label}
    </span>
  );
}

/**
 * Reusable Encrypted security indicator for Data & Audit section header.
 */
export function SecurityBadge({ label = 'Encrypted' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#027A48]">
      <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={2} />
      <span>{label}</span>
    </span>
  );
}

interface SettingsSectionHeaderProps {
  title: string;
  rightContent?: ReactNode;
}

/**
 * Compact uppercase section heading above grouped settings cards.
 */
export function SettingsSectionHeader({ title, rightContent }: SettingsSectionHeaderProps) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
        {title}
      </h3>
      {rightContent && (
        <div className="text-[10.5px] font-medium text-[#2684E8]">{rightContent}</div>
      )}
    </div>
  );
}

interface SettingsRowProps {
  row: OwnerSettingsRowData;
  onClick: (row: OwnerSettingsRowData) => void;
  isLast?: boolean;
}

/**
 * Clickable white settings row with circular grey icon container, title, description,
 * optional ADMIN badge, and right chevron.
 */
export function SettingsRow({ row, onClick, isLast = false }: SettingsRowProps) {
  return (
    <button
      type="button"
      onClick={() => onClick(row)}
      className={`group flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[#F9FAFB] active:bg-[#F2F4F7] ${
        isLast ? '' : 'border-b border-[#EAECF0]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <SettingsIconContainer icon={row.icon} />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold leading-[18px] text-[#101828]">
              {row.title}
            </span>
            {row.badgeText && <AdminBadge label={row.badgeText} />}
          </div>
          <p className="mt-0.5 truncate text-[11px] leading-[15px] text-[#667085]">
            {row.description}
          </p>
        </div>
      </div>

      <ChevronRight
        className="h-4 w-4 shrink-0 text-[#98A2B3] transition-transform group-hover:translate-x-0.5 group-hover:text-[#101828]"
        strokeWidth={1.85}
      />
    </button>
  );
}
