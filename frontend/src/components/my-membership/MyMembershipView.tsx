import { useEffect, useState } from 'react';
import {
  Calendar,
  CalendarCheck,
  CalendarDays,
  History,
  SlidersHorizontal,
  Snowflake,
  Users,
  X,
} from 'lucide-react';
import {
  createMyRequest,
  fetchMyMembership,
  type LiveStudentMembershipResponse,
} from '../../services/studentApi';
import {
  CircularProgressIndicator,
  MembershipStatusBadge,
} from './CurrentMembershipCard';
import { MembershipHeader } from './MembershipHeader';

interface MyMembershipViewProps {
  onBack: () => void;
  onNavigateToRequests?: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive My Membership screen for students (Live PostgreSQL).
 */
export function MyMembershipView({
  onBack,
  onNavigateToRequests,
  onToast,
}: MyMembershipViewProps) {
  const [data, setData] = useState<LiveStudentMembershipResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [changeModalOpen, setChangeModalOpen] = useState(false);
  const [requestType, setRequestType] = useState<
    'SHIFT_CHANGE' | 'SEAT_CHANGE' | 'MEMBERSHIP_PAUSE'
  >('SHIFT_CHANGE');
  const [requestNote, setRequestNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMyMembership()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          onToast(err instanceof Error ? err.message : 'Unable to load membership details');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onToast]);

  const handleSubmitChangeRequest = async () => {
    const trimmed = requestNote.trim();
    if (trimmed.length < 10) {
      onToast('Please enter at least 10 characters explaining your request');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createMyRequest({
        type: requestType,
        reason: trimmed,
      });
      onToast(`Submitted request ${res.request.requestCode} to front desk`);
      setRequestNote('');
      setChangeModalOpen(false);
      onNavigateToRequests?.();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const current = data?.current ?? null;
  const allocation = data?.allocation ?? null;
  const history = data?.history ?? [];

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <MembershipHeader onBack={onBack} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {loading && !data ? (
          <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center text-[13px] text-[#667085]">
            Loading your membership &amp; desk allocation…
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
            {/* Left Column: Current Plan + Allocation Specifics */}
            <div className="space-y-5 lg:col-span-6">
              {/* Current Membership Card */}
              <section
                aria-label="Current Membership Plan"
                className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.07em] text-[#667085]">
                      CURRENT PLAN
                    </p>
                    <h2 className="mt-0.5 text-[16px] font-bold text-[#101828]">
                      {current ? current.planName : 'No Active Plan'}
                    </h2>
                  </div>
                  <MembershipStatusBadge
                    status={current?.statusLabel === 'ACTIVE' ? 'ACTIVE' : 'EXPIRED'}
                  />
                </div>

                {current ? (
                  <>
                    <div className="mt-3.5 flex items-center justify-between gap-3 rounded-[14px] bg-[#F2F4F7] p-3.5 sm:p-4">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-[26px] font-bold leading-none tracking-[-0.02em] text-[#101828] sm:text-[28px]">
                            {current.daysLeft}
                          </span>
                          <span className="text-[12.5px] font-semibold text-[#344054]">
                            days left
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] font-medium text-[#667085]">
                          {current.elapsedDays} of {current.totalDays} days elapsed in cycle
                        </p>
                      </div>
                      <CircularProgressIndicator percent={current.progressPct} />
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#667085]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#344054]">
                        <CalendarCheck className="h-3.5 w-3.5 text-[#12B76A]" />
                        Valid until {current.endDate}
                      </span>
                      <span>
                        {current.autoRenew ? 'Auto-renew on' : 'Auto-renew off'}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="mt-3 rounded-[12px] bg-[#F2F4F7] p-3.5 text-[12px] text-[#667085]">
                    Your admission is currently in{' '}
                    <strong className="text-[#101828]">
                      {allocation?.studentStatus ?? 'ENQUIRY'}
                    </strong>{' '}
                    status. Visit the front desk at {data?.branch.name ?? 'your branch'} to
                    activate a monthly plan and reserve a desk.
                  </p>
                )}
              </section>

              {/* Allocation Specifics Grid */}
              <section aria-label="Allocation Specifics" className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <h3 className="text-[12.5px] font-semibold text-[#101828]">
                    Allocation Specifics
                  </h3>
                  <span className="text-[11px] font-medium text-[#667085]">
                    {data?.branch.code ?? 'BR'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
                        <Calendar className="h-3.5 w-3.5" strokeWidth={1.9} />
                      </span>
                      <span className="text-[10.5px] font-medium text-[#667085]">
                        Duration
                      </span>
                    </div>
                    <div className="mt-2.5">
                      <p className="text-[13px] font-bold text-[#101828]">
                        {current ? `${current.totalDays} Days` : 'Pending'}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#667085]">
                        {current
                          ? `₹${current.priceInr.toLocaleString('en-IN')}`
                          : 'No plan active'}
                      </p>
                    </div>
                  </article>

                  <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
                        <Snowflake className="h-3.5 w-3.5" strokeWidth={1.9} />
                      </span>
                      <span className="text-[10.5px] font-medium text-[#667085]">
                        Seat &amp; Hall
                      </span>
                    </div>
                    <div className="mt-2.5">
                      <p className="text-[13px] font-bold text-[#101828]">
                        {allocation?.seatCode ?? 'Unassigned'}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#667085]">
                        {allocation?.hallName ?? 'Pending desk'}
                      </p>
                    </div>
                  </article>

                  <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
                        <Users className="h-3.5 w-3.5" strokeWidth={1.9} />
                      </span>
                      <span className="text-[10.5px] font-medium text-[#667085]">Shift</span>
                    </div>
                    <div className="mt-2.5">
                      <p className="text-[13px] font-bold text-[#101828]">
                        {current?.shiftName ?? 'Not Assigned'}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#667085]">
                        {current?.shiftTiming ?? 'Contact front desk'}
                      </p>
                    </div>
                  </article>

                  <article className="flex flex-col justify-between rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
                        <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.9} />
                      </span>
                      <span className="text-[10.5px] font-medium text-[#667085]">
                        Locker &amp; ID
                      </span>
                    </div>
                    <div className="mt-2.5">
                      <p className="text-[13px] font-bold text-[#101828]">
                        {allocation?.lockerCode && allocation.lockerCode !== 'None'
                          ? `Locker ${allocation.lockerCode}`
                          : 'No Locker'}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#667085]">
                        {allocation?.studentCode ?? 'N/A'}
                      </p>
                    </div>
                  </article>
                </div>
              </section>
            </div>

            {/* Right Column: Cycle Summary + History + Request Change */}
            <div className="space-y-5 lg:col-span-6">
              <section
                aria-label="Membership History"
                className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 pb-3">
                  <h3 className="text-[13px] font-semibold text-[#101828]">
                    Membership History
                  </h3>
                  <span className="rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#667085]">
                    {history.length} Cycles
                  </span>
                </div>

                {history.length === 0 ? (
                  <p className="border-t border-[#EAECF0] pt-4 text-center text-[12px] text-[#667085]">
                    No past admission cycles recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAECF0] border-t border-[#EAECF0]">
                    {history.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-3 py-3 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
                            <History className="h-4 w-4" strokeWidth={1.85} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-semibold text-[#101828]">
                              {entry.planName} • {entry.shiftLabel}
                            </p>
                            <p className="mt-0.5 text-[10.5px] text-[#667085]">
                              {entry.periodLabel} • ₹{entry.amountInr.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <MembershipStatusBadge
                          status={entry.statusLabel === 'Active' ? 'ACTIVE' : 'EXPIRED'}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </section>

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
        )}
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
                  onChange={(e) =>
                    setRequestType(
                      e.target.value as 'SHIFT_CHANGE' | 'SEAT_CHANGE' | 'MEMBERSHIP_PAUSE',
                    )
                  }
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] font-medium text-[#101828]"
                >
                  <option value="SHIFT_CHANGE">Change Shift Timing</option>
                  <option value="SEAT_CHANGE">Upgrade / Swap Desk</option>
                  <option value="MEMBERSHIP_PAUSE">Temporary Pause Membership</option>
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
                  placeholder="Describe your request for center administrator (min 10 chars)..."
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
                disabled={submitting}
                onClick={() => void handleSubmitChangeRequest()}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939] disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
