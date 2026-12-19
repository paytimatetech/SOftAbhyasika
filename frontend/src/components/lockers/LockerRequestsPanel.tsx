import { CheckCircle2, KeyRound, XCircle } from 'lucide-react';
import type { LockerRequestItem } from '../../types/dashboard';

interface LockerRequestsPanelProps {
  requests: LockerRequestItem[];
  onApprove: (req: LockerRequestItem) => void;
  onDecline: (req: LockerRequestItem) => void;
}

/**
 * Queue of pending student locker allocation requests awaiting key issuance.
 */
export function LockerRequestsPanel({
  requests,
  onApprove,
  onDecline,
}: LockerRequestsPanelProps) {
  return (
    <section
      aria-label="Pending Locker Requests"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#F79009]">
            DESK ACTION QUEUE
          </p>
          <h2 className="mt-0.5 text-[14px] font-semibold text-[#101828]">
            Pending Locker Requests ({requests.length})
          </h2>
        </div>
        <span className="rounded-full bg-[#FFF4E5] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#B54708]">
          Deposit ₹500
        </span>
      </div>

      {requests.length > 0 ? (
        <div className="mt-3 space-y-2.5">
          {requests.map((req) => (
            <div
              key={req.id}
              className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-[#101828]">
                      {req.studentName}
                    </span>
                    <span className="rounded-md bg-[#101828] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {req.requestCode}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#667085]">
                    {req.studentId} • Seat {req.seatCode} • {req.shiftLabel}
                  </p>
                </div>
                <span className="text-[10.5px] font-medium text-[#667085]">
                  {req.requestedAt}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[9px] border border-[#EAECF0] bg-white px-2.5 py-1.5 text-[11.5px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#101828]">
                  <KeyRound className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={2} />
                  Locker {req.requestedLockerCode} ({req.tierLabel})
                </span>
                <span className="font-semibold text-[#027A48]">
                  {req.depositStatus}
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApprove(req)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={2} />
                  <span>Approve &amp; Issue Key</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDecline(req)}
                  className="inline-flex items-center justify-center gap-1 rounded-[10px] border border-[#EAECF0] bg-white px-3 py-2 text-[12px] font-semibold text-[#667085] transition-colors hover:bg-[#FEE4E2] hover:text-[#B42318]"
                >
                  <XCircle className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Decline</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-3 rounded-[12px] border border-dashed border-[#EAECF0] bg-[#F7F8FA] p-4 text-center text-[12px] text-[#667085]">
          All locker requests have been processed for this shift.
        </div>
      )}
    </section>
  );
}
