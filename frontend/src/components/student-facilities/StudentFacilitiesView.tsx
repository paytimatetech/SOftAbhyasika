import { useMemo, useState } from 'react';
import { MapPin, Plus, X } from 'lucide-react';
import {
  INITIAL_STUDENT_FACILITY_TICKETS,
  STUDENT_FACILITY_FILTERS,
} from '../../data/mockStudentFacilities';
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
  onViewTicketDetails?: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Student Facilities & Maintenance Ticket Management screen.
 */
export function StudentFacilitiesView({
  onBack,
  onProfileClick,
  onReportIssueClick,
  onViewTicketDetails,
  onToast,
}: StudentFacilitiesViewProps) {
  const [tickets, setTickets] = useState<StudentFacilityTicket[]>(
    INITIAL_STUDENT_FACILITY_TICKETS,
  );
  const [activeFilter, setActiveFilter] = useState<StudentFacilityFilterId>('all');
  const [selectedTicket, setSelectedTicket] =
    useState<StudentFacilityTicket | null>(null);
  const [zoneHelpOpen, setZoneHelpOpen] = useState(false);

  // Report an Issue Modal state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [issueCategory, setIssueCategory] =
    useState<StudentFacilityIconKey>('ac');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueLocation, setIssueLocation] = useState('Room A • Seat A-24');
  const [issueDescription, setIssueDescription] = useState('');

  const addedCount = tickets.length - INITIAL_STUDENT_FACILITY_TICKETS.length;
  const openCount = 2 + addedCount;
  const resolvedCount = 8;

  const filterChips = useMemo(
    () =>
      STUDENT_FACILITY_FILTERS.map((f) => {
        if (f.id === 'all') return { ...f, count: f.baseCount + addedCount };
        if (f.id === 'pending') return { ...f, count: f.baseCount + addedCount };
        return { ...f, count: f.baseCount };
      }),
    [addedCount],
  );

  const visibleTickets = useMemo(() => {
    if (activeFilter === 'all') return tickets;
    if (activeFilter === 'pending') {
      return tickets.filter((t) => t.status === 'Pending');
    }
    if (activeFilter === 'in-progress') {
      return tickets.filter((t) => t.status === 'In Progress');
    }
    return tickets.filter((t) => t.status === 'Resolved');
  }, [tickets, activeFilter]);

  const handleSubmitIssue = () => {
    if (!issueTitle.trim()) {
      onToast('Enter a short title for the maintenance issue');
      return;
    }

    const newTicket: StudentFacilityTicket = {
      id: `sft-${Date.now()}`,
      ticketCode: `#${1046 + addedCount}`,
      status: 'Pending',
      title: issueTitle.trim(),
      location: issueLocation.trim() || 'Room A • Seat A-24',
      reportedAt: 'Just now',
      icon: issueCategory,
      technicianNote:
        issueDescription.trim() ||
        'Ticket logged for next scheduled maintenance round.',
    };

    setTickets((prev) => [newTicket, ...prev]);
    setIssueTitle('');
    setIssueDescription('');
    setReportModalOpen(false);
    onToast(`Reported ticket ${newTicket.ticketCode}: ${newTicket.title}`);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <StudentFacilitiesHeader
        onBack={onBack}
        onNotificationClick={() =>
          onToast('1 active update on ticket #1042 (AC not working)')
        }
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Upper / Left Column: Zone + Stats + Filters + Schedule */}
          <div className="space-y-4 lg:col-span-5">
            <CurrentZoneCard onHelpClick={() => setZoneHelpOpen(true)} />

            <FacilityStatsRow
              openCount={openCount}
              resolvedCount={resolvedCount}
            />

            <MaintenanceScheduleCard />
          </div>

          {/* Lower / Right Column: Filter Pills + Tickets + Report Button */}
          <div className="space-y-4 lg:col-span-7">
            <FacilityFilterRow
              filters={filterChips}
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
            />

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

            {/* Report an Issue CTA */}
            <section aria-label="Report Facility Issue" className="pt-1 text-center">
              <button
                type="button"
                onClick={() =>
                  onReportIssueClick
                    ? onReportIssueClick()
                    : setReportModalOpen(true)
                }
                className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#030B20] px-5 text-[13px] font-semibold text-white shadow-[0_3px_10px_rgba(3,11,32,0.18)] transition-colors hover:bg-[#101828]"
              >
                <Plus className="h-4 w-4" strokeWidth={2.2} />
                <span>Report an Issue</span>
              </button>

              <p className="mt-2.5 text-[10.5px] text-[#667085]">
                Our facility team can respond to tickets within 2 hours.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Ticket Detail Modal */}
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
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#667085]">
                  <MapPin className="h-3 w-3" />
                  <span>
                    {selectedTicket.location} • {selectedTicket.reportedAt}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px] text-[#344054]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#667085]">
                Facility Team Update
              </p>
              <p className="mt-1 leading-relaxed">{selectedTicket.technicianNote}</p>
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              {onViewTicketDetails && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTicket(null);
                    onViewTicketDetails();
                  }}
                  className="flex-1 rounded-full border border-[#D0D5DD] bg-white py-2.5 text-[12.5px] font-semibold text-[#101828] transition hover:bg-[#F9FAFB]"
                >
                  Full Ticket
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="flex-1 rounded-full bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-[#1D2939]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report an Issue Modal */}
      {reportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  NEW FACILITY TICKET
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Report a Maintenance Issue
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Category
                  </label>
                  <select
                    value={issueCategory}
                    onChange={(e) =>
                      setIssueCategory(e.target.value as StudentFacilityIconKey)
                    }
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    <option value="ac">AC / Cooling</option>
                    <option value="power">Power / Socket</option>
                    <option value="wifi">Wi-Fi / Network</option>
                    <option value="cleaning">Cleaning / Desk</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Room / Seat
                  </label>
                  <input
                    type="text"
                    value={issueLocation}
                    onChange={(e) => setIssueLocation(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Issue Title *
                </label>
                <input
                  type="text"
                  value={issueTitle}
                  onChange={(e) => setIssueTitle(e.target.value)}
                  placeholder="e.g. Study lamp flickering at Desk A-24"
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Details
                </label>
                <textarea
                  rows={2}
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  placeholder="Optional description for technician..."
                  className="mt-1 w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-[12px] text-[#101828]"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="flex-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitIssue}
                className="flex-1 rounded-full bg-[#030B20] py-2.5 text-[12px] font-semibold text-white hover:bg-[#101828]"
              >
                Submit Ticket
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
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Central Library Wing • 2nd Flr
            </h3>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">
              Tickets reported from this wing are routed directly to Shift Coordinator
              Rahul Sharma &amp; Wing Technician Vishal Rane.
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
