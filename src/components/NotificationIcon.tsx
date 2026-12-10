import { Bell } from 'lucide-react';

interface NotificationIconProps {
  unreadCount?: number;
  hasUnread?: boolean;
  onClick?: () => void;
  isActive?: boolean;
}

/**
 * Reusable header notification button with outline bell icon and unread indicator.
 */
export function NotificationIcon({
  unreadCount = 0,
  hasUnread = true,
  onClick,
  isActive = false,
}: NotificationIconProps) {
  const showIndicator = hasUnread || unreadCount > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
      className={`relative flex h-10 w-10 items-center justify-center rounded-[12px] border transition-colors ${
        isActive
          ? 'border-[#101828] bg-[#101828] text-white'
          : 'border-[#EAECF0] bg-white text-[#101828] hover:bg-[#F7F8FA]'
      }`}
    >
      <Bell className="h-[19px] w-[19px]" strokeWidth={1.85} />
      {showIndicator && (
        <span
          className={`absolute right-2 top-2 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#F04438] ring-2 ${
            isActive ? 'ring-[#101828]' : 'ring-white'
          }`}
        />
      )}
    </button>
  );
}
