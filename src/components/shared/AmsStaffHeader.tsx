import { BookOpen, User } from 'lucide-react';
import { NotificationIcon } from '../NotificationIcon';

interface AmsStaffHeaderProps {
  subtitle: string;
  branchBadge?: string;
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
}

/**
 * Reusable AMS Staff application header shared across Student Requests and Facility Management.
 */
export function AmsStaffHeader({
  subtitle,
  branchBadge,
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
}: AmsStaffHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
            <BookOpen className="h-5 w-5" strokeWidth={1.9} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[16px] font-semibold leading-[20px] tracking-[-0.015em] text-[#101828] md:text-[18px]">
                AMS Staff
              </h1>
              {branchBadge && (
                <span className="shrink-0 rounded-[6px] border border-[#B2DDFF] bg-[#EFF8FF] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.05em] text-[#175CD3]">
                  {branchBadge}
                </span>
              )}
            </div>
            <p className="truncate text-[12px] font-medium leading-[16px] text-[#667085]">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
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
    </header>
  );
}
