import { ArrowRightLeft, Calendar, MapPin, Paperclip } from 'lucide-react';
import type { MaintenanceTicketItem } from '../../types/dashboard';
import {
  PriorityBadge,
  ResolutionConfirmation,
  TechnicianNotePanel,
  TicketStatusBadge,
} from './TicketParts';

interface MaintenanceTicketCardProps {
  ticket: MaintenanceTicketItem;
  onAssignStaff: (ticket: MaintenanceTicketItem) => void;
  onDetails: (ticket: MaintenanceTicketItem) => void;
}

/**
 * Reusable Facility Management maintenance ticket card.
 */
export function MaintenanceTicketCard({
  ticket,
  onAssignStaff,
  onDetails,
}: MaintenanceTicketCardProps) {
  const isPending = ticket.status === 'Pending';
  const isResolved = ticket.status === 'Resolved';

  return (
    <article className="flex h-full flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
      <div className="space-y-3">
        {/* Ticket Header: ID + Category + Priority + Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-[6px] bg-[#101828] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white">
              {ticket.ticketId}
            </span>
            <span className="rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-0.5 text-[11px] font-medium text-[#344054]">
              {ticket.category}
            </span>
            <PriorityBadge priority={ticket.priority} />
          </div>

          <TicketStatusBadge status={ticket.status} />
        </div>

        {/* Issue Title */}
        <h3 className="text-[14px] font-semibold leading-[20px] text-[#101828]">
          {ticket.issueTitle}
        </h3>

        {/* Location & Reassignment Light-Grey Info Panel */}
        <div className="space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12px]">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2684E8]" strokeWidth={1.85} />
            <span className="font-medium text-[#101828]">{ticket.location}</span>
          </div>

          {ticket.studentReassignment && (
            <div className="flex items-start gap-2 border-t border-[#EAECF0] pt-2 text-[#475467]">
              <ArrowRightLeft
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F79009]"
                strokeWidth={1.85}
              />
              <div>
                <span className="font-semibold text-[#101828]">Student Reassignment: </span>
                <span>{ticket.studentReassignment}</span>
              </div>
            </div>
          )}
        </div>

        {/* Technician Note */}
        {ticket.technicianNote && <TechnicianNotePanel note={ticket.technicianNote} />}

        {/* Green Resolution Confirmation */}
        {ticket.resolutionConfirmation && (
          <ResolutionConfirmation
            summary={ticket.resolutionConfirmation.summary}
            completedLine={ticket.resolutionConfirmation.completedLine}
            auditLogged={ticket.resolutionConfirmation.auditLogged}
          />
        )}

        {/* Reported Timestamp & Attachments */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#667085]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#98A2B3]" strokeWidth={1.85} />
            Reported: {ticket.reportedAt}
          </span>

          {ticket.attachmentsCount && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-2 py-0.5 font-medium text-[#344054]">
              <Paperclip className="h-3 w-3 text-[#667085]" strokeWidth={1.85} />
              {ticket.attachmentsCount} photo
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-3.5 flex items-center gap-2 border-t border-[#EAECF0] pt-3">
        {isPending ? (
          <>
            <button
              type="button"
              onClick={() => onAssignStaff(ticket)}
              className="flex-1 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1D2939] active:scale-[0.99]"
            >
              Assign Staff
            </button>
            <button
              type="button"
              onClick={() => onDetails(ticket)}
              className="rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3.5 py-2 text-[12.5px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
            >
              Details
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onDetails(ticket)}
            className="w-full rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3.5 py-2 text-[12.5px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
          >
            {isResolved ? 'View Audit Log' : 'Details'}
          </button>
        )}
      </div>
    </article>
  );
}
