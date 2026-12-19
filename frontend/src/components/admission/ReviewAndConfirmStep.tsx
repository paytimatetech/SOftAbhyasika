import { CheckCircle2, Edit2, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { BILLING_CYCLES, type BillingCycleId } from '../../data/mockAdmission';
import type { LiveAdmissionShift, LiveAdmissionZone } from './DeskAllocationStep';
import { SectionHeader } from './FormElements';
import type { LiveAdmissionPlan } from './MembershipPlanStep';

interface ReviewAndConfirmStepProps {
  plans: LiveAdmissionPlan[];
  shifts: LiveAdmissionShift[];
  zones: LiveAdmissionZone[];
  registrationFee?: number;
  fullName: string;
  primaryPhone: string;
  email: string;
  examStream: string;
  joiningDate: string;
  biometricEnrolled: boolean;
  selectedPlanId: string;
  billingCycle: BillingCycleId;
  includeLocker: boolean;
  includeRegFee: boolean;
  concessionAmount: number;
  selectedShiftId: string;
  selectedZoneId: 'hall-a' | 'hall-b' | 'silent';
  selectedSeatCode: string;
  selectedLocker: string;
  paymentMode: 'UPI' | 'Cash' | 'Pending';
  onChangePaymentMode: (mode: 'UPI' | 'Cash' | 'Pending') => void;
  paymentRef: string;
  onChangePaymentRef: (ref: string) => void;
  rulesConfirmed: boolean;
  onToggleRulesConfirmed: () => void;
  onEditStep: (step: number) => void;
}

/**
 * Step 4 of Student Admission: Full registration audit review and initial fee collection.
 */
export function ReviewAndConfirmStep({
  plans,
  shifts,
  zones,
  registrationFee = 250,
  fullName,
  primaryPhone,
  email,
  examStream,
  joiningDate,
  biometricEnrolled,
  selectedPlanId,
  billingCycle,
  includeLocker,
  includeRegFee,
  concessionAmount,
  selectedShiftId,
  selectedZoneId,
  selectedSeatCode,
  selectedLocker,
  paymentMode,
  onChangePaymentMode,
  paymentRef,
  onChangePaymentRef,
  rulesConfirmed,
  onToggleRulesConfirmed,
  onEditStep,
}: ReviewAndConfirmStepProps) {
  const plan = plans.find((p) => p.id === selectedPlanId) ?? plans[0];
  const cycle = BILLING_CYCLES.find((c) => c.id === billingCycle) ?? BILLING_CYCLES[0];
  const shift = shifts.find((s) => s.id === selectedShiftId) ?? shifts[0];
  const zone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];

  const baseTotal = (plan?.monthlyRate ?? 0) * cycle.months;
  const cycleDiscount = Math.round((baseTotal * cycle.discountPct) / 100);
  const lockerTotal = includeLocker ? 200 * cycle.months : 0;
  const regFee = includeRegFee ? registrationFee : 0;
  const netPayable = Math.max(0, baseTotal - cycleDiscount + lockerTotal + regFee - concessionAmount);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
      {/* Left: Personal & Desk Allocation Summary */}
      <div className="space-y-4 lg:col-span-7">
        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-3">
            <h3 className="text-[14.5px] font-semibold text-[#101828]">
              1. Student Identity Summary
            </h3>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#2684E8] hover:underline"
            >
              <Edit2 className="h-3 w-3" />
              <span>Edit</span>
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px] sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Full Name</p>
              <p className="mt-0.5 font-semibold text-[#101828]">{fullName}</p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Primary Mobile</p>
              <p className="mt-0.5 font-semibold text-[#101828]">+91 {primaryPhone}</p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Email</p>
              <p className="mt-0.5 truncate font-medium text-[#344054]">{email || '—'}</p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Exam Stream</p>
              <p className="mt-0.5 font-medium text-[#344054]">{examStream}</p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Joining Date</p>
              <p className="mt-0.5 font-semibold text-[#101828]">{joiningDate}</p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Biometric Status</p>
              <p
                className={`mt-0.5 font-semibold ${
                  biometricEnrolled ? 'text-[#027A48]' : 'text-[#B54708]'
                }`}
              >
                {biometricEnrolled ? 'Enrolled (Reader #3)' : 'Pending at Front Desk'}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-3">
            <h3 className="text-[14.5px] font-semibold text-[#101828]">
              2. Plan &amp; Desk Allocation
            </h3>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#2684E8] hover:underline"
            >
              <Edit2 className="h-3 w-3" />
              <span>Change Desk</span>
            </button>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px] sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Membership Plan</p>
              <p className="mt-0.5 font-semibold text-[#101828]">
                {plan?.name ?? 'Plan'} ({cycle.label})
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Assigned Desk</p>
              <p className="mt-0.5 font-semibold text-[#175CD3]">
                Seat {selectedSeatCode} • {zone?.label ?? ''}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Shift Window</p>
              <p className="mt-0.5 font-medium text-[#344054]">
                {shift?.name ?? 'Shift'} ({shift?.timing ?? ''})
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium uppercase text-[#667085]">Locker</p>
              <p className="mt-0.5 font-medium text-[#344054]">
                {includeLocker ? selectedLocker : 'Not opted'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Right: Fee Collection & Consent */}
      <div className="space-y-4 lg:col-span-5">
        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader title="Initial Payment & Receipt" rightText="POS Desk #01" rightBadge />

          <div className="mt-3.5 flex items-baseline justify-between rounded-[12px] border border-[#EAECF0] bg-[#101828] px-4 py-3 text-white">
            <div>
              <p className="text-[10.5px] font-medium uppercase tracking-[0.05em] text-[#D0D5DD]">
                TOTAL ADMISSION DUE
              </p>
              <p className="mt-0.5 text-[11px] text-[#98A2B3]">
                {plan?.name ?? 'Plan'} • {cycle.label}
              </p>
            </div>
            <span className="text-[22px] font-bold">
              ₹{netPayable.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              Payment Collection Method
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onChangePaymentMode('UPI')}
                className={`flex flex-col items-center gap-1 rounded-[10px] border py-2.5 text-[11.5px] font-semibold transition-colors ${
                  paymentMode === 'UPI'
                    ? 'border-[#101828] bg-[#101828] text-white'
                    : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                <span>UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => onChangePaymentMode('Cash')}
                className={`flex flex-col items-center gap-1 rounded-[10px] border py-2.5 text-[11.5px] font-semibold transition-colors ${
                  paymentMode === 'Cash'
                    ? 'border-[#101828] bg-[#101828] text-white'
                    : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                }`}
              >
                <Wallet className="h-4 w-4" />
                <span>Cash</span>
              </button>

              <button
                type="button"
                onClick={() => onChangePaymentMode('Pending')}
                className={`flex flex-col items-center gap-1 rounded-[10px] border py-2.5 text-[11.5px] font-semibold transition-colors ${
                  paymentMode === 'Pending'
                    ? 'border-[#F79009] bg-[#FFF4DE] text-[#B54708]'
                    : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Pay Later</span>
              </button>
            </div>

            {paymentMode !== 'Pending' && (
              <div>
                <label className="text-[11px] font-medium text-[#344054]">
                  {paymentMode === 'UPI' ? 'UPI Transaction / UTR Reference' : 'Cash Drawer Receipt Ref'}
                </label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => onChangePaymentRef(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[12.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <button
              type="button"
              onClick={onToggleRulesConfirmed}
              className="flex w-full items-start gap-2.5 rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-left"
            >
              <span
                className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-[5px] border ${
                  rulesConfirmed
                    ? 'border-[#12B76A] bg-[#12B76A] text-white'
                    : 'border-[#D0D5DD] bg-white'
                }`}
              >
                {rulesConfirmed && <CheckCircle2 className="h-3.5 w-3.5" />}
              </span>
              <span className="text-[11.5px] leading-snug text-[#344054]">
                I confirm original Govt. ID proof is verified and study hall silence &amp;
                shift discipline rules have been explained to the student.
              </span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
