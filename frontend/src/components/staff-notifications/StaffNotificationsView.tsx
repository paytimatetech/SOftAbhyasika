import { useCallback, useEffect, useMemo, useState } from 'react';
import { BellOff, Search, X } from 'lucide-react';
import { STAFF_NOTIFICATION_TABS } from '../../data/mockStaffNotifications';
import {
  createStaffAlertApi,
  fetchStaffAlerts,
  markAllStaffAlertsReadApi,
  updateStaffAlertApi,
} from '../../services/staffApi';
import type {
  NavTabId,
  StaffNotificationCategory,
  StaffNotificationItem,
  StaffNotificationPriority,
} from '../../types/dashboard';
import { StaffNotificationCard } from './StaffNotificationCard';
import { StaffNotificationsHeader } from './StaffNotificationsHeader';

interface StaffNotificationsViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onNavigate: (tab: NavTabId) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Staff Notifications & Reminders center.
 */
export function StaffNotificationsView({
  onBack,
  onProfileClick,
  onNavigate,
  onToast,
}: StaffNotificationsViewProps) {
  const [items, setItems] = useState<StaffNotificationItem[]>([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StaffNotificationCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Reminder Modal
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContext, setDraftContext] = useState('');
  const [draftMessage, setDraftMessage] = useState('');
  const [draftPriority, setDraftPriority] =
    useState<StaffNotificationPriority>('reminder');

  const loadAlerts = useCallback(async () => {
    try {
      const data = await fetchStaffAlerts();
      setItems(data.items);
      setCompletedCount(data.completedCount);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load staff alerts');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts]);

  const counts = useMemo(() => {
    const unread = items.filter((i) => i.isUnread && !i.isCompleted).length;
    const urgent = items.filter((i) => i.priority === 'urgent' && !i.isCompleted).length;
    const followUps = items.filter(
      (i) => i.priority === 'reminder' && !i.isCompleted,
    ).length;
    return { unread, urgent, followUps, completedToday: completedCount };
  }, [items, completedCount]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeTab === 'unread' && (!item.isUnread || item.isCompleted)) {
        return false;
      }
      if (
        activeTab !== 'all' &&
        activeTab !== 'unread' &&
        item.category !== activeTab
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.contextChip.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [items, activeTab, searchQuery]);

  const handleMarkAllRead = async () => {
    try {
      await markAllStaffAlertsReadApi();
      setItems((prev) => prev.map((i) => ({ ...i, isUnread: false })));
      onToast('All staff alerts marked as read');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to mark alerts read');
    }
  };

  const handlePrimaryAction = async (item: StaffNotificationItem) => {
    try {
      await updateStaffAlertApi(item.id, 'read');
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isUnread: false } : i)),
      );
      if (item.targetNav) {
        onNavigate(item.targetNav);
        return;
      }
      onToast(`${item.primaryActionLabel}: ${item.contextChip}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to open alert');
    }
  };

  const handleSnooze = async (item: StaffNotificationItem) => {
    try {
      await updateStaffAlertApi(item.id, 'snooze');
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, isUnread: false, isSnoozed: true } : i,
        ),
      );
      onToast(`Snoozed "${item.title}" for 1 hour`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to snooze alert');
    }
  };

  const handleMarkDone = async (item: StaffNotificationItem) => {
    try {
      await updateStaffAlertApi(item.id, 'complete');
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, isUnread: false, isCompleted: true } : i,
        ),
      );
      setCompletedCount((n) => n + 1);
      onToast(`Completed: ${item.title}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to complete alert');
    }
  };

  const handleCreateReminder = async () => {
    if (!draftTitle.trim() || !draftContext.trim()) {
      onToast('Enter reminder title and student/desk context');
      return;
    }

    try {
      const created = await createStaffAlertApi({
        title: draftTitle.trim(),
        contextChip: draftContext.trim(),
        message: draftMessage.trim() || undefined,
        priority: draftPriority,
        category: 'fee-followup',
      });
      setItems((prev) => [created, ...prev]);
      onToast(`Added reminder for ${created.contextChip}`);
      setDraftTitle('');
      setDraftContext('');
      setDraftMessage('');
      setNewModalOpen(false);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save reminder');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      <StaffNotificationsHeader
        unreadCount={counts.unread}
        onBack={onBack}
        onMarkAllRead={handleMarkAllRead}
        onNewReminder={() => setNewModalOpen(true)}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        {/* 3 Equal-Width KPI Cards */}
        <section
          aria-label="Staff Notification Statistics"
          className="grid grid-cols-3 gap-2.5 sm:gap-3.5"
        >
          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[10px] font-semibold uppercase tracking-[0.04em] text-[#667085] sm:text-[11px]">
                URGENT ALERTS
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#F04438]" />
            </div>
            <p className="mt-1.5 text-[20px] font-bold text-[#101828] sm:text-[22px]">
              {counts.urgent}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-medium text-[#B42318] sm:text-[11px]">
              Desk Action
            </p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[10px] font-semibold uppercase tracking-[0.04em] text-[#667085] sm:text-[11px]">
                FOLLOW-UPS
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#F79009]" />
            </div>
            <p className="mt-1.5 text-[20px] font-bold text-[#101828] sm:text-[22px]">
              {counts.followUps}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-medium text-[#B54708] sm:text-[11px]">
              Call &amp; Ping Queue
            </p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[10px] font-semibold uppercase tracking-[0.04em] text-[#667085] sm:text-[11px]">
                COMPLETED
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A]" />
            </div>
            <p className="mt-1.5 text-[20px] font-bold text-[#101828] sm:text-[22px]">
              {counts.completedToday}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-medium text-[#027A48] sm:text-[11px]">
              Shift #102 Log
            </p>
          </article>
        </section>

        {/* Search & Category Chips */}
        <section aria-label="Filter Notifications" className="space-y-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
              strokeWidth={1.85}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, desk, alert or ticket..."
              className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-white pl-9 pr-9 text-[12.5px] text-[#101828] placeholder:text-[#98A2B3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus:border-[#2684E8] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {STAFF_NOTIFICATION_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              const badgeCount =
                tab.id === 'all'
                  ? items.length
                  : tab.id === 'unread'
                    ? counts.unread
                    : items.filter((i) => i.category === tab.id).length;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#101828] bg-[#101828] text-white'
                      : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F2F4F7]'
                  }`}
                >
                  {tab.label} ({badgeCount})
                </button>
              );
            })}
          </div>
        </section>

        {/* Notifications Feed */}
        {loading ? (
          <section className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center text-[13px] text-[#667085]">
            Loading live shift alerts...
          </section>
        ) : filteredItems.length === 0 ? (
          <section className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
              <BellOff className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-[14.5px] font-semibold text-[#101828]">
              No matching alerts or reminders
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">
              Clear filters or switch back to All to inspect shift reminders.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveTab('all');
              }}
              className="mt-4 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-4 py-2 text-[12px] font-semibold text-[#101828]"
            >
              Show All Alerts
            </button>
          </section>
        ) : (
          <section
            aria-label="Notifications and Reminders List"
            className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3"
          >
            {filteredItems.map((item) => (
              <StaffNotificationCard
                key={item.id}
                item={item}
                onPrimaryAction={handlePrimaryAction}
                onSnooze={handleSnooze}
                onMarkDone={handleMarkDone}
              />
            ))}
          </section>
        )}
      </main>

      {/* Add Desk Reminder Modal */}
      {newModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setNewModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  FRONT DESK FOLLOW-UP
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Create Staff Reminder
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Reminder Title *
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="e.g. Collect ID proof copy from new student"
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Student / Desk *
                  </label>
                  <input
                    type="text"
                    value={draftContext}
                    onChange={(e) => setDraftContext(e.target.value)}
                    placeholder="e.g. Tanmay • A-14"
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Priority
                  </label>
                  <select
                    value={draftPriority}
                    onChange={(e) =>
                      setDraftPriority(e.target.value as StaffNotificationPriority)
                    }
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    <option value="reminder">Reminder</option>
                    <option value="urgent">Urgent</option>
                    <option value="system">System / Shift</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Note</label>
                <textarea
                  rows={2}
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Optional details for next shift staff..."
                  className="mt-1 w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-[12px] text-[#101828]"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateReminder}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
