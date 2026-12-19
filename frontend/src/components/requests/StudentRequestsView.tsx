import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Wrench, X } from 'lucide-react';
import { REQUEST_CATEGORY_FILTERS } from '../../data/mockRequests';
import {
  decideStudentRequestApi,
  fetchStaffRequests,
} from '../../services/staffApi';
import type {
  RequestCategoryTabId,
  RequestStatusTabId,
  StudentRequestItem,
} from '../../types/dashboard';
import { AmsStaffHeader } from '../shared/AmsStaffHeader';
import { RequestCard } from './RequestCard';
import { ShiftStatusBar } from './ShiftStatusBar';

interface StudentRequestsViewProps {
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onOpenFacilities: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Student Requests screen (Frame 1) matching AMS Library design system.
 */
export function StudentRequestsView({
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
  onOpenFacilities,
  onToast,
}: StudentRequestsViewProps) {
  const [requests, setRequests] = useState<StudentRequestItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusTab, setStatusTab] = useState<RequestStatusTabId>('pending');
  const [categoryTab, setCategoryTab] = useState<RequestCategoryTabId>('all');
  const [selectedRequest, setSelectedRequest] = useState<StudentRequestItem | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      const data = await fetchStaffRequests();
      setRequests(data.items);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load student requests');
    }
  }, [onToast]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const counts = useMemo(() => {
    const pending = requests.filter((r) => r.status === 'Pending').length;
    const approved = requests.filter((r) => r.status === 'Approved').length;
    const rejected = requests.filter((r) => r.status === 'Rejected').length;
    return {
      pending,
      approved,
      rejected,
      total: requests.length,
    };
  }, [requests]);

  const statusTabs = useMemo(
    () => [
      { id: 'all' as const, label: 'All', count: counts.total },
      { id: 'pending' as const, label: 'Pending', count: counts.pending },
      { id: 'approved' as const, label: 'Approved', count: counts.approved },
      { id: 'rejected' as const, label: 'Rejected', count: counts.rejected },
    ],
    [counts],
  );

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((item) => {
      if (statusTab === 'pending' && item.status !== 'Pending') return false;
      if (statusTab === 'approved' && item.status !== 'Approved') return false;
      if (statusTab === 'rejected' && item.status !== 'Rejected') return false;

      if (categoryTab !== 'all' && item.category !== categoryTab) return false;

      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.studentId.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [requests, statusTab, categoryTab, searchQuery]);

  const handleDecision = async (req: StudentRequestItem, nextStatus: 'Approved' | 'Rejected') => {
    try {
      await decideStudentRequestApi(req.id, nextStatus);
      await loadRequests();
      onToast(
        nextStatus === 'Approved'
          ? `Approved ${req.categoryLabel} for ${req.studentName}`
          : `Rejected request for ${req.studentName}`,
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to update request');
    }
  };

  return (
    <div className="flex w-full flex-col">
      {/* Application Header */}
      <AmsStaffHeader
        subtitle="Desk Requests"
        branchBadge="MAIN BR"
        unreadNotifications={unreadNotifications}
        notificationsOpen={notificationsOpen}
        onNotificationClick={onNotificationClick}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:space-y-5 md:px-6 md:pt-5 lg:px-8">
        {/* Shift Status Bar */}
        <ShiftStatusBar />

        {/* Page Heading + Quick Switch to Facility Management */}
        <section aria-label="Student Requests Heading" className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-semibold leading-[26px] tracking-[-0.02em] text-[#101828] md:text-[24px]">
              Student Requests
            </h2>
            <p className="mt-0.5 text-[12.5px] leading-[18px] text-[#667085] md:text-[13.5px]">
              Review seat modifications, pause durations, and checkout clearances.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenFacilities}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-white px-3 py-2 text-[12px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:bg-[#F7F8FA]"
          >
            <Wrench className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.85} />
            <span>Facility Tickets</span>
          </button>
        </section>

        {/* 4 Compact Statistic Cards in one horizontal row */}
        <section
          aria-label="Request Statistics"
          className="grid grid-cols-4 gap-2 sm:gap-3"
        >
          <article className="rounded-[12px] border border-[#EAECF0] bg-white p-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-3.5">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[9.5px] font-semibold uppercase tracking-[0.04em] text-[#667085] sm:text-[11px]">
                PENDING
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#F79009]" />
            </div>
            <p className="mt-1.5 tabular-nums text-[20px] font-bold leading-[24px] text-[#101828] sm:text-[24px]">
              {counts.pending}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-medium text-[#667085] sm:text-[11px]">
              requests
            </p>
          </article>

          <article className="rounded-[12px] border border-[#EAECF0] bg-white p-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-3.5">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[9.5px] font-semibold uppercase tracking-[0.04em] text-[#667085] sm:text-[11px]">
                APPROVED
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A]" />
            </div>
            <p className="mt-1.5 tabular-nums text-[20px] font-bold leading-[24px] text-[#101828] sm:text-[24px]">
              {counts.approved}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-medium text-[#667085] sm:text-[11px]">
              today
            </p>
          </article>

          <article className="rounded-[12px] border border-[#EAECF0] bg-white p-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-3.5">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[9.5px] font-semibold uppercase tracking-[0.04em] text-[#667085] sm:text-[11px]">
                DECLINED
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#F04438]" />
            </div>
            <p className="mt-1.5 tabular-nums text-[20px] font-bold leading-[24px] text-[#101828] sm:text-[24px]">
              {counts.rejected}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-medium text-[#667085] sm:text-[11px]">
              today
            </p>
          </article>

          <article className="rounded-[12px] border border-[#EAECF0] bg-white p-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-3.5">
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[9.5px] font-semibold uppercase tracking-[0.04em] text-[#667085] sm:text-[11px]">
                MONTH
              </span>
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#2684E8]" />
            </div>
            <p className="mt-1.5 tabular-nums text-[20px] font-bold leading-[24px] text-[#101828] sm:text-[24px]">
              {counts.total}
            </p>
            <p className="mt-0.5 truncate text-[10px] font-medium text-[#667085] sm:text-[11px]">
              total
            </p>
          </article>
        </section>

        {/* Search Bar + Filter Button */}
        <section aria-label="Search Requests" className="flex items-center gap-2">
          <div className="relative flex flex-1 items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667085]"
              strokeWidth={1.85}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student name, ID (e.g. STU-102)..."
              aria-label="Search student requests"
              className="w-full rounded-[12px] border border-[#EAECF0] bg-white py-2.5 pl-10 pr-9 text-[13px] text-[#101828] placeholder:text-[#98A2B3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.85} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setStatusTab('all');
              setCategoryTab('all');
              onToast('Showing all request statuses & categories');
            }}
            aria-label="Filter requests"
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:bg-[#F7F8FA]"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.85} />
          </button>
        </section>

        {/* Request Status Tabs + Category Filters */}
        <div className="space-y-2.5">
          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {statusTabs.map((tab) => {
              const selected = statusTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusTab(tab.id)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                    selected
                      ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.14)]'
                      : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {REQUEST_CATEGORY_FILTERS.map((cat) => {
              const selected = categoryTab === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryTab(cat.id)}
                  className={`shrink-0 rounded-[8px] border px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.04em] transition-colors ${
                    selected
                      ? 'border-[#2684E8] bg-[#EFF8FF] text-[#175CD3]'
                      : 'border-[#EAECF0] bg-white text-[#667085] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Request Cards (Natural variable heights, 2-col masonry-like independent columns on desktop) */}
        <section aria-label="Student Request List" className="pb-4">
          {filteredRequests.length > 0 ? (
            <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-2 lg:gap-4">
              {filteredRequests.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  onApprove={(req) => handleDecision(req, 'Approved')}
                  onReject={(req) => handleDecision(req, 'Rejected')}
                  onReview={(req) => setSelectedRequest(req)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center">
              <p className="text-[14px] font-semibold text-[#101828]">
                No requests in this filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusTab('all');
                  setCategoryTab('all');
                  setSearchQuery('');
                }}
                className="mt-3 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white"
              >
                Show All Requests
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Inline Review Modal */}
      {selectedRequest && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  {selectedRequest.studentName} • {selectedRequest.studentId}
                </h3>
                <p className="text-[12px] text-[#667085]">{selectedRequest.categoryLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12.5px] text-[#344054]">
              <p>
                <span className="font-semibold text-[#101828]">Status:</span>{' '}
                {selectedRequest.status}
              </p>
              <p>
                <span className="font-semibold text-[#101828]">Shift:</span>{' '}
                {selectedRequest.shiftDetail}
              </p>
              {selectedRequest.description && <p>{selectedRequest.description}</p>}
            </div>

            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
