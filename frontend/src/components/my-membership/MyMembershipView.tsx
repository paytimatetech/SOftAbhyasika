import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { ActiveCycleTimelineCard } from './ActiveCycleTimelineCard';
import { AllocationSpecificsGrid } from './AllocationSpecificsGrid';
import { CurrentMembershipCard } from './CurrentMembershipCard';
import { MembershipHeader } from './MembershipHeader';
import { MembershipHistoryCard } from './MembershipHistoryCard';

interface MyMembershipViewProps {
  onBack: () => void;
  onNavigateToRequests?: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive My Membership screen for students.
 */
export function MyMembershipView({
  onBack,
  onNavigateToRequests,
  onToast,
}: MyMembershipViewProps) {
  const [changeModalOpen, setChangeModalOpen] = useState(false);
  const [requestType, setRequestType] = useState('Change Shift (Morning → Evening)');
  const [requestNote, setRequestNote] = useState('');

  const handleSubmitChangeRequest = () => {
    onToast(`Submitted "${requestType}" request to center admin`);
    setRequestNote('');
    setChangeModalOpen(false);
    onNavigateToRequests?.();
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <MembershipHeader onBack={onBack} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Column: Current Plan + Allocation Specifics */}
          <div className="space-y-5 lg:col-span-6">
            <CurrentMembershipCard />
            <AllocationSpecificsGrid />
          </div>

          {/* Right Column: Active Cycle Timeline + Membership History + Request Change */}
          <div className="space-y-5 lg:col-span-6">
            <ActiveCycleTimelineCard />
            <MembershipHistoryCard />

            {/* Request Change Action */}
            <section aria-label="Request Membership Change" className="pt-1 text-center">
              <button
                type="button"
                onClick={() => setChangeModalOpen(true)}
                className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#101828] px-5 text-[13px] font-semibold text-white shadow-[0_3px_10px_rgba(16,24,40,0.16)] transition-colors hover:bg-[#1D2939]"
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.9} />
                <span>Request Change</span>
              </button>

              <p className="mx-auto mt-2.5 max-w-sm text-[11px] leading-relaxed text-[#667085]">
                Need to change shifts, desk type, or pause membership? Submit a request to
                the center admin.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Request Membership Change Modal */}
      {changeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setChangeModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  MEMBERSHIP REQUEST
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Submit Membership Change
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setChangeModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Change Type
                </label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value)}
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] font-medium text-[#101828]"
                >
                  <option value="Change Shift (Morning → Evening)">
                    Change Shift (Morning → Evening)
                  </option>
                  <option value="Upgrade Desk Type (Hall B → Quiet AC Pod)">
                    Upgrade Desk Type (Hall B → Quiet AC Pod)
                  </option>
                  <option value="Temporary Pause Membership (7–14 Days)">
                    Temporary Pause Membership (7–14 Days)
                  </option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Reason / Preferred Effective Date
                </label>
                <textarea
                  rows={3}
                  value={requestNote}
                  onChange={(e) => setRequestNote(e.target.value)}
                  placeholder="Optional note for center administrator..."
                  className="mt-1 w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12px] text-[#101828]"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setChangeModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitChangeRequest}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
