import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, HelpCircle, Inbox, X } from 'lucide-react';
import {
  cancelMyRequest,
  fetchMyRequests,
  type LiveStudentRequestItem,
} from '../../services/studentApi';
import { RequestDetailsHeader } from './RequestDetailsHeader';

interface RequestDetailsViewProps {
  selectedRequestId?: string | null;
  onBack: () => void;
  onProfileClick: () => void;
  onCreateRequest?: () => void;
  onToast: (message: string) => void;
}

function getStatusPillClasses(status: LiveStudentRequestItem['status']) {
  if (status === 'Approved') return 'bg-[#EAF8F0] text-[#12B76A]';
  if (status === 'Rejected' || status === 'Cancelled') {
    return 'bg-[#FEE4E2] text-[#F04438]';
  }
  return 'bg-[#FFF4E5] text-[#C78320]';
}

/**
 * Full-screen responsive Request Details & Tracking Screen (Live PostgreSQL).
 */
export function RequestDetailsView({
  selectedRequestId,
  onBack,
  onProfileClick,
  onCreateRequest,
  onToast,
}: RequestDetailsViewProps) {
  const [requests, setRequests] = useState<LiveStudentRequestItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(selectedRequestId ?? null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchMyRequests();
      setRequests(res.requests);
      if (selectedRequestId && res.requests.some((r) => r.id === selectedRequestId)) {
        setActiveId(selectedRequestId);
      } else if (res.requests.length > 0) {
        setActiveId((prev) =>
          prev && res.requests.some((r) => r.id === prev) ? prev : res.requests[0].id,
        );
      } else {
        setActiveId(null);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load requests');
    } finally {
      setLoading(false);
    }
  }, [selectedRequestId, onToast]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const activeRequest = requests.find((r) => r.id === activeId) ?? requests[0] ?? null;

  const handleConfirmCancel = async () => {
    if (!activeRequest || cancelling) return;
    setCancelling(true);
    try {
      await cancelMyRequest(activeRequest.id);
      setRequests((prev) =>
        prev.map((r) => (r.id === activeRequest.id ? { ...r, status: 'Cancelled' } : r)),
      );
      setCancelConfirmOpen(false);
      onToast(`Request ${activeRequest.requestCode} cancelled`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to cancel request');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <RequestDetailsHeader
        onBack={onBack}
        onHelpClick={() => setHelpOpen(true)}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-5 pt-4 md:px-6 md:pt-6 lg:px-8">
        {loading ? (
          <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center text-[13px] text-[#667085]">
            Loading your service requests…
          </div>
        ) : !activeRequest ? (
          <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <Inbox className="mx-auto h-8 w-8 text-[#98A2B3]" strokeWidth={1.7} />
            <h2 className="mt-3 text-[15px] font-semibold text-[#101828]">
              No Requests Submitted Yet
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-[12px] text-[#667085]">
              Submit a seat swap, shift change, pause, or locker request to track coordinator
              approval live here.
            </p>
            {onCreateRequest && (
              <button
                type="button"
                onClick={onCreateRequest}
                className="mt-4 rounded-full bg-[#101828] px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Create New Request
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
            {/* Left Column: Request Selector + Info + Summary */}
            <div className="space-y-4 lg:col-span-6">
              {requests.length > 1 && (
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {requests.map((req) => (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => setActiveId(req.id)}
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold ${
                        req.id === activeRequest.id
                          ? 'border-[#101828] bg-[#101828] text-white'
                          : 'border-[#EAECF0] bg-white text-[#475467]'
                      }`}
                    >
                      {req.requestCode}
                    </button>
                  ))}
                </div>
              )}

              <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-5">
                <div className="flex items-start justify-between gap-2 border-b border-[#EAECF0] pb-3">
                  <div>
                    <h2 className="text-[15px] font-semibold text-[#101828]">
                      {activeRequest.typeLabel}
                    </h2>
                    <p className="mt-0.5 text-[11px] font-medium text-[#667085]">
                      {activeRequest.requestCode}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${getStatusPillClasses(
                      activeRequest.status,
                    )}`}
                  >
                    {activeRequest.status}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
                  <div>
                    <p className="text-[10.5px] text-[#667085]">Submitted</p>
                    <p className="mt-0.5 font-semibold text-[#101828]">
                      {activeRequest.submittedAt}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#667085]">Last Updated</p>
                    <p className="mt-0.5 font-semibold text-[#101828]">
                      {activeRequest.updatedAt}
                    </p>
                  </div>
                </div>
              </section>

              <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-5">
                <h3 className="text-[13.5px] font-semibold text-[#101828]">
                  Seat / Allocation Summary
                </h3>
                <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-[#F2F4F7] p-3 text-[12px]">
                  <div className="flex-1">
                    <p className="text-[10px] font-semibold uppercase text-[#667085]">
                      Current
                    </p>
                    <p className="font-semibold text-[#101828]">
                      {activeRequest.currentSeat}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#667085]" />
                  <div className="flex-1 text-right">
                    <p className="text-[10px] font-semibold uppercase text-[#667085]">
                      Requested
                    </p>
                    <p className="font-semibold text-[#101828]">
                      {activeRequest.targetSeat}
                    </p>
                  </div>
                </div>

                <div className="mt-3">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
                    Reason Submitted
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#344054]">
                    {activeRequest.reason}
                  </p>
                </div>

                {activeRequest.reviewComment && (
                  <div className="mt-3 rounded-[10px] border border-[#DCE6FF] bg-[#F8FAFF] p-3 text-[12px] text-[#344054]">
                    <p className="text-[10px] font-semibold uppercase text-[#2684E8]">
                      Staff Review Note
                    </p>
                    <p className="mt-0.5">{activeRequest.reviewComment}</p>
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Progress Timeline + Cancel Action */}
            <div className="space-y-4 lg:col-span-6">
              <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-5">
                <h3 className="text-[13.5px] font-semibold text-[#101828]">
                  Request Timeline
                </h3>
                <div className="mt-3 space-y-3 text-[12px]">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" />
                    <div>
                      <p className="font-semibold text-[#101828]">Submitted to Front Desk</p>
                      <p className="text-[11px] text-[#667085]">
                        {activeRequest.submittedAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        activeRequest.status === 'Pending'
                          ? 'text-[#F79009]'
                          : activeRequest.status === 'Approved'
                            ? 'text-[#12B76A]'
                            : 'text-[#F04438]'
                      }`}
                    />
                    <div>
                      <p className="font-semibold text-[#101828]">
                        Status: {activeRequest.status}
                      </p>
                      <p className="text-[11px] text-[#667085]">
                        {activeRequest.status === 'Pending'
                          ? 'Awaiting branch coordinator verification.'
                          : `Updated ${activeRequest.updatedAt}.`}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section aria-label="Cancel Request Action" className="pt-1 text-center">
                <button
                  type="button"
                  disabled={activeRequest.status !== 'Pending'}
                  onClick={() => setCancelConfirmOpen(true)}
                  className={`inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full border bg-white px-5 text-[12.5px] font-semibold shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors ${
                    activeRequest.status !== 'Pending'
                      ? 'cursor-not-allowed border-[#EAECF0] text-[#98A2B3]'
                      : 'border-[#FECDCA] text-[#F04438] hover:bg-[#FEE4E2]/40'
                  }`}
                >
                  <X className="h-4 w-4" strokeWidth={2.1} />
                  <span>
                    {activeRequest.status === 'Pending'
                      ? 'Cancel Request'
                      : `Request ${activeRequest.status}`}
                  </span>
                </button>
                <p className="mx-auto mt-2.5 max-w-sm text-[10.5px] leading-relaxed text-[#667085]">
                  Cancelling will immediately release your place in the allocation queue.
                </p>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Cancel Request Confirmation Modal */}
      {cancelConfirmOpen && activeRequest && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setCancelConfirmOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Cancel {activeRequest.typeLabel}?
            </h3>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">
              Cancelling {activeRequest.requestCode} will immediately release your queue
              priority.
            </p>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setCancelConfirmOpen(false)}
                className="flex-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Keep Request
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => void handleConfirmCancel()}
                className="flex-1 rounded-full bg-[#F04438] py-2.5 text-[12px] font-semibold text-white disabled:opacity-60"
              >
                {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4.5 w-4.5 text-[#101828]" />
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  Request Tracking Help
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-[#475467]">
              Front desk coordinators verify seat availability and approve requests within
              business hours. Contact Reception Desk for urgent slot updates.
            </p>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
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
