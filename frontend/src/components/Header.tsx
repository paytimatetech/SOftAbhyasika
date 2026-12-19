import { Building2, ChevronDown, ChevronRight, Clock, Home, Settings } from 'lucide-react';
import { NotificationIcon } from './NotificationIcon';

interface HeaderProps {
  selectedBranch: string;
  selectedShift: string;
  branchOptions: string[];
  shiftOptions: string[];
  onBranchChange: (branch: string) => void;
  onShiftChange: (shift: string) => void;
  unreadNotifications: number;
  onNotificationClick: () => void;
  onSettingsClick: () => void;
  notificationsOpen?: boolean;
  userName?: string;
}

/**
 * Responsive sticky top header adapting cleanly across mobile, tablet, and laptop widths.
 */
export function Header({
  selectedBranch,
  selectedShift,
  branchOptions,
  shiftOptions,
  onBranchChange,
  onShiftChange,
  unreadNotifications,
  onNotificationClick,
  onSettingsClick,
  notificationsOpen = false,
  userName = 'Staff',
}: HeaderProps) {
  const firstName = userName.trim().split(/\s+/).filter(Boolean)[0] || 'Staff';
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 md:py-3.5 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex h-2 w-2 rounded-full bg-[#2684E8]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                  LMS Operations
                </span>
              </div>
              <h1 className="truncate text-[18px] font-semibold leading-[24px] tracking-[-0.015em] text-[#101828] md:text-[20px]">
                Library Staff Dashboard
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <NotificationIcon
                unreadCount={unreadNotifications}
                hasUnread={unreadNotifications > 0}
                onClick={onNotificationClick}
                isActive={notificationsOpen}
              />
              <button
                type="button"
                onClick={onSettingsClick}
                aria-label="Settings and profile"
                className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA]"
              >
                <Settings className="h-[19px] w-[19px]" strokeWidth={1.85} />
              </button>
            </div>
          </div>

          {/* Branch & Shift compact selectors + Desktop actions */}
          <div className="flex flex-wrap items-center gap-2.5 lg:flex-nowrap">
            <label className="relative flex min-w-0 flex-1 items-center rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2 text-[12.5px] font-medium text-[#101828] lg:w-[190px] lg:flex-none">
              <Building2 className="mr-2 h-4 w-4 shrink-0 text-[#2684E8]" strokeWidth={1.85} />
              <select
                aria-label="Branch selector"
                value={selectedBranch}
                onChange={(e) => onBranchChange(e.target.value)}
                className="w-full appearance-none truncate bg-transparent pr-5 text-[13px] font-medium text-[#101828] focus:outline-none"
              >
                {branchOptions.map((branch) => (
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

            <label className="relative flex min-w-0 flex-[1.15] items-center rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2 text-[12.5px] font-medium text-[#101828] lg:w-[210px] lg:flex-none">
              <Clock className="mr-2 h-4 w-4 shrink-0 text-[#667085]" strokeWidth={1.85} />
              <select
                aria-label="Shift selector"
                value={selectedShift}
                onChange={(e) => onShiftChange(e.target.value)}
                className="w-full appearance-none truncate bg-transparent pr-5 text-[13px] font-medium text-[#101828] focus:outline-none"
              >
                {shiftOptions.map((shift) => (
                  <option key={shift} value={shift}>
                    {shift}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#667085]"
                strokeWidth={1.85}
              />
            </label>

            <div className="hidden shrink-0 items-center gap-2 lg:flex">
              <NotificationIcon
                unreadCount={unreadNotifications}
                hasUnread={unreadNotifications > 0}
                onClick={onNotificationClick}
                isActive={notificationsOpen}
              />
              <button
                type="button"
                onClick={onSettingsClick}
                aria-label="Settings and profile"
                className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA]"
              >
                <Settings className="h-[19px] w-[19px]" strokeWidth={1.85} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Greeting & Home Breadcrumb */}
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 md:px-6 md:pt-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1.5 text-[12px] text-[#667085]">
          <Home className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.85} />
          <span className="font-semibold text-[#2684E8]">Home</span>
          <ChevronRight className="h-3.5 w-3.5 text-[#98A2B3]" strokeWidth={1.85} />
          <span>Overview</span>
        </nav>

        <h2 className="text-[24px] font-semibold leading-[30px] tracking-[-0.02em] text-[#101828] md:text-[28px] md:leading-[34px]">
          {greeting}, {firstName}
        </h2>
        <p className="mt-1 text-[14px] leading-[20px] text-[#667085] md:text-[15px]">
          Here&apos;s your library overview.
        </p>
      </div>
    </>
  );
}
