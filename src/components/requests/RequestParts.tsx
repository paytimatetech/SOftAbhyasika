import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { BadgeVariant, RequestStatus } from '../../types/dashboard';
import { StatusBadge } from '../StatusBadge';

const REQUEST_STATUS_VARIANT: Record<RequestStatus, BadgeVariant> = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
};

/**
 * Reusable status badge for Pending, Approved, and Rejected student requests.
 */
export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  return <StatusBadge label={status} variant={REQUEST_STATUS_VARIANT[status]} dot />;
}

interface SeatComparisonPanelProps {
  title?: string;
  currentSeat: string;
  currentZone: string;
  targetSeat: string;
  targetZone: string;
}

/**
 * Light-grey side-by-side seat comparison block with directional arrow.
 */
export function SeatComparisonPanel({
  title = 'Seat Change Request',
  currentSeat,
  currentZone,
  targetSeat,
  targetZone,
}: SeatComparisonPanelProps) {
  return (
    <div className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
      <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#475467]">
        {title}
      </p>

      <div className="flex items-stretch gap-2">
        <div className="min-w-0 flex-1 rounded-[10px] border border-[#EAECF0] bg-white p-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
            CURRENT SEAT
          </p>
          <p className="mt-1 truncate text-[13.5px] font-semibold text-[#101828]">
            {currentSeat}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#667085]">{currentZone}</p>
        </div>

        <div className="flex shrink-0 items-center justify-center">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D0D5DD] bg-white text-[#101828]">
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        </div>

        <div className="min-w-0 flex-1 rounded-[10px] border border-[#B2DDFF] bg-[#EFF8FF] p-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#175CD3]">
            TARGET SEAT
          </p>
          <p className="mt-1 truncate text-[13.5px] font-semibold text-[#101828]">{targetSeat}</p>
          <p className="mt-0.5 truncate text-[11px] text-[#175CD3]">{targetZone}</p>
        </div>
      </div>
    </div>
  );
}

interface AvailabilityStatusPanelProps {
  headline: string;
  subline: string;
}

/**
 * Light-green availability confirmation panel inside seat/shift change requests.
 */
export function AvailabilityStatusPanel({ headline, subline }: AvailabilityStatusPanelProps) {
  return (
    <div className="flex items-start gap-2.5 rounded-[12px] border border-[#A6F4C5] bg-[#ECFDF3] p-3">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" strokeWidth={2} />
      <div className="min-w-0">
        <p className="text-[12.5px] font-semibold leading-[17px] text-[#027A48]">{headline}</p>
        <p className="mt-0.5 text-[11.5px] leading-[15px] text-[#05603A]">{subline}</p>
      </div>
    </div>
  );
}
