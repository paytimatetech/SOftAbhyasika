import {
  ArrowRight,
  CalendarClock,
  Check,
  CreditCard,
  Megaphone,
  Pin,
  Wrench,
} from 'lucide-react';
import type {
  LibraryAnnouncementItem,
  NavTabId,
  StudentNotificationCategory,
  StudentNotificationItem,
} from '../../types/dashboard';

const CATEGORY_ICON: Record<StudentNotificationCategory, typeof Megaphone> = {
  fee: CreditCard,
  seat: CalendarClock,
  facility: Wrench,
  announcement: Megaphone,
};

const CATEGORY_STYLES: Record<
  StudentNotificationCategory,
  { iconBg: string; iconColor: string; pillBg: string; pillText: string }
> = {
  fee: {
    iconBg: 'bg-[#FFF4E5]',
    iconColor: 'text-[#B54708]',
    pillBg: 'bg-[#FFF4E5]',
    pillText: 'text-[#B54708]',
  },
  seat: {
    iconBg: 'bg-[#EFF8FF]',
    iconColor: 'text-[#175CD3]',
    pillBg: 'bg-[#EFF8FF]',
    pillText: 'text-[#175CD3]',
  },
  facility: {
    iconBg: 'bg-[#EEF2FF]',
    iconColor: 'text-[#3538CD]',
    pillBg: 'bg-[#EEF2FF]',
    pillText: 'text-[#3538CD]',
  },
  announcement: {
    iconBg: 'bg-[#EAF8F0]',
    iconColor: 'text-[#027A48]',
    pillBg: 'bg-[#EAF8F0]',
    pillText: 'text-[#027A48]',
  },
};

interface AnnouncementBoardCardProps {
  announcement: LibraryAnnouncementItem;
}

/**
 * Notice Board circular card shown for library-wide schedules and announcements.
 */
export function AnnouncementBoardCard({
  announcement,
}: AnnouncementBoardCardProps) {
  const toneBorder =
    announcement.tone === 'warning'
      ? 'border-[#FDE2B8] bg-[#FFFAF0]'
      : announcement.tone === 'success'
        ? 'border-[#D1FADF] bg-[#F6FEF9]'
        : 'border-[#DCE6FF] bg-[#F8FAFF]';

  const toneBadge =
    announcement.tone === 'warning'
      ? 'bg-[#FFF4E5] text-[#B54708]'
      : announcement.tone === 'success'
        ? 'bg-[#EAF8F0] text-[#027A48]'
        : 'bg-[#EFF8FF] text-[#175CD3]';

  return (
    <article
      className={`rounded-[14px] border p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${toneBorder}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {announcement.pinned && (
            <Pin className="h-3.5 w-3.5 shrink-0 text-[#101828]" strokeWidth={2} />
          )}
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${toneBadge}`}
          >
            {announcement.effectiveWindow}
          </span>
        </div>
        <span className="text-[10px] font-medium text-[#667085]">
          {announcement.branchTag}
        </span>
      </div>

      <h3 className="mt-2 text-[13px] font-semibold leading-snug text-[#101828]">
        {announcement.title}
      </h3>
      <p className="mt-1 text-[11.5px] leading-relaxed text-[#475467]">
        {announcement.summary}
      </p>
    </article>
  );
}

interface StudentNotificationCardProps {
  item: StudentNotificationItem;
  onMarkRead: (id: string) => void;
  onAction: (targetNav: NavTabId | undefined, item: StudentNotificationItem) => void;
}

/**
 * Individual student notification card with unread status dot, category pill, and quick deep link.
 */
export function StudentNotificationCard({
  item,
  onMarkRead,
  onAction,
}: StudentNotificationCardProps) {
  const Icon = CATEGORY_ICON[item.category];
  const styles = CATEGORY_STYLES[item.category];

  return (
    <article
      className={`rounded-[16px] border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors ${
        item.unread ? 'border-[#B2DDFF]' : 'border-[#EAECF0]'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] ${styles.iconBg} ${styles.iconColor}`}
        >
          <Icon className="h-4 w-4" strokeWidth={1.9} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {item.unread && (
                <span
                  aria-label="Unread"
                  className="h-2 w-2 rounded-full bg-[#2684E8]"
                />
              )}
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${styles.pillBg} ${styles.pillText}`}
              >
                {item.categoryLabel}
              </span>
              {item.priority === 'urgent' && (
                <span className="rounded-full bg-[#FEE4E2] px-2 py-0.5 text-[10px] font-semibold text-[#B42318]">
                  Action Due
                </span>
              )}
            </div>

            <span className="text-[10.5px] font-medium text-[#667085]">
              {item.timeText}
            </span>
          </div>

          <h3 className="mt-1.5 text-[13.5px] font-semibold leading-snug text-[#101828]">
            {item.title}
          </h3>
          <p className="mt-1 text-[12px] leading-relaxed text-[#475467]">
            {item.message}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2F4F7] pt-2.5">
            {item.unread ? (
              <button
                type="button"
                onClick={() => onMarkRead(item.id)}
                className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-medium text-[#344054] transition-colors hover:bg-[#EAECF0]"
              >
                <Check className="h-3 w-3 text-[#12B76A]" strokeWidth={2.2} />
                <span>Mark read</span>
              </button>
            ) : (
              <span className="text-[10.5px] font-medium text-[#98A2B3]">
                Read
              </span>
            )}

            {item.actionLabel && (
              <button
                type="button"
                onClick={() => onAction(item.targetNav, item)}
                className="inline-flex items-center gap-1 rounded-full bg-[#101828] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
              >
                <span>{item.actionLabel}</span>
                <ArrowRight className="h-3 w-3" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
