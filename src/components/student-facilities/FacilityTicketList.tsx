import {
  Building2,
  ChevronRight,
  Clock,
  MapPin,
  Plug,
  Snowflake,
  Wifi,
} from 'lucide-react';
import type {
  StudentFacilityFilterId,
  StudentFacilityIconKey,
  StudentFacilityStatus,
  StudentFacilityTicket,
} from '../../types/dashboard';

const TICKET_ICONS: Record<StudentFacilityIconKey, typeof Snowflake> = {
  ac: Snowflake,
  power: Plug,
  wifi: Wifi,
  cleaning: Building2,
};

const STATUS_BADGE_STYLES: Record<StudentFacilityStatus, string> = {
  Pending: 'bg-[#FFF4E5] text-[#F79009]',
  'In Progress': 'bg-[#DCE6FF] text-[#101828]',
  Resolved: 'bg-[#EAF8F0] text-[#12B76A]',
  Closed: 'bg-[#F2F4F7] text-[#667085]',
};

interface FacilityFilterRowProps {
  filters: { id: StudentFacilityFilterId; label: string; count: number }[];
  activeFilter: StudentFacilityFilterId;
  onSelectFilter: (id: StudentFacilityFilterId) => void;
}

export function FacilityFilterRow({
  filters,
  activeFilter,
  onSelectFilter,
}: FacilityFilterRowProps) {
  return (
    <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {filters.map((tab) => {
        const isSelected = tab.id === activeFilter;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectFilter(tab.id)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition-colors ${
              isSelected
                ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.14)]'
                : 'border-[#EAECF0] bg-white text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        );
      })}
    </div>
  );
}

interface StudentFacilityTicketCardProps {
  ticket: StudentFacilityTicket;
  isSelected?: boolean;
  onSelect: (ticket: StudentFacilityTicket) => void;
}

/**
 * Compact Facility Ticket card with category icon, #ID, status pill, location, reported time, and chevron.
 */
export function StudentFacilityTicketCard({
  ticket,
  isSelected = false,
  onSelect,
}: StudentFacilityTicketCardProps) {
  const Icon = TICKET_ICONS[ticket.icon];

  return (
    <button
      type="button"
      onClick={() => onSelect(ticket)}
      className={`flex w-full items-start gap-3 rounded-[15px] border bg-white p-3.5 text-left shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all ${
        isSelected
          ? 'border-[#101828] ring-1 ring-[#101828]'
          : 'border-[#EAECF0] hover:border-[#2684E8]'
      }`}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F2F4F7] text-[#101828]">
        <Icon className="h-4 w-4" strokeWidth={1.9} />
      </span>

      <div className="min-w-0 flex-1">
        {/* Ticket ID + Status Badge + Right Chevron */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[#667085]">
              {ticket.ticketCode}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${STATUS_BADGE_STYLES[ticket.status]}`}
            >
              {ticket.status}
            </span>
          </div>

          <ChevronRight className="h-4 w-4 shrink-0 text-[#98A2B3]" strokeWidth={2} />
        </div>

        {/* Issue Title */}
        <h3 className="mt-1 truncate text-[13px] font-semibold text-[#101828]">
          {ticket.title}
        </h3>

        {/* Location & Reported Time */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#667085]">
          <span className="inline-flex items-center gap-1 font-medium">
            <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.9} />
            <span>{ticket.location}</span>
          </span>

          <span>{ticket.reportedAt}</span>
        </div>
      </div>
    </button>
  );
}

/**
 * Light-grey Maintenance Schedule card below the ticket list.
 */
export function MaintenanceScheduleCard() {
  return (
    <section
      aria-label="Maintenance Schedule"
      className="rounded-[15px] border border-[#EAECF0] bg-[#F2F4F7] p-4"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <Clock className="h-4 w-4" strokeWidth={1.9} />
        </span>
        <h3 className="text-[12.5px] font-semibold text-[#101828]">
          Maintenance Schedule
        </h3>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-[#667085]">
        Desk maintenance rounds occur twice daily (11:00 AM &amp; 5:00 PM). Emergency
        issues can be escalated directly at the front reception.
      </p>
    </section>
  );
}
