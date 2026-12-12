import {
  BadgeCheck,
  Building2,
  ChevronRight,
  FileText,
  HelpCircle,
  KeyRound,
  LogOut,
  Pencil,
  Shield,
  ShieldAlert,
  User,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { OwnerProfileIconKey, OwnerProfileSettingRow } from '../../types/dashboard';

/**
 * Compact white application header for Owner Profile & Account Management.
 */
export function OwnerProfileHeader({
  onEditClick,
  onProfileClick,
}: {
  onEditClick: () => void;
  onProfileClick: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
        <h1 className="text-[17px] font-semibold leading-[22px] tracking-[-0.015em] text-[#101828] md:text-[19px]">
          Profile More
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEditClick}
            aria-label="Edit profile"
            className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA]"
          >
            <Pencil className="h-[17px] w-[17px]" strokeWidth={1.85} />
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Owner account profile"
            className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#101828] bg-[#101828] text-white transition-colors hover:bg-[#1D2939]"
          >
            <User className="h-[17px] w-[17px]" strokeWidth={1.85} />
          </button>
        </div>
      </div>
    </header>
  );
}

/**
 * Circular avatar with small green online/active status dot.
 */
export function AvatarWithStatusIndicator({ initials }: { initials: string }) {
  return (
    <div className="relative shrink-0">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#101828] text-[15px] font-semibold tracking-tight text-white ring-4 ring-[#F2F4F7]">
        {initials}
      </div>
      <span
        aria-label="Online"
        className="absolute bottom-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
      </span>
    </div>
  );
}

export function AccountStatusBadge({ label = 'Active' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A6F4C5] bg-[#EAF5EF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#027A48]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
      <span>{label}</span>
    </span>
  );
}

export function RoleBadge({ label = 'Owner' }: { label?: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#475467]">
      {label}
    </span>
  );
}

export function BranchContextPanel({ contextValue }: { contextValue: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-[12px] border border-[#EAECF0] bg-[#F2F4F7] p-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[#EAECF0] bg-white text-[#2684E8]">
        <Building2 className="h-4 w-4" strokeWidth={1.85} />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-medium text-[#667085]">Current Branch Context</p>
        <p className="truncate text-[12px] font-semibold text-[#101828]">{contextValue}</p>
      </div>
    </div>
  );
}

export function VerificationBadge({ label = 'Verified Account' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#A6F4C5] bg-[#EAF5EF] px-2 py-0.5 text-[10px] font-semibold text-[#027A48]">
      <BadgeCheck className="h-3 w-3 text-[#12B76A]" strokeWidth={2.1} />
      <span>{label}</span>
    </span>
  );
}

export function SecurityStatusBadge({ label = '2FA On' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#A6F4C5] bg-[#EAF5EF] px-2 py-0.5 text-[10px] font-semibold text-[#027A48]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
      <span>{label}</span>
    </span>
  );
}

export function ProfileSectionHeader({
  title,
  rightContent,
}: {
  title: string;
  rightContent?: ReactNode;
}) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
      <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
        {title}
      </h2>
      {rightContent}
    </div>
  );
}

interface ContactInformationRowProps {
  icon: ReactNode;
  label: string;
  value: string;
  verified?: boolean;
  isLast?: boolean;
}

export function ContactInformationRow({
  icon,
  label,
  value,
  verified = false,
  isLast = false,
}: ContactInformationRowProps) {
  return (
    <div
      className={`flex items-center justify-between gap-3 px-3.5 py-3 ${
        isLast ? '' : 'border-b border-[#EAECF0]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] text-[#344054]">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium text-[#667085]">{label}</p>
          <p className="truncate text-[12.5px] font-semibold text-[#101828]">{value}</p>
        </div>
      </div>

      {verified && (
        <BadgeCheck
          aria-label="Verified"
          className="h-4 w-4 shrink-0 text-[#12B76A]"
          strokeWidth={2}
        />
      )}
    </div>
  );
}

const PROFILE_ROW_ICONS: Record<OwnerProfileIconKey, typeof User> = {
  user: User,
  building: Building2,
  shield: Shield,
  privacy: ShieldAlert,
  help: HelpCircle,
  file: FileText,
};

export function ProfileSettingsRow({
  row,
  onClick,
  isLast = false,
}: {
  row: OwnerProfileSettingRow;
  onClick: (row: OwnerProfileSettingRow) => void;
  isLast?: boolean;
}) {
  const Icon = PROFILE_ROW_ICONS[row.icon];

  return (
    <button
      type="button"
      onClick={() => onClick(row)}
      className={`group flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[#F9FAFB] active:bg-[#F2F4F7] ${
        isLast ? '' : 'border-b border-[#EAECF0]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] text-[#344054] transition-colors group-hover:bg-[#101828] group-hover:text-white">
          <Icon className="h-[17px] w-[17px]" strokeWidth={1.85} />
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[13px] font-semibold leading-[18px] text-[#101828]">
              {row.title}
            </span>
            {row.badgeText && <SecurityStatusBadge label={row.badgeText} />}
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

export function AccountActionButton({
  iconType,
  label,
  onClick,
}: {
  iconType: 'edit' | 'security';
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#EAECF0] bg-white px-4 py-3 text-[13px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:bg-[#F7F8FA] active:scale-[0.99]"
    >
      {iconType === 'edit' ? (
        <Pencil className="h-4 w-4 text-[#2684E8]" strokeWidth={1.85} />
      ) : (
        <KeyRound className="h-4 w-4 text-[#344054]" strokeWidth={1.85} />
      )}
      <span>{label}</span>
    </button>
  );
}

export function OwnerLogoutButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#EAECF0] bg-white px-4 py-3 text-[13px] font-semibold text-[#F04438] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:border-[#F8D0D3] hover:bg-[#FEF3F2] active:scale-[0.99]"
    >
      <LogOut className="h-4 w-4" strokeWidth={1.9} />
      <span>Log Out</span>
    </button>
  );
}

export function ApplicationVersionFooter() {
  return (
    <footer className="pb-2 pt-1 text-center text-[11px] font-medium text-[#667085]">
      Abhyasika Operational POS • Version 2.8.4 (Build 890).
    </footer>
  );
}
