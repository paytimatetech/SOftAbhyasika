import { ArrowLeft, User } from 'lucide-react';
import { NotificationIcon } from '../NotificationIcon';

interface StaffAttendanceHeaderProps {
  selectedBranch: string;
  onBack: () => void;
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
}

/**
 * Compact white top navigation header for Staff Attendance QR Scanner.
 */
export function StaffAttendanceHeader({
  selectedBranch,
  onBack,
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
}: StaffAttendanceHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#EAECF0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
        {/* Left: Back button + Title & Subtitle */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Attendance"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <ArrowLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-semibold leading-tight text-[#101828] sm:text-[18px]">
              Scan Attendance
            </h1>
            <p className="truncate text-[11px] font-medium text-[#667085]">
              {selectedBranch} • Morning Shift
            </p>
          </div>
        </div>

        {/* Right: Notification Bell + Circular Profile Icon */}
        <div className="flex shrink-0 items-center gap-2">
          <NotificationIcon
            unreadCount={unreadNotifications}
            hasUnread={unreadNotifications > 0}
            isActive={notificationsOpen}
            onClick={onNotificationClick}
          />

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open staff profile"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.08)] transition-colors hover:bg-[#1D2939]"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </header>
  );
}
