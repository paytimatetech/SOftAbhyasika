import { ArrowLeft, BellRing, CheckCheck, User } from 'lucide-react';

interface StudentNotificationsHeaderProps {
  unreadCount: number;
  onBack: () => void;
  onMarkAllRead: () => void;
  onProfileClick: () => void;
}

/**
 * Sticky top header for Student Notifications & Library Announcements.
 */
export function StudentNotificationsHeader({
  unreadCount,
  onBack,
  onMarkAllRead,
  onProfileClick,
}: StudentNotificationsHeaderProps) {
  return (
    <div className="sticky top-0 z-20">
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-1.5 md:px-6 lg:px-8">
          <span className="text-[11px] font-medium text-[#667085]">
            Alerts &amp; Notice Board
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#12B76A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
            Live Desk Sync
          </span>
        </div>
      </div>

      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex h-[54px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-[16px] font-semibold leading-tight text-[#101828]">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center rounded-full bg-[#2684E8] px-2 py-0.5 text-[10px] font-bold text-white">
                    {unreadCount} New
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-[#667085]">
                Fee reminders, seat updates &amp; hall circulars
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-1.5 text-[11px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
              >
                <CheckCheck className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={2} />
                <span className="hidden sm:inline">Mark all read</span>
              </button>
            )}

            <span className="hidden items-center gap-1 rounded-full border border-[#DCE6FF] bg-[#EFF8FF] px-2.5 py-1 text-[10.5px] font-semibold text-[#175CD3] md:inline-flex">
              <BellRing className="h-3 w-3" strokeWidth={2} />
              SMS &amp; App Alerts On
            </span>

            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open Student Profile"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
            >
              <User className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
