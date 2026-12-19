import { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import type { StudentRequestTrackingStatus } from '../../types/dashboard';
import { AuditHistoryCard } from './AuditHistoryCard';
import { RequestDetailsHeader } from './RequestDetailsHeader';
import {
  RequestInfoCard,
  RequestSummaryCard,
} from './RequestInfoAndSummaryCards';
import { RequestTimelineCard } from './RequestTimelineCard';

interface RequestDetailsViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Request Details & Tracking Screen for students.
 */
export function RequestDetailsView({
  onBack,
  onProfileClick,
  onToast,
}: RequestDetailsViewProps) {
  const [status, setStatus] = useState<StudentRequestTrackingStatus>('Pending');
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const handleConfirmCancel = () => {
    setStatus('Cancelled');
    setCancelConfirmOpen(false);
    onToast('Request REQ-2026-1042 cancelled and queue slot released');
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <RequestDetailsHeader
        onBack={onBack}
        onHelpClick={() => setHelpOpen(true)}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-5 pt-4 md:px-6 md:pt-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Upper / Left Column: Request Info + Summary + Timeline */}
          <div className="space-y-4 lg:col-span-6">
            <RequestInfoCard status={status} />
            <RequestSummaryCard />
            <RequestTimelineCard status={status} />
          </div>

          {/* Lower / Right Column: Audit History + Resolution Protocol + Cancel Action */}
          <div className="space-y-4 lg:col-span-6">
            <AuditHistoryCard />

            {/* Cancel Request Action */}
            <section aria-label="Cancel Request Action" className="pt-1 text-center">
              <button
                type="button"
                disabled={status === 'Cancelled'}
                onClick={() => setCancelConfirmOpen(true)}
                className={`inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full border bg-white px-5 text-[12.5px] font-semibold shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors ${
                  status === 'Cancelled'
                    ? 'cursor-not-allowed border-[#EAECF0] text-[#98A2B3]'
                    : 'border-[#FECDCA] text-[#F04438] hover:bg-[#FEE4E2]/40'
                }`}
              >
                <X className="h-4 w-4" strokeWidth={2.1} />
                <span>
                  {status === 'Cancelled' ? 'Request Cancelled' : 'Cancel Request'}
                </span>
              </button>

              <p className="mx-auto mt-2.5 max-w-sm text-[10.5px] leading-relaxed text-[#667085]">
                Cancelling will immediately release your place in the allocation queue.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Cancel Request Confirmation Modal */}
      {cancelConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setCancelConfirmOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Cancel Seat Change Request?
            </h3>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">
              Cancelling REQ-2026-1042 will immediately release your queue priority for
              Seat A-31 and keep Desk A-24 active.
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
                onClick={handleConfirmCancel}
                className="flex-1 rounded-full bg-[#F04438] py-2.5 text-[12px] font-semibold text-white"
              >
                Yes, Cancel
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
                  Seat Swap Tracking Help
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
              Coordinator V. Deshmukh verifies quiet-zone electrical outlets before
              confirming desk swaps. Contact Front Desk #01 for urgent slot assistance.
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
