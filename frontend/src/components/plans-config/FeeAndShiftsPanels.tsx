import { Clock, Edit3, Lock, Plus, Save, Users } from 'lucide-react';
import type { FeePolicyConfig, ShiftSlotConfigItem } from '../../types/dashboard';

interface FeePolicyPanelProps {
  policy: FeePolicyConfig;
  ownerPin: string;
  onChangePolicy: (next: FeePolicyConfig) => void;
  onChangePin: (pin: string) => void;
  onSavePolicy: () => void;
}

/**
 * Editable Fee, Late Penalty, Deposit, and GST Compliance configuration panel.
 */
export function FeePolicyPanel({
  policy,
  ownerPin,
  onChangePolicy,
  onChangePin,
  onSavePolicy,
}: FeePolicyPanelProps) {
  return (
    <section aria-label="Fee Policy Configuration" className="space-y-4">
      <div className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] md:p-5">
        <div className="border-b border-[#F2F4F7] pb-3">
          <h2 className="text-[15px] font-semibold text-[#101828]">
            Deposits, Grace Period &amp; Late Fee Rules
          </h2>
          <p className="text-[11.5px] text-[#667085]">
            Applied automatically across Desk POS &amp; Student Self-Checkout.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#344054]">
              Refundable Security Deposit (₹)
            </span>
            <input
              type="number"
              value={policy.securityDeposit}
              onChange={(e) =>
                onChangePolicy({
                  ...policy,
                  securityDeposit: Number(e.target.value) || 0,
                })
              }
              className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[13px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#344054]">
              New Admission Registration Fee (₹)
            </span>
            <input
              type="number"
              value={policy.registrationFee}
              onChange={(e) =>
                onChangePolicy({
                  ...policy,
                  registrationFee: Number(e.target.value) || 0,
                })
              }
              className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[13px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#344054]">
              Renewal Grace Window (Days)
            </span>
            <input
              type="number"
              value={policy.gracePeriodDays}
              onChange={(e) =>
                onChangePolicy({
                  ...policy,
                  gracePeriodDays: Number(e.target.value) || 0,
                })
              }
              className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[13px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#344054]">
              Late Penalty After Grace (₹/day)
            </span>
            <input
              type="number"
              value={policy.latePenaltyPerDay}
              onChange={(e) =>
                onChangePolicy({
                  ...policy,
                  latePenaltyPerDay: Number(e.target.value) || 0,
                })
              }
              className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[13px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#344054]">
              Annual / Bundle Discount (%)
            </span>
            <input
              type="number"
              value={policy.annualDiscountPercent}
              onChange={(e) =>
                onChangePolicy({
                  ...policy,
                  annualDiscountPercent: Number(e.target.value) || 0,
                })
              }
              className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[13px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#344054]">
              Auto WhatsApp Due Reminder (Hours)
            </span>
            <input
              type="number"
              value={policy.autoSmsReminderHours}
              onChange={(e) =>
                onChangePolicy({
                  ...policy,
                  autoSmsReminderHours: Number(e.target.value) || 0,
                })
              }
              className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[13px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={policy.gstEnabled}
              onChange={(e) =>
                onChangePolicy({ ...policy, gstEnabled: e.target.checked })
              }
              className="h-4 w-4 accent-[#101828]"
            />
            <div>
              <p className="text-[12.5px] font-semibold text-[#101828]">
                Enable GST Tax Breakdown ({policy.gstPercent}% SAC 9992)
              </p>
              <p className="text-[11px] text-[#667085]">
                Prints GSTIN 27AABCA8942K1Z5 on all digital fee receipts
              </p>
            </div>
          </label>
        </div>

        {/* Owner PIN Sign-off */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#F2F4F7] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#B54708]" strokeWidth={2} />
            <input
              type="password"
              maxLength={4}
              value={ownerPin}
              onChange={(e) => onChangePin(e.target.value)}
              placeholder="4-digit Owner PIN (e.g. 1234)"
              className="h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none sm:w-[220px]"
            />
          </div>

          <button
            type="button"
            onClick={onSavePolicy}
            className="inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-4 py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
          >
            <Save className="h-4 w-4 text-[#12B76A]" strokeWidth={2} />
            <span>Save &amp; Authorize Fee Rules</span>
          </button>
        </div>
      </div>
    </section>
  );
}

interface ShiftsConfigPanelProps {
  shifts: ShiftSlotConfigItem[];
  onToggleShift: (id: string) => void;
  onEditShift: (shift: ShiftSlotConfigItem) => void;
  onOpenNewShift: () => void;
}

/**
 * Study Hall Shift & Sanitization Window CRUD panel.
 */
export function ShiftsConfigPanel({
  shifts,
  onToggleShift,
  onEditShift,
  onOpenNewShift,
}: ShiftsConfigPanelProps) {
  return (
    <section aria-label="Shifts and Time Slots Configuration" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-[#101828]">
            Daily Shifts &amp; Operational Windows ({shifts.length})
          </h2>
          <p className="text-[11.5px] text-[#667085]">
            Configure shift start/end bounds, seat caps, and gate check-in windows.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewShift}
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>Add Shift Slot</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {shifts.map((slot) => {
          const util =
            slot.maxCapacity > 0
              ? Math.min(100, Math.round((slot.enrolledCount / slot.maxCapacity) * 100))
              : 0;

          return (
            <article
              key={slot.id}
              className={`rounded-[16px] border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${
                slot.isMaintenanceBreak ? 'border-[#FDE2B8]' : 'border-[#EAECF0]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${
                      slot.isMaintenanceBreak
                        ? 'bg-[#FFF4E5] text-[#B54708]'
                        : 'bg-[#EFF8FF] text-[#2684E8]'
                    }`}
                  >
                    <Clock className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#101828]">
                      {slot.name}
                    </h3>
                    <p className="text-[11.5px] font-medium text-[#667085]">
                      {slot.startTime} – {slot.endTime}
                    </p>
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#344054]">
                  <input
                    type="checkbox"
                    checked={slot.isActive}
                    onChange={() => onToggleShift(slot.id)}
                    className="h-4 w-4 accent-[#12B76A]"
                  />
                  <span>{slot.isActive ? 'Enabled' : 'Disabled'}</span>
                </label>
              </div>

              {!slot.isMaintenanceBreak && (
                <div className="mt-3 rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#475467]">
                      <Users className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.9} />
                      {slot.enrolledCount} / {slot.maxCapacity} seats cap
                    </span>
                    <span className="font-semibold text-[#101828]">{util}% full</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EAECF0]">
                    <div
                      className="h-full rounded-full bg-[#101828]"
                      style={{ width: `${util}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-[#F2F4F7] pt-2.5 text-[11.5px]">
                <span className="text-[#667085]">Lead: {slot.leadStaff}</span>
                <button
                  type="button"
                  onClick={() => onEditShift(slot)}
                  className="inline-flex items-center gap-1 font-semibold text-[#2684E8] hover:text-[#175CD3]"
                >
                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>Edit Window</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
