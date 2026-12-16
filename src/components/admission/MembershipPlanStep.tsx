import { Check, Lock, Sparkles, Tag } from 'lucide-react';
import { BILLING_CYCLES, type BillingCycleId } from '../../data/mockAdmission';
import { SectionHeader } from './FormElements';

export interface LiveAdmissionPlan {
  id: string;
  name: string;
  monthlyRate: number;
  tag?: string;
  features: string[];
}

interface MembershipPlanStepProps {
  plans: LiveAdmissionPlan[];
  registrationFee?: number;
  selectedPlanId: string;
  onSelectPlanId: (id: string) => void;
  billingCycle: BillingCycleId;
  onChangeBillingCycle: (cycle: BillingCycleId) => void;
  includeLocker: boolean;
  onToggleLocker: () => void;
  includeRegFee: boolean;
  onToggleRegFee: () => void;
  concessionAmount: number;
  onChangeConcession: (amount: number) => void;
  joiningDate: string;
}

/**
 * Step 2 of Student Admission: Membership Plan selection, billing cycle, add-ons, and live fee summary.
 */
export function MembershipPlanStep({
  plans,
  registrationFee = 250,
  selectedPlanId,
  onSelectPlanId,
  billingCycle,
  onChangeBillingCycle,
  includeLocker,
  onToggleLocker,
  includeRegFee,
  onToggleRegFee,
  concessionAmount,
  onChangeConcession,
  joiningDate,
}: MembershipPlanStepProps) {
  const activeCycle =
    BILLING_CYCLES.find((c) => c.id === billingCycle) ?? BILLING_CYCLES[0];
  const activePlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0];

  const baseTotal = (activePlan?.monthlyRate ?? 0) * activeCycle.months;
  const cycleDiscount = Math.round((baseTotal * activeCycle.discountPct) / 100);
  const lockerTotal = includeLocker ? 200 * activeCycle.months : 0;
  const regFee = includeRegFee ? registrationFee : 0;
  const netPayable = Math.max(0, baseTotal - cycleDiscount + lockerTotal + regFee - concessionAmount);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
      {/* Left: Billing Cycle + Membership Plan Cards */}
      <div className="space-y-4 lg:col-span-7">
        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader title="Billing Cycle" rightText="Auto-Discount Applied" rightBadge />

          <div className="mt-3.5 grid grid-cols-3 gap-2">
            {BILLING_CYCLES.map((cycle) => {
              const isSelected = cycle.id === billingCycle;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  onClick={() => onChangeBillingCycle(cycle.id)}
                  className={`flex flex-col items-center justify-center rounded-[12px] border px-2 py-2.5 text-center transition-all ${
                    isSelected
                      ? 'border-[#101828] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.14)]'
                      : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054] hover:bg-white'
                  }`}
                >
                  <span className="text-[12.5px] font-semibold">{cycle.label}</span>
                  {cycle.badge ? (
                    <span
                      className={`mt-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                        isSelected
                          ? 'bg-[#12B76A] text-white'
                          : 'bg-[#EAF5EF] text-[#027A48]'
                      }`}
                    >
                      {cycle.badge}
                    </span>
                  ) : (
                    <span
                      className={`mt-1 text-[10px] ${
                        isSelected ? 'text-[#D0D5DD]' : 'text-[#667085]'
                      }`}
                    >
                      Standard
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader title="Select Membership Plan" rightText={`${plans.length} Plans`} />

          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {plans.map((plan) => {
              const isSelected = plan.id === selectedPlanId;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => onSelectPlanId(plan.id)}
                  className={`flex flex-col justify-between rounded-[14px] border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#101828] bg-[#F7F8FA] ring-1 ring-[#101828]'
                      : 'border-[#EAECF0] bg-white hover:border-[#2684E8]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {plan.tag && (
                          <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#EFF8FF] px-2 py-0.5 text-[9.5px] font-semibold text-[#175CD3]">
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>{plan.tag}</span>
                          </span>
                        )}
                        <h4 className="text-[13.5px] font-semibold text-[#101828]">
                          {plan.name}
                        </h4>
                      </div>

                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-[#101828] bg-[#101828] text-white'
                            : 'border-[#D0D5DD] bg-white'
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3" strokeWidth={2.5} />}
                      </span>
                    </div>

                    <p className="mt-2 text-[17px] font-bold text-[#101828]">
                      ₹{plan.monthlyRate.toLocaleString('en-IN')}
                      <span className="text-[11px] font-medium text-[#667085]">/mo</span>
                    </p>
                  </div>

                  <ul className="mt-2.5 space-y-1 border-t border-[#EAECF0] pt-2.5 text-[11px] text-[#475467]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-1.5">
                        <Check className="h-3 w-3 shrink-0 text-[#12B76A]" strokeWidth={2.2} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right: Add-Ons, Concession & Live Fee Summary */}
      <div className="space-y-4 lg:col-span-5">
        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader title="Add-ons & Concession" rightText="Optional" />

          <div className="mt-3.5 space-y-2.5">
            <button
              type="button"
              onClick={onToggleLocker}
              className={`flex w-full items-center justify-between rounded-[12px] border p-3 text-left transition-colors ${
                includeLocker
                  ? 'border-[#101828] bg-[#F7F8FA]'
                  : 'border-[#EAECF0] bg-white hover:bg-[#F9FAFB]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#FFF4DE] text-[#B54708]">
                  <Lock className="h-4 w-4" strokeWidth={1.9} />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#101828]">
                    Personal Study Locker
                  </p>
                  <p className="text-[10.5px] text-[#667085]">+₹250/month • Upper Tier</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                  includeLocker
                    ? 'bg-[#101828] text-white'
                    : 'bg-[#F2F4F7] text-[#475467]'
                }`}
              >
                {includeLocker ? 'Added' : 'Add'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleRegFee}
              className={`flex w-full items-center justify-between rounded-[12px] border p-3 text-left transition-colors ${
                includeRegFee
                  ? 'border-[#101828] bg-[#F7F8FA]'
                  : 'border-[#EAECF0] bg-white hover:bg-[#F9FAFB]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#EFF8FF] text-[#2684E8]">
                  <Tag className="h-4 w-4" strokeWidth={1.9} />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#101828]">
                    Registration &amp; QR ID Card Kit
                  </p>
                  <p className="text-[10.5px] text-[#667085]">₹{registrationFee} one-time onboarding</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                  includeRegFee
                    ? 'bg-[#101828] text-white'
                    : 'bg-[#F2F4F7] text-[#475467]'
                }`}
              >
                {includeRegFee ? 'Included' : 'Waived'}
              </span>
            </button>

            <div className="pt-1">
              <p className="text-[11px] font-medium text-[#344054]">
                Owner / Early-Bird Concession
              </p>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {[0, 200, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => onChangeConcession(amt)}
                    className={`rounded-[9px] border py-1.5 text-[11.5px] font-semibold transition-colors ${
                      concessionAmount === amt
                        ? 'border-[#101828] bg-[#101828] text-white'
                        : 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]'
                    }`}
                  >
                    {amt === 0 ? 'No Discount' : `₹${amt} Off`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Live Fee Breakdown Card */}
        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader title="Fee Breakdown Summary" rightText={`Starts ${joiningDate}`} />

          <div className="mt-3.5 space-y-2 text-[12px] text-[#475467]">
            <div className="flex justify-between">
              <span>
                {activePlan?.name ?? 'Plan'} ({activeCycle.months} mo)
              </span>
              <span className="font-semibold text-[#101828]">
                ₹{baseTotal.toLocaleString('en-IN')}
              </span>
            </div>

            {cycleDiscount > 0 && (
              <div className="flex justify-between text-[#027A48]">
                <span>Cycle Discount ({activeCycle.discountPct}%)</span>
                <span className="font-semibold">
                  -₹{cycleDiscount.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            {lockerTotal > 0 && (
              <div className="flex justify-between">
                <span>Personal Locker ({activeCycle.months} mo)</span>
                <span className="font-semibold text-[#101828]">
                  ₹{lockerTotal.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            {regFee > 0 && (
              <div className="flex justify-between">
                <span>Registration &amp; ID Kit</span>
                <span className="font-semibold text-[#101828]">₹{regFee}</span>
              </div>
            )}

            {concessionAmount > 0 && (
              <div className="flex justify-between text-[#027A48]">
                <span>Special Concession</span>
                <span className="font-semibold">-₹{concessionAmount}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[#EAECF0] pt-3">
              <div>
                <p className="text-[13px] font-semibold text-[#101828]">Net Payable Today</p>
                <p className="text-[10.5px] text-[#667085]">
                  GST inclusive • Digital invoice enabled
                </p>
              </div>
              <span className="text-[20px] font-bold tracking-[-0.02em] text-[#101828]">
                ₹{netPayable.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
