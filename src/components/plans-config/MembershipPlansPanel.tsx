import { Check, Edit3, Plus, Users } from 'lucide-react';
import type { MembershipPlanConfigItem } from '../../types/dashboard';

interface MembershipPlansPanelProps {
  plans: MembershipPlanConfigItem[];
  onTogglePlan: (id: string) => void;
  onEditPlan: (plan: MembershipPlanConfigItem) => void;
  onOpenNewPlan: () => void;
}

/**
 * Membership Plans CRUD list with pricing, member counts, and enable/pause toggle.
 */
export function MembershipPlansPanel({
  plans,
  onTogglePlan,
  onEditPlan,
  onOpenNewPlan,
}: MembershipPlansPanelProps) {
  return (
    <section aria-label="Membership Plans Configuration" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-[#101828]">
            Active Study Membership Plans ({plans.filter((p) => p.isActive).length})
          </h2>
          <p className="text-[11.5px] text-[#667085]">
            Changes immediately sync with Student Admission &amp; Renewal checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewPlan}
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>Add New Plan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {plans.map((plan) => (
          <article
            key={plan.id}
            className={`rounded-[16px] border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-opacity ${
              plan.isActive ? 'border-[#EAECF0]' : 'border-[#EAECF0] opacity-70'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#2684E8]">
                  {plan.categoryLabel}
                </span>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  {plan.name}
                </h3>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#344054]">
                <input
                  type="checkbox"
                  checked={plan.isActive}
                  onChange={() => onTogglePlan(plan.id)}
                  className="h-4 w-4 accent-[#12B76A]"
                />
                <span>{plan.isActive ? 'Active' : 'Paused'}</span>
              </label>
            </div>

            <div className="mt-3 flex items-baseline justify-between rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2.5">
              <div>
                <span className="text-[22px] font-bold text-[#101828]">
                  ₹{plan.priceInr.toLocaleString('en-IN')}
                </span>
                <span className="ml-1 text-[11.5px] text-[#667085]">
                  / {plan.durationDays} days
                </span>
              </div>

              <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#344054]">
                <Users className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.9} />
                {plan.activeMembers} Enrolled
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {plan.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EAF8F0] px-2.5 py-0.5 text-[10.5px] font-medium text-[#027A48]"
                >
                  <Check className="h-3 w-3" strokeWidth={2.2} />
                  {amenity}
                </span>
              ))}
            </div>

            <div className="mt-3.5 border-t border-[#F2F4F7] pt-3">
              <button
                type="button"
                onClick={() => onEditPlan(plan)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] py-2 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
              >
                <Edit3 className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span>Edit Plan Pricing &amp; Duration</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
