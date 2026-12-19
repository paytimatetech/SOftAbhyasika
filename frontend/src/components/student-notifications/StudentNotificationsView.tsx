import { useEffect, useMemo, useState } from 'react';
import { BellOff, Megaphone, SlidersHorizontal } from 'lucide-react';
import {
  fetchMyNotifications,
  markAllMyNotificationsRead,
  markMyNotificationRead,
} from '../../services/studentApi';
import type {
  LibraryAnnouncementItem,
  NavTabId,
  StudentNotificationCategory,
  StudentNotificationItem,
} from '../../types/dashboard';
import {
  AnnouncementBoardCard,
  StudentNotificationCard,
} from './NotificationCards';
import { StudentNotificationsHeader } from './StudentNotificationsHeader';

type FilterTabId = 'all' | 'unread' | StudentNotificationCategory;

interface StudentNotificationsViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onNavigate: (tab: NavTabId) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Student Notifications & Library Announcements module (Live PostgreSQL).
 */
export function StudentNotificationsView({
  onBack,
  onProfileClick,
  onNavigate,
  onToast,
}: StudentNotificationsViewProps) {
  const [notifications, setNotifications] = useState<StudentNotificationItem[]>([]);
  const [announcements, setAnnouncements] = useState<LibraryAnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterTabId>('all');
  const [feeSmsEnabled, setFeeSmsEnabled] = useState(true);
  const [quietHoursMuted, setQuietHoursMuted] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMyNotifications()
      .then((res) => {
        if (!active) return;
        setNotifications(
          res.notifications.map((n) => ({
            id: n.id,
            category: n.category,
            categoryLabel: n.badgeLabel,
            priority: n.category === 'fee' ? 'urgent' : 'normal',
            title: n.title,
            message: n.description,
            timeText: n.timestamp,
            unread: n.unread,
            actionLabel: n.actionLabel,
            targetNav: n.targetNav as NavTabId | undefined,
          })),
        );
        setAnnouncements(
          res.announcements.map((a) => ({
            id: a.id,
            title: a.title,
            summary: a.description,
            effectiveWindow: a.scheduleTag,
            branchTag: 'Your Branch',
            tone: a.pinned ? 'blue' : 'warning',
            pinned: a.pinned,
          })),
        );
      })
      .catch((err) => {
        if (!active) return;
        onToast(err instanceof Error ? err.message : 'Unable to load notifications');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onToast]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  );

  const filterChips: { id: FilterTabId; label: string; count: number }[] = useMemo(
    () => [
      { id: 'all', label: 'All Alerts', count: notifications.length },
      { id: 'unread', label: 'Unread', count: unreadCount },
      {
        id: 'fee',
        label: 'Fee & Renewal',
        count: notifications.filter((n) => n.category === 'fee').length,
      },
      {
        id: 'seat',
        label: 'Seat & Shifts',
        count: notifications.filter((n) => n.category === 'seat').length,
      },
      {
        id: 'facility',
        label: 'Facilities',
        count: notifications.filter((n) => n.category === 'facility').length,
      },
      {
        id: 'announcement',
        label: 'Announcements',
        count: notifications.filter((n) => n.category === 'announcement').length,
      },
    ],
    [notifications, unreadCount],
  );

  const visibleNotifications = useMemo(() => {
    if (activeFilter === 'all') return notifications;
    if (activeFilter === 'unread') return notifications.filter((n) => n.unread);
    return notifications.filter((n) => n.category === activeFilter);
  }, [notifications, activeFilter]);

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    );
    try {
      await markMyNotificationRead(id);
      onToast('Notification marked as read');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await markAllMyNotificationsRead();
      onToast('All student notifications marked as read');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to mark all as read');
    }
  };

  const handleAction = (
    targetNav: NavTabId | undefined,
    item: StudentNotificationItem,
  ) => {
    void markMyNotificationRead(item.id).catch(() => {});
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)),
    );
    if (targetNav) {
      onNavigate(targetNav);
      return;
    }
    onToast(item.title);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-10">
      <StudentNotificationsHeader
        unreadCount={unreadCount}
        onBack={onBack}
        onMarkAllRead={handleMarkAllRead}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {/* Filter Bar */}
        <section
          aria-label="Notification Filters"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
        >
          {filterChips.map((chip) => {
            const active = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActiveFilter(chip.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                  active
                    ? 'border-[#101828] bg-[#101828] text-white'
                    : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F2F4F7]'
                }`}
              >
                <span>{chip.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F2F4F7] text-[#344054]'
                  }`}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          {/* Left / Main Activity Alerts Column */}
          <section
            aria-label="Personal Student Alerts"
            className="space-y-3 lg:col-span-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                RECENT PERSONAL ALERTS ({visibleNotifications.length})
              </h2>
              <span className="text-[11px] font-medium text-[#667085]">
                {loading ? 'Syncing…' : 'Live Sync'}
              </span>
            </div>

            {loading ? (
              <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center text-[12.5px] text-[#667085]">
                Loading your notifications…
              </div>
            ) : visibleNotifications.length > 0 ? (
              <div className="space-y-3">
                {visibleNotifications.map((item) => (
                  <StudentNotificationCard
                    key={item.id}
                    item={item}
                    onMarkRead={handleMarkRead}
                    onAction={handleAction}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                <BellOff className="mx-auto h-7 w-7 text-[#98A2B3]" strokeWidth={1.75} />
                <p className="mt-2.5 text-[14px] font-semibold text-[#101828]">
                  You&apos;re all caught up
                </p>
                <p className="mt-1 text-[12px] text-[#667085]">
                  No notifications under this filter right now.
                </p>
              </div>
            )}
          </section>

          {/* Right Column: Library Notice Board + Alert Channels */}
          <div className="space-y-4 lg:col-span-5">
            <section
              aria-label="Library Notice Board"
              className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            >
              <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#EFF8FF] text-[#2684E8]">
                    <Megaphone className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#101828]">
                      Library Notice Board
                    </h2>
                    <p className="text-[11px] text-[#667085]">
                      Official circulars from Main Branch HQ
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#344054]">
                  {announcements.length} Pinned
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {announcements.map((ann) => (
                  <AnnouncementBoardCard key={ann.id} announcement={ann} />
                ))}
              </div>
            </section>

            <section
              aria-label="Alert Channel Preferences"
              className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
            >
              <div className="flex items-center gap-2 border-b border-[#F2F4F7] pb-3">
                <SlidersHorizontal className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
                <h2 className="text-[13.5px] font-semibold text-[#101828]">
                  Alert Channel Settings
                </h2>
              </div>

              <div className="mt-3 space-y-3">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#101828]">
                      Fee Due &amp; Receipt WhatsApp SMS
                    </p>
                    <p className="text-[11px] text-[#667085]">
                      Instant reminder 48 hours before plan expiry
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={feeSmsEnabled}
                    onChange={(e) => {
                      setFeeSmsEnabled(e.target.checked);
                      onToast(
                        e.target.checked
                          ? 'Fee WhatsApp alerts enabled'
                          : 'Fee WhatsApp alerts paused',
                      );
                    }}
                    className="h-4 w-4 accent-[#101828]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#F2F4F7] pt-3">
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#101828]">
                      Mute Study Shift Non-Urgent Pings
                    </p>
                    <p className="text-[11px] text-[#667085]">
                      Silence general circulars during 06:00 AM – 12:00 PM
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={quietHoursMuted}
                    onChange={(e) => {
                      setQuietHoursMuted(e.target.checked);
                      onToast(
                        e.target.checked
                          ? 'Study-hour silent mode turned on'
                          : 'Study-hour silent mode turned off',
                      );
                    }}
                    className="h-4 w-4 accent-[#101828]"
                  />
                </label>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
