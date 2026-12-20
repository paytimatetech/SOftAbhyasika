import { ChevronDown, ShieldCheck, User } from 'lucide-react';
import { NotificationIcon } from '../NotificationIcon';

interface OwnerDashboardHeaderProps {
  selectedBranch: string;
  branchOptions: string[];
  onBranchChange: (branch: string) => void;
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
}

/**
 * Sticky Owner Portal top navigation header and executive HQ status banner.
 */
export function OwnerDashboardHeader({
  selectedBranch,
  branchOptions,
  onBranchChange,
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
}: OwnerDashboardHeaderProps) {
  const todayLabel = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md">
      <div className="border-b border-[#EAECF0]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
          {/* Left: Brand Logo + Title */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#101828] text-[15px] font-bold text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
              A
            </div>
            <div className="min-w-0">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#2684E8]">
                AMS OWNER PORTAL
              </p>
              <h1 className="truncate text-[16px] font-semibold leading-tight text-[#101828] sm:text-[18px]">
                Owner Dashboard
              </h1>
            </div>
          </div>

          {/* Right: Branch Filter + Notifications + Profile */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="relative inline-flex items-center">
              <select
                aria-label="Select Owner Branch View"
                value={selectedBranch}
                onChange={(e) => onBranchChange(e.target.value)}
                className="max-w-[145px] truncate appearance-none rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] py-1.5 pl-2.5 pr-7 text-[11px] font-semibold text-[#101828] transition-colors hover:bg-white focus:border-[#2684E8] focus:outline-none sm:max-w-[220px] sm:pl-3 sm:text-[11.5px]"
              >
                {branchOptions.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#667085]"
                strokeWidth={2}
              />
            </div>

            <NotificationIcon
              unreadCount={unreadNotifications}
              hasUnread={unreadNotifications > 0}
              isActive={notificationsOpen}
              onClick={onNotificationClick}
            />

            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open Owner Profile"
              className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
            >
              <User className="h-4.5 w-4.5" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </div>

      {/* Slim Executive Clearance Banner */}
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]/90">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 md:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#344054]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A] ring-2 ring-[#EAF5EF]" />
            <span className="font-semibold text-[#101828]">
              Abhyasika Study • Enterprise Multi-Desk (AMS-HQ)
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475467]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={2} />
            <span>Owner Clearance • {todayLabel}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
