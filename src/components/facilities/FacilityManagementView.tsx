import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardList, Plus, Search, X } from 'lucide-react';
import { FACILITY_FILTER_TABS } from '../../data/mockFacilities';
import {
  createFacilityTicketApi,
  fetchStaffFacilities,
  updateFacilityTicketApi,
} from '../../services/staffApi';
import type { MaintenanceTicketItem, TicketFilterTabId } from '../../types/dashboard';
import { AmsStaffHeader } from '../shared/AmsStaffHeader';
import { MaintenanceTicketCard } from './MaintenanceTicketCard';

interface FacilityManagementViewProps {
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onOpenRequests: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Facility Management screen (Frame 2) matching AMS Library design system.
 */
export function FacilityManagementView({
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
  onOpenRequests,
  onToast,
}: FacilityManagementViewProps) {
  const [tickets, setTickets] = useState<MaintenanceTicketItem[]>([]);
  const [filterTab, setFilterTab] = useState<TicketFilterTabId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [newIssueTitle, setNewIssueTitle] = useState('');
  const [newIssueLocation, setNewIssueLocation] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<MaintenanceTicketItem | null>(null);

  const loadFacilities = useCallback(async () => {
    try {
      const data = await fetchStaffFacilities();
      setTickets(data.tickets);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load facility tickets');
    }
  }, [onToast]);

  useEffect(() => {
    void loadFacilities();
  }, [loadFacilities]);

  const stats = useMemo(() => {
    const open = tickets.filter((t) => t.status === 'Pending').length;
    const inProgress = tickets.filter((t) => t.status === 'In Progress').length;
    const resolved = tickets.filter((t) => t.status === 'Resolved').length;
    const highPriority = tickets.filter((t) => t.priority === 'High' || t.priority === 'Medium').length;
    return { open, inProgress, resolved, highPriority };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((ticket) => {
      if (filterTab === 'open' && ticket.status !== 'Pending') return false;
      if (filterTab === 'in-progress' && ticket.status !== 'In Progress') return false;
      if (filterTab === 'resolved' && ticket.status !== 'Resolved') return false;

      if (!q) return true;
      return (
        ticket.ticketId.toLowerCase().includes(q) ||
        ticket.issueTitle.toLowerCase().includes(q) ||
        ticket.location.toLowerCase().includes(q) ||
        ticket.category.toLowerCase().includes(q)
      );
    });
  }, [tickets, filterTab, searchQuery]);

  const handleAssignStaff = async (ticket: MaintenanceTicketItem) => {
    try {
      await updateFacilityTicketApi(ticket.id, {
        status: 'In Progress',
        technicianNote: 'Assigned to Technician Suresh K. • ETA 30 mins.',
      });
      await loadFacilities();
      onToast(`Assigned technician to ${ticket.ticketId}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to assign technician');
    }
  };

  const handleResolveTicket = async (ticket: MaintenanceTicketItem) => {
    try {
      await updateFacilityTicketApi(ticket.id, {
        status: 'Resolved',
        technicianNote: 'Verified fixed & closed from Staff Desk.',
      });
      setSelectedTicket(null);
      await loadFacilities();
      onToast(`Marked ${ticket.ticketId} as Resolved`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to resolve ticket');
    }
  };

  const handleCreateTicket = async () => {
    if (!newIssueTitle.trim() || !newIssueLocation.trim()) {
      onToast('Enter issue description and location');
      return;
    }

    try {
      const created = await createFacilityTicketApi({
        issueTitle: newIssueTitle.trim(),
        location: newIssueLocation.trim(),
        category: 'OTHER',
        priority: 'HIGH',
      });
      await loadFacilities();
      setNewIssueTitle('');
      setNewIssueLocation('');
      setReportModalOpen(false);
      onToast(`Ticket ${created.ticketId} created`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to create ticket');
    }
  };

  return (
    <div className="flex w-full flex-col">
      {/* Page Header */}
      <AmsStaffHeader
        subtitle="Facilities"
        unreadNotifications={unreadNotifications}
        notificationsOpen={notificationsOpen}
        onNotificationClick={onNotificationClick}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:space-y-5 md:px-6 md:pt-5 lg:px-8">
        {/* Main Heading + Report Issue CTA */}
        <section
          aria-label="Facility Management Heading"
          className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
        >
          <div>
            <h2 className="text-[20px] font-semibold leading-[26px] tracking-[-0.02em] text-[#101828] md:text-[24px]">
              Facility Management
            </h2>
            <p className="mt-0.5 text-[12.5px] leading-[18px] text-[#667085] md:text-[13.5px]">
              Track maintenance issues, assign technicians, and monitor facility operations.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenRequests}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-white px-3 py-2 text-[12px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:bg-[#F7F8FA]"
            >
              <ClipboardList className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.85} />
              <span>Requests</span>
            </button>

            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[12.5px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)] hover:bg-[#1D2939] active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              <span>Report Issue</span>
            </button>
          </div>
        </section>

        {/* 4 Maintenance Statistics Summary Cards */}
        <section
          aria-label="Maintenance Statistics"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
        >
          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#667085]">Open Tickets</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#F79009]" />
            </div>
            <p className="mt-2 tabular-nums text-[24px] font-bold leading-[28px] text-[#101828]">
              {stats.open}
            </p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#667085]">In Progress</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#2684E8]" />
            </div>
            <p className="mt-2 tabular-nums text-[24px] font-bold leading-[28px] text-[#101828]">
              {stats.inProgress}
            </p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#667085]">Resolved</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
            </div>
            <p className="mt-2 tabular-nums text-[24px] font-bold leading-[28px] text-[#101828]">
              {stats.resolved}
            </p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#667085]">High Priority</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#F04438]" />
            </div>
            <p className="mt-2 tabular-nums text-[24px] font-bold leading-[28px] text-[#101828]">
              {stats.highPriority}
            </p>
          </article>
        </section>

        {/* Maintenance Filters + Search */}
        <section
          aria-label="Maintenance Filters"
          className="space-y-3 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:space-y-0"
        >
          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {FACILITY_FILTER_TABS.map((tab) => {
              const selected = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                    selected
                      ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.14)]'
                      : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative flex w-full items-center lg:max-w-[380px]">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667085]"
              strokeWidth={1.85}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket ID, issue or location..."
              aria-label="Search maintenance tickets"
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
        </section>

        {/* Maintenance Ticket Cards */}
        <section aria-label="Maintenance Tickets" className="pb-4">
          {filteredTickets.length > 0 ? (
            <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-2 xl:grid-cols-3">
              {filteredTickets.map((ticket) => (
                <MaintenanceTicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onAssignStaff={handleAssignStaff}
                  onDetails={(t) => setSelectedTicket(t)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center">
              <p className="text-[14px] font-semibold text-[#101828]">
                No maintenance tickets match your search
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilterTab('all');
                  setSearchQuery('');
                }}
                className="mt-3 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white"
              >
                Show All Tickets
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Report Issue Sheet */}
      {reportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">Report Facility Issue</h3>
                <p className="text-[12px] text-[#667085]">Create a new maintenance ticket</p>
              </div>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#344054]">
                  Issue Title
                </label>
                <input
                  type="text"
                  value={newIssueTitle}
                  onChange={(e) => setNewIssueTitle(e.target.value)}
                  placeholder="e.g., AC vent noise in Quiet Zone"
                  className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[13px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#344054]">
                  Location
                </label>
                <input
                  type="text"
                  value={newIssueLocation}
                  onChange={(e) => setNewIssueLocation(e.target.value)}
                  placeholder="e.g., Room 2 • Desk A-18"
                  className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[13px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleCreateTicket}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Submit Maintenance Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Details / Audit Log Sheet */}
      {selectedTicket && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  {selectedTicket.ticketId} • {selectedTicket.category}
                </h3>
                <p className="text-[12px] text-[#667085]">{selectedTicket.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12.5px] text-[#344054]">
              <p className="font-semibold text-[#101828]">{selectedTicket.issueTitle}</p>
              <p>
                <span className="font-semibold">Status:</span> {selectedTicket.status} (
                {selectedTicket.priority} Priority)
              </p>
              <p>
                <span className="font-semibold">Reported:</span> {selectedTicket.reportedAt}
              </p>
              {selectedTicket.resolutionConfirmation && (
                <p className="text-[#027A48]">
                  {selectedTicket.resolutionConfirmation.summary} —{' '}
                  {selectedTicket.resolutionConfirmation.completedLine}
                </p>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              {selectedTicket.status !== 'Resolved' && (
                <button
                  type="button"
                  onClick={() => handleResolveTicket(selectedTicket)}
                  className="flex-1 rounded-[10px] border border-[#A6F4C5] bg-[#EAF8F0] py-2.5 text-[13px] font-semibold text-[#027A48] hover:bg-[#D1FADF]"
                >
                  Mark Resolved
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
