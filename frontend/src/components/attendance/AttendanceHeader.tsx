import { BookOpen, Building2, ChevronDown, User } from 'lucide-react';
import { NotificationIcon } from '../NotificationIcon';

interface BranchSelectorProps {
  value: string;
  options: string[];
  onChange: (branch: string) => void;
}

/**
 * Reusable branch selector dropdown for the AMS application header.
 */
export function BranchSelector({ value, options, onChange }: BranchSelectorProps) {
  return (
    <label className="relative flex min-w-0 items-center rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2 text-[13px] font-medium text-[#101828]">
      <Building2 className="mr-2 h-4 w-4 shrink-0 text-[#2684E8]" strokeWidth={1.85} />
      <select
        aria-label="Branch selector"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none truncate bg-transparent pr-5 text-[13px] font-medium text-[#101828] focus:outline-none"
      >
        {options.map((branch) => (
          <option key={branch} value={branch}>
            {branch}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#667085]"
        strokeWidth={1.85}
      />
    </label>
  );
}

interface AttendanceHeaderProps {
  selectedBranch: string;
  branchOptions: string[];
  onBranchChange: (branch: string) => void;
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
}

/**
 * White sticky AMS Application Header with library icon mark, page title, branch selector,
 * notification icon, and staff profile trigger.
 */
export function AttendanceHeader({
  selectedBranch,
  branchOptions,
  onBranchChange,
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
}: AttendanceHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
            <BookOpen className="h-5 w-5" strokeWidth={1.9} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#2684E8]">
                AMS
              </span>
              <span className="text-[#D0D5DD]">•</span>
              <span className="truncate text-[12px] font-medium text-[#667085]">
                Library Staff
              </span>
            </div>
            <h1 className="truncate text-[18px] font-semibold leading-[23px] tracking-[-0.015em] text-[#101828] md:text-[20px]">
              Attendance
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block sm:w-[175px]">
            <BranchSelector
              value={selectedBranch}
              options={branchOptions}
              onChange={onBranchChange}
            />
          </div>

          <NotificationIcon
            unreadCount={unreadNotifications}
            hasUnread={unreadNotifications > 0}
            onClick={onNotificationClick}
            isActive={notificationsOpen}
          />

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Staff profile"
            className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <User className="h-[19px] w-[19px]" strokeWidth={1.85} />
          </button>
        </div>
      </div>

      {/* Compact Branch Selector row on small phones */}
      <div className="mt-2.5 sm:hidden">
        <BranchSelector
          value={selectedBranch}
          options={branchOptions}
          onChange={onBranchChange}
        />
      </div>
    </header>
  );
}
