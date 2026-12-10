import { Calendar, Clock } from 'lucide-react';
import type { StudentRequestItem } from '../../types/dashboard';
import {
  AvailabilityStatusPanel,
  RequestStatusBadge,
  SeatComparisonPanel,
} from './RequestParts';

interface RequestCardProps {
  request: StudentRequestItem;
  onApprove: (request: StudentRequestItem) => void;
  onReject: (request: StudentRequestItem) => void;
  onReview: (request: StudentRequestItem) => void;
}

/**
 * Natural-height Student Request Card supporting seat comparisons, shift changes, pauses, and checkouts.
 */
export function RequestCard({
  request,
  onApprove,
  onReject,
  onReview,
}: RequestCardProps) {
  const isPending = request.status === 'Pending';
  const isDetailedSeatSwap = Boolean(request.seatComparison);

  return (
    <article className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
      {/* Header: Avatar + Name + ID + Status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#101828] text-[14px] font-semibold text-white ring-2 ring-[#F2F4F7]">
            {request.initials}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-[14.5px] font-semibold leading-[20px] text-[#101828]">
              {request.studentName}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#667085]">
              <span className="font-semibold text-[#475467]">{request.studentId}</span>
              <span>•</span>
              <span>{request.categoryLabel}</span>
            </div>
          </div>
        </div>

        <RequestStatusBadge status={request.status} />
      </div>

      {/* Shift & Timestamp metadata */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-y border-[#F2F4F7] py-2 text-[11.5px] text-[#475467]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Clock className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.85} />
          {request.shiftDetail}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#667085]">
          <Calendar className="h-3.5 w-3.5 text-[#98A2B3]" strokeWidth={1.85} />
          {request.requestedAt}
        </span>
      </div>

      {/* Body: Seat Comparison OR Compact Modification Info */}
      <div className="mt-3 space-y-3">
        {request.seatComparison ? (
          <SeatComparisonPanel
            title={request.categoryLabel}
            currentSeat={request.seatComparison.currentSeat}
            currentZone={request.seatComparison.currentZone}
            targetSeat={request.seatComparison.targetSeat}
            targetZone={request.seatComparison.targetZone}
          />
        ) : (
          <div className="space-y-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12px]">
            {request.currentAllocation && (
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-medium text-[#667085]">Current</span>
                <span className="text-right font-semibold text-[#101828]">
                  {request.currentAllocation}
                </span>
              </div>
            )}
            {request.requestedModification && (
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-medium text-[#667085]">Requested</span>
                <span className="text-right font-semibold text-[#2684E8]">
                  {request.requestedModification}
                </span>
              </div>
            )}
          </div>
        )}

        {request.description && (
          <p className="rounded-[10px] border border-[#EAECF0] bg-[#F9FAFB] px-3 py-2 text-[12px] leading-[17px] text-[#475467]">
            &ldquo;{request.description}&rdquo;
          </p>
        )}

        {request.availabilityMessage && isPending && (
          <AvailabilityStatusPanel
            headline={request.availabilityMessage.headline}
            subline={request.availabilityMessage.subline}
          />
        )}

        {request.resolutionNote && (
          <p
            className={`rounded-[10px] border px-3 py-2 text-[12px] font-medium ${
              request.status === 'Approved'
                ? 'border-[#A6F4C5] bg-[#ECFDF3] text-[#027A48]'
                : 'border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]'
            }`}
          >
            {request.resolutionNote}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#EAECF0] pt-3">
        {isPending ? (
          <>
            {!isDetailedSeatSwap && (
              <button
                type="button"
                onClick={() => onReview(request)}
                className="rounded-[10px] border border-[#EAECF0] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#101828] hover:bg-[#F7F8FA]"
              >
                Review
              </button>
            )}
            <button
              type="button"
              onClick={() => onApprove(request)}
              className="flex-1 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1D2939] active:scale-[0.99]"
            >
              {request.primaryApproveLabel ?? 'Approve'}
            </button>
            <button
              type="button"
              onClick={() => onReject(request)}
              className="rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3.5 py-2 text-[12.5px] font-semibold text-[#344054] hover:bg-[#EAECF0] active:scale-[0.99]"
            >
              Reject
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onReview(request)}
            className="w-full rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3.5 py-2 text-[12.5px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
          >
            Review
          </button>
        )}
      </div>
    </article>
  );
}
