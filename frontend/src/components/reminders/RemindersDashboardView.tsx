import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ShieldCheck, User, X } from 'lucide-react';
import {
  fetchOwnerReminders,
  sendOwnerReminderNotice,
} from '../../services/ownerApi';
import type {
  ReminderCategoryTabId,
  ReminderFilterTabId,
  StudentReminderItem,
} from '../../types/dashboard';
import { NotificationIcon } from '../NotificationIcon';
import { AuditSafeguardCard } from './AuditSafeguardCard';
import { ReminderCategorySelector } from './ReminderCategorySelector';
import { ReminderFilterChip } from './ReminderFilterChip';
import { ReminderSummaryCard } from './ReminderSummaryCard';
import { StudentReminderCard } from './StudentReminderCard';

interface RemindersDashboardViewProps {
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onBack: () => void;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Reminders Management dashboard (Screen 10).
 */
export function RemindersDashboardView({
  unreadNotifications,
  notificationsOpen = false,
  onBack,
  onNotificationClick,
  onProfileClick,
  onToast,
}: RemindersDashboardViewProps) {
  const [records, setRecords] = useState<StudentReminderItem[]>([]);
  const [summaryStats, setSummaryStats] = useState({
    dueSoon: 0,
    overdue: 0,
    scheduled: 0,
    sent: 0,
  });
  const [categoryTab, setCategoryTab] = useState<ReminderCategoryTabId>('renewals');
  const [filterTab, setFilterTab] = useState<ReminderFilterTabId>('all');

  const [detailModalItem, setDetailModalItem] = useState<StudentReminderItem | null>(null);
  const [noticeModalItem, setNoticeModalItem] = useState<StudentReminderItem | null>(null);
  const [scheduleDateInput, setScheduleDateInput] = useState('12 Oct 2026');

  const loadReminders = async () => {
    try {
      const data = await fetchOwnerReminders();
      setRecords(data.reminders);
      setSummaryStats(data.summary);
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Unable to load reminders from server',
      );
    }
  };

  useEffect(() => {
    void loadReminders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      if (categoryTab === 'fee-dues' && item.category !== 'fee-dues') return false;
      if (filterTab !== 'all' && item.status !== filterTab) return false;
      return true;
    });
  }, [records, categoryTab, filterTab]);

  const handleToggleTrailing = (item: StudentReminderItem) => {
    if (item.trailingIcon === 'pause') {
      const nextStatus = item.status === 'paused' ? 'scheduled' : 'paused';
      setRecords((prev) =>
        prev.map((rec) => (rec.id === item.id ? { ...rec, status: nextStatus } : rec)),
      );
      onToast(
        nextStatus === 'paused'
          ? `Paused scheduled reminder for ${item.name}`
          : `Resumed scheduled reminder for ${item.name}`,
      );
      return;
    }

    void sendOwnerReminderNotice(item.id)
      .then(() => {
        setRecords((prev) =>
          prev.map((rec) =>
            rec.id === item.id ? { ...rec, status: 'completed' } : rec,
          ),
        );
        onToast(`Marked & dispatched notice for ${item.name}`);
      })
      .catch((err) =>
        onToast(err instanceof Error ? err.message : 'Failed to dispatch reminder'),
      );
  };

  const handleConfirmNotice = () => {
    if (!noticeModalItem) return;

    if (noticeModalItem.noticeButtonType === 'edit-schedule') {
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === noticeModalItem.id
            ? { ...rec, dateInfoText: `Scheduled for ${scheduleDateInput}.` }
            : rec,
        ),
      );
      onToast(`Updated reminder schedule for ${noticeModalItem.name}`);
      setNoticeModalItem(null);
      return;
    }

    void sendOwnerReminderNotice(noticeModalItem.id)
      .then(() => {
        onToast(`Authorized & sent reminder notice to ${noticeModalItem.name}`);
        setNoticeModalItem(null);
        return loadReminders();
      })
      .catch((err) =>
        onToast(err instanceof Error ? err.message : 'Failed to send notice'),
      );
  };

  return (
    <div className="flex w-full flex-col">
      {/* 2. Application Header */}
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA]"
            >
              <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </button>
            <h1 className="text-[19px] font-semibold leading-[24px] tracking-[-0.02em] text-[#101828] md:text-[20px]">
              Reminders
            </h1>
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
              aria-label="Staff or Owner profile"
              className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <User className="h-[19px] w-[19px]" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:space-y-5 md:px-6 md:pt-5 lg:px-8">
        {/* 3. Page Summary Statistics (3 equal-width cards) */}
        <section
          aria-label="Reminder Summary Statistics"
          className="grid grid-cols-3 gap-2.5 sm:gap-3"
        >
          <ReminderSummaryCard label="Due Soon" count={summaryStats.dueSoon} badgeText="48h" tone="amber" />
          <ReminderSummaryCard label="Overdue" count={summaryStats.overdue} badgeText="Action" tone="red" />
          <ReminderSummaryCard label="Scheduled" count={summaryStats.scheduled} badgeText="Queued" tone="grey" />
        </section>

        {/* 4. Reminder Category Selector + 5. Reminder Filters */}
        <div className="space-y-3 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:space-y-0">
          <div className="w-full lg:max-w-[340px]">
            <ReminderCategorySelector
              value={categoryTab}
              onChange={setCategoryTab}
              renewalsCount={records.filter((r) => r.category === 'renewals').length}
              feeDuesCount={records.filter((r) => r.category === 'fee-dues').length}
            />
          </div>

          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:px-0 md:pb-0">
            {(
              [
                { id: 'all' as const, label: 'All', count: records.length },
                { id: 'due-soon' as const, label: 'Due Soon', count: summaryStats.dueSoon },
                { id: 'overdue' as const, label: 'Overdue', count: summaryStats.overdue },
                { id: 'scheduled' as const, label: 'Scheduled', count: summaryStats.scheduled },
              ]
            ).map((tab) => (
              <ReminderFilterChip
                key={tab.id}
                label={`${tab.label} (${tab.count})`}
                selected={filterTab === tab.id}
                onClick={() => setFilterTab(tab.id)}
              />
            ))}
          </div>
        </div>

        {/* 6 & 7. Renewal & Fee Reminder Cards */}
        <section aria-label="Student Reminder Records">
          {filteredRecords.length > 0 ? (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
              {filteredRecords.map((item) => (
                <StudentReminderCard
                  key={item.id}
                  item={item}
                  onViewPrimary={setDetailModalItem}
                  onNoticeAction={(rec) => {
                    setScheduleDateInput('12 Oct 2026');
                    setNoticeModalItem(rec);
                  }}
                  onToggleTrailingIcon={handleToggleTrailing}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center">
              <p className="text-[14px] font-semibold text-[#101828]">
                No reminders match this filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryTab('renewals');
                  setFilterTab('all');
                }}
                className="mt-3 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>

        {/* 8. Audit & Safeguard Note */}
        <AuditSafeguardCard />
      </main>

      {/* View Student / View Invoice Modal */}
      {detailModalItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setDetailModalItem(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  {detailModalItem.name} • {detailModalItem.studentId}
                </h3>
                <p className="text-[12px] text-[#667085]">
                  Desk {detailModalItem.desk}
                  {detailModalItem.location ? ` • ${detailModalItem.location}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalItem(null)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">{detailModalItem.planOrInvoiceLabel}</span>
                <span className="font-semibold text-[#101828]">
                  {detailModalItem.planOrInvoiceValue}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Shift</span>
                <span className="font-semibold text-[#101828]">{detailModalItem.shift}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">{detailModalItem.amountLabel}</span>
                <span className="font-semibold text-[#101828]">{detailModalItem.amountValue}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDetailModalItem(null)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Prepare Notice / Manual Notice / Edit Schedule Modal */}
      {noticeModalItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setNoticeModalItem(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  {noticeModalItem.noticeButtonType === 'edit-schedule'
                    ? `Edit Schedule • ${noticeModalItem.name}`
                    : `Authorize Notice • ${noticeModalItem.name}`}
                </h3>
                <p className="text-[12px] text-[#667085]">
                  {noticeModalItem.studentId} • Desk {noticeModalItem.desk}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNoticeModalItem(null)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5 space-y-3 text-[12.5px]">
              {noticeModalItem.noticeButtonType === 'edit-schedule' ? (
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[#344054]">
                    Scheduled Dispatch Date
                  </label>
                  <input
                    type="text"
                    value={scheduleDateInput}
                    onChange={(e) => setScheduleDateInput(e.target.value)}
                    className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                  />
                </div>
              ) : (
                <div className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[#344054]">
                  <p className="font-semibold text-[#101828]">Draft Reminder Preview</p>
                  <p className="mt-1 leading-[18px]">
                    Hi {noticeModalItem.name}, your {noticeModalItem.planOrInvoiceValue} (
                    {noticeModalItem.amountValue}) — {noticeModalItem.dateInfoText} Please confirm
                    at the Abhyasika front desk.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 rounded-[10px] border border-[#C6EBD8] bg-[#EAF5EF] px-3 py-2 text-[11.5px] font-medium text-[#027A48]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Manual owner authorization required before dispatch.</span>
              </div>

              <button
                type="button"
                onClick={handleConfirmNotice}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D2939]"
              >
                {noticeModalItem.noticeButtonType === 'edit-schedule'
                  ? 'Save Schedule'
                  : 'Authorize & Send Notice'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
