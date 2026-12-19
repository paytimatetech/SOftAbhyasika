import { useCallback, useEffect, useMemo, useState } from 'react';
import { MapPin, Plus, Wrench, X } from 'lucide-react';
import {
  createMyFacilityTicket,
  fetchMyFacilityTickets,
  type LiveStudentFacilityTicket,
} from '../../services/studentApi';
import type {
  StudentFacilityFilterId,
  StudentFacilityIconKey,
  StudentFacilityTicket,
} from '../../types/dashboard';
import {
  FacilityFilterRow,
  MaintenanceScheduleCard,
  StudentFacilityTicketCard,
} from './FacilityTicketList';
import { StudentFacilitiesHeader } from './StudentFacilitiesHeader';
import { CurrentZoneCard, FacilityStatsRow } from './ZoneAndStatsSection';

interface StudentFacilitiesViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onReportIssueClick?: () => void;
  onViewTicketDetails?: (ticketId?: string) => void;
  onToast: (message: string) => void;
}

function mapIconToUiKey(icon: LiveStudentFacilityTicket['icon']): StudentFacilityIconKey {
  if (icon === 'ac') return 'ac';
  if (icon === 'wifi') return 'wifi';
  if (icon === 'cleaning') return 'cleaning';
  return 'power';
}

/**
 * Full-screen responsive Student Facilities & Maintenance Ticket Management screen (Live PostgreSQL).
 */
export function StudentFacilitiesView({
  onBack,
  onProfileClick,
  onReportIssueClick,
  onViewTicketDetails,
  onToast,
}: StudentFacilitiesViewProps) {
  const [tickets, setTickets] = useState<LiveStudentFacilityTicket[]>([]);
  const [counts, setCounts] = useState({
    all: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    open: 0,
  });
  const [currentZone, setCurrentZone] = useState('Main Branch');
  const [defaultSeat, setDefaultSeat] = useState('Common Area');
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<StudentFacilityFilterId>('all');
  const [selectedTicket, setSelectedTicket] =
    useState<StudentFacilityTicket | null>(null);
  const [zoneHelpOpen, setZoneHelpOpen] = useState(false);

  // Quick Report Modal fallback
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [issueCategory, setIssueCategory] =
    useState<StudentFacilityIconKey>('ac');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueLocation, setIssueLocation] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchMyFacilityTickets();
      setTickets(res.tickets);
      setCounts(res.counts);
      setCurrentZone(res.currentZone);
      setDefaultSeat(`${res.defaultHall} • ${res.defaultSeat}`);
      setIssueLocation((prev) => prev || `${res.defaultHall} • ${res.defaultSeat}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load facility tickets');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const filterChips = useMemo(
    () => [
      { id: 'all' as const, label: 'All', baseCount: counts.all, count: counts.all },
      {
        id: 'pending' as const,
        label: 'Pending',
        baseCount: counts.pending,
        count: counts.pending,
      },
      {
        id: 'in-progress' as const,
        label: 'In Progress',
        baseCount: counts.inProgress,
        count: counts.inProgress,
      },
      {
        id: 'resolved' as const,
        label: 'Resolved',
        baseCount: counts.resolved,
        count: counts.resolved,
      },
    ],
    [counts],
  );

  const visibleTickets: StudentFacilityTicket[] = useMemo(() => {
    const mapped: StudentFacilityTicket[] = tickets.map((t) => ({
      id: t.id,
      ticketCode: t.ticketCode,
      status: t.status,
      title: t.title,
      location: t.location,
      reportedAt: t.reportedAt,
      icon: mapIconToUiKey(t.icon),
      technicianNote: t.technicianNote,
    }));
    if (activeFilter === 'all') return mapped;
    if (activeFilter === 'pending') return mapped.filter((t) => t.status === 'Pending');
    if (activeFilter === 'in-progress') {
      return mapped.filter((t) => t.status === 'In Progress');
    }
    return mapped.filter((t) => t.status === 'Resolved');
  }, [tickets, activeFilter]);

  const handleSubmitIssue = async () => {
    if (!issueTitle.trim() || issueDescription.trim().length < 10) {
      onToast('Enter a title and at least 10 characters of description');
      return;
    }
    setSubmitting(true);
    try {
      const apiCat =
        issueCategory === 'power'
          ? 'ELECTRICAL'
          : (issueCategory.toUpperCase() as 'AC' | 'WIFI' | 'CLEANING');
      const res = await createMyFacilityTicket({
        category: apiCat,
        priority: 'MEDIUM',
        title: issueTitle.trim(),
        location: issueLocation.trim() || defaultSeat,
        description: issueDescription.trim(),
      });
      setIssueTitle('');
      setIssueDescription('');
      setReportModalOpen(false);
      onToast(`Reported ticket ${res.ticket.ticketCode}: ${res.ticket.title}`);
      await loadTickets();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to submit ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <StudentFacilitiesHeader
        onBack={onBack}
        onNotificationClick={() =>
          onToast(`${counts.open} open ticket(s) active in ${currentZone}`)
        }
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="space-y-4 lg:col-span-5">
            <CurrentZoneCard onHelpClick={() => setZoneHelpOpen(true)} />
            <FacilityStatsRow openCount={counts.open} resolvedCount={counts.resolved} />
            <MaintenanceScheduleCard />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <FacilityFilterRow
              filters={filterChips}
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
            />

            {loading ? (
              <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center text-[13px] text-[#667085]">
                Loading your maintenance tickets…
              </div>
            ) : visibleTickets.length === 0 ? (
              <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                <Wrench className="mx-auto h-7 w-7 text-[#98A2B3]" strokeWidth={1.75} />
                <p className="mt-2.5 text-[14px] font-semibold text-[#101828]">
                  No Facility Tickets Here
                </p>
                <p className="mt-1 text-[12px] text-[#667085]">
                  Report AC, electrical, Wi-Fi, or furniture issues anytime and track live
                  technician updates.
                </p>
              </div>
            ) : (
              <section aria-label="Facility Ticket List" className="space-y-2.5">
                {visibleTickets.map((ticket) => (
                  <StudentFacilityTicketCard
                    key={ticket.id}
                    ticket={ticket}
                    isSelected={selectedTicket?.id === ticket.id}
                    onSelect={setSelectedTicket}
                  />
                ))}
              </section>
            )}

            <section aria-label="Report Facility Issue" className="pt-1 text-center">
              <button
                type="button"
                onClick={() =>
                  onReportIssueClick ? onReportIssueClick() : setReportModalOpen(true)
                }
                className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#030B20] px-5 text-[13px] font-semibold text-white shadow-[0_3px_10px_rgba(3,11,32,0.18)] transition-colors hover:bg-[#101828]"
              >
                <Plus className="h-4 w-4" strokeWidth={2.2} />
                <span>Report an Issue</span>
              </button>
            </section>
          </div>
        </div>
      </main>

      {/* Ticket Preview Sheet */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  TICKET {selectedTicket.ticketCode} • {selectedTicket.status}
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  {selectedTicket.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[12px] text-[#475467]">
              <MapPin className="h-3.5 w-3.5 text-[#667085]" />
              <span>{selectedTicket.location}</span>
            </div>
            <p className="mt-2 rounded-[10px] bg-[#F7F8FA] p-3 text-[12px] text-[#344054]">
              {selectedTicket.technicianNote}
            </p>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="flex-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = selectedTicket.id;
                  setSelectedTicket(null);
                  onViewTicketDetails?.(id);
                }}
                className="flex-1 rounded-full bg-[#101828] py-2.5 text-[12px] font-semibold text-white"
              >
                Open Full Thread
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Report Modal */}
      {reportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Report Facility Issue
            </h3>
            <div className="mt-3 space-y-3">
              <select
                value={issueCategory}
                onChange={(e) => setIssueCategory(e.target.value as StudentFacilityIconKey)}
                className="h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px]"
              >
                <option value="ac">AC &amp; Cooling</option>
                <option value="power">Electrical / Power</option>
                <option value="wifi">Wi-Fi</option>
                <option value="cleaning">Cleaning</option>
              </select>
              <input
                type="text"
                placeholder="Short issue title (e.g., Plug socket loose)"
                value={issueTitle}
                onChange={(e) => setIssueTitle(e.target.value)}
                className="h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px]"
              />
              <input
                type="text"
                placeholder="Location"
                value={issueLocation}
                onChange={(e) => setIssueLocation(e.target.value)}
                className="h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px]"
              />
              <textarea
                rows={3}
                placeholder="Describe the issue (min 10 chars)"
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                className="w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12px]"
              />
            </div>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="flex-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmitIssue()}
                className="flex-1 rounded-full bg-[#030B20] py-2.5 text-[12px] font-semibold text-white hover:bg-[#101828] disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit Ticket'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Zone Help Modal */}
      {zoneHelpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setZoneHelpOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">{currentZone}</h3>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">
              Tickets reported from this zone are routed directly to your branch&apos;s
              on-duty maintenance team and front desk staff.
            </p>
            <button
              type="button"
              onClick={() => setZoneHelpOpen(false)}
              className="mt-4 w-full rounded-full bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
