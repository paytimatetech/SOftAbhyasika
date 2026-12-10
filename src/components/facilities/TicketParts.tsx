import { CheckCircle2, FileCheck2, Wrench } from 'lucide-react';
import type { BadgeVariant, TicketPriority, TicketStatus } from '../../types/dashboard';
import { StatusBadge } from '../StatusBadge';

const PRIORITY_VARIANT: Record<TicketPriority, BadgeVariant> = {
  High: 'danger',
  Medium: 'warning',
  Normal: 'blue',
  Low: 'neutral',
};

const TICKET_STATUS_VARIANT: Record<TicketStatus, BadgeVariant> = {
  Pending: 'warning',
  'In Progress': 'blue',
  Resolved: 'success',
};

/**
 * Reusable ticket priority pill badge.
 */
export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return <StatusBadge label={priority} variant={PRIORITY_VARIANT[priority]} />;
}

/**
 * Reusable ticket status pill badge.
 */
export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <StatusBadge label={status} variant={TICKET_STATUS_VARIANT[status]} dot />;
}

/**
 * Light-grey technician note box inside maintenance tickets.
 */
export function TechnicianNotePanel({ note }: { note: string }) {
  return (
    <div className="flex items-start gap-2 rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-[12px]">
      <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2684E8]" strokeWidth={1.85} />
      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
          Technician Note
        </p>
        <p className="mt-0.5 font-medium text-[#101828]">{note}</p>
      </div>
    </div>
  );
}

interface ResolutionConfirmationProps {
  summary: string;
  completedLine: string;
  auditLogged: boolean;
}

/**
 * Green resolution confirmation panel with verified audit badge.
 */
export function ResolutionConfirmation({
  summary,
  completedLine,
  auditLogged,
}: ResolutionConfirmationProps) {
  return (
    <div className="rounded-[12px] border border-[#A6F4C5] bg-[#ECFDF3] p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" strokeWidth={2} />
          <div className="min-w-0">
            <p className="text-[12.5px] font-semibold text-[#027A48]">{summary}</p>
            <p className="mt-0.5 text-[11px] font-medium text-[#05603A]">{completedLine}</p>
          </div>
        </div>

        {auditLogged && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#A6F4C5] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#027A48]">
            <FileCheck2 className="h-3 w-3" strokeWidth={2} />
            Audit logged
          </span>
        )}
      </div>
    </div>
  );
}
