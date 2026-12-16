import { useEffect, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw, X } from 'lucide-react';
import {
  createMembershipPlan,
  createShiftSlot,
  fetchOwnerOperationsConfig,
  saveFeePolicyConfig,
  updateMembershipPlan,
  updateShiftSlot,
} from '../../services/ownerApi';
import type {
  FeePolicyConfig,
  MembershipPlanConfigItem,
  PlansConfigTabId,
  ShiftSlotConfigItem,
} from '../../types/dashboard';
import { FeePolicyPanel, ShiftsConfigPanel } from './FeeAndShiftsPanels';
import { MembershipPlansPanel } from './MembershipPlansPanel';
import { PlansConfigHeader } from './PlansConfigHeader';

const DEFAULT_FEE_POLICY: FeePolicyConfig = {
  securityDeposit: 1000,
  registrationFee: 250,
  gracePeriodDays: 3,
  latePenaltyPerDay: 50,
  annualDiscountPercent: 10,
  gstEnabled: true,
  gstPercent: 18,
  autoSmsReminderHours: 48,
};

interface PlansConfigViewProps {
  initialTab?: PlansConfigTabId;
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Plans, Fee Configuration & Shifts CRUD Console backed by PostgreSQL.
 */
export function PlansConfigView({
  initialTab = 'plans',
  onBack,
  onProfileClick,
  onToast,
}: PlansConfigViewProps) {
  const [activeTab, setActiveTab] = useState<PlansConfigTabId>(initialTab);
  const [branchId, setBranchId] = useState<string | undefined>(undefined);
  const [plans, setPlans] = useState<MembershipPlanConfigItem[]>([]);
  const [feePolicy, setFeePolicy] = useState<FeePolicyConfig>(DEFAULT_FEE_POLICY);
  const [ownerPin, setOwnerPin] = useState('');
  const [shifts, setShifts] = useState<ShiftSlotConfigItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Plan Modal State
  const [editingPlan, setEditingPlan] = useState<MembershipPlanConfigItem | null>(null);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planName, setPlanName] = useState('');
  const [planCategory, setPlanCategory] = useState('AC Reading Hall');
  const [planPrice, setPlanPrice] = useState('2500');
  const [planDays, setPlanDays] = useState('30');

  // Shift Modal State
  const [editingShift, setEditingShift] = useState<ShiftSlotConfigItem | null>(null);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [shiftName, setShiftName] = useState('');
  const [shiftStart, setShiftStart] = useState('06:00 AM');
  const [shiftEnd, setShiftEnd] = useState('12:00 PM');
  const [shiftCap, setShiftCap] = useState('120');

  const loadConfig = async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchOwnerOperationsConfig();
      setBranchId(data.branch.id);
      setPlans(data.plans);
      setFeePolicy(data.feePolicy);
      setShifts(data.shifts);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to load operations configuration';
      setLoadError(msg);
      onToast(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreatePlan = () => {
    setEditingPlan(null);
    setPlanName('');
    setPlanCategory('Dedicated Study Zone');
    setPlanPrice('2800');
    setPlanDays('30');
    setIsPlanModalOpen(true);
  };

  const openEditPlan = (plan: MembershipPlanConfigItem) => {
    setEditingPlan(plan);
    setPlanName(plan.name);
    setPlanCategory(plan.categoryLabel);
    setPlanPrice(String(plan.priceInr));
    setPlanDays(String(plan.durationDays));
    setIsPlanModalOpen(true);
  };

  const handleSavePlan = async () => {
    const cleanName = planName.trim();
    const numericPrice = Number(planPrice.replace(/[^0-9]/g, ''));
    const numericDays = Number(planDays.replace(/[^0-9]/g, '')) || 30;
    if (!cleanName || !numericPrice) {
      onToast('Enter plan name and valid pricing');
      return;
    }

    try {
      if (editingPlan) {
        const updated = await updateMembershipPlan(editingPlan.id, {
          name: cleanName,
          categoryLabel: planCategory.trim() || editingPlan.categoryLabel,
          priceInr: numericPrice,
          durationDays: numericDays,
        });
        setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        onToast(`Updated "${updated.name}" (₹${updated.priceInr.toLocaleString('en-IN')})`);
      } else {
        const created = await createMembershipPlan({
          branchId,
          name: cleanName,
          categoryLabel: planCategory.trim() || 'Main Branch Zone',
          priceInr: numericPrice,
          durationDays: numericDays,
        });
        setPlans((prev) => [created, ...prev]);
        onToast(`Created plan "${created.name}"`);
      }
      setIsPlanModalOpen(false);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save plan');
    }
  };

  const openCreateShift = () => {
    setEditingShift(null);
    setShiftName('');
    setShiftStart('10:00 AM');
    setShiftEnd('04:00 PM');
    setShiftCap('60');
    setIsShiftModalOpen(true);
  };

  const openEditShift = (slot: ShiftSlotConfigItem) => {
    setEditingShift(slot);
    setShiftName(slot.name);
    setShiftStart(slot.startTime);
    setShiftEnd(slot.endTime);
    setShiftCap(String(slot.maxCapacity));
    setIsShiftModalOpen(true);
  };

  const handleSaveShift = async () => {
    const cleanName = shiftName.trim();
    const cap = Number(shiftCap.replace(/[^0-9]/g, '')) || 0;
    if (!cleanName) {
      onToast('Enter shift slot title');
      return;
    }
    try {
      if (editingShift) {
        const updated = await updateShiftSlot(editingShift.id, {
          name: cleanName,
          startTime: shiftStart.trim() || editingShift.startTime,
          endTime: shiftEnd.trim() || editingShift.endTime,
          maxCapacity: cap,
        });
        setShifts((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        onToast(`Updated "${updated.name}" (${updated.startTime} – ${updated.endTime})`);
      } else {
        const created = await createShiftSlot({
          branchId,
          name: cleanName,
          startTime: shiftStart.trim() || '10:00 AM',
          endTime: shiftEnd.trim() || '04:00 PM',
          maxCapacity: cap || 60,
        });
        setShifts((prev) => [...prev, created]);
        onToast(`Added shift slot "${created.name}"`);
      }
      setIsShiftModalOpen(false);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save shift slot');
    }
  };

  const handleSaveFeePolicy = async () => {
    if (!/^\d{4}$/.test(ownerPin.trim())) {
      onToast('Enter valid 4-digit Owner PIN (e.g. 1234) to authorize fee rules');
      return;
    }
    try {
      const updated = await saveFeePolicyConfig(
        { ...feePolicy, branchId },
        ownerPin.trim(),
      );
      setFeePolicy(updated);
      setOwnerPin('');
      onToast('Fee rules, deposits & GST settings saved to PostgreSQL');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'PIN verification or save failed');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <PlansConfigHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onBack={onBack}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-[16px] border border-[#EAECF0] bg-white p-10 text-[13px] font-medium text-[#667085]">
            <Loader2 className="h-4.5 w-4.5 animate-spin text-[#2684E8]" />
            <span>Loading plans, fee policy &amp; shift windows...</span>
          </div>
        ) : loadError ? (
          <div className="rounded-[16px] border border-[#FDA29B] bg-[#FEF3F2] p-5 text-center">
            <AlertCircle className="mx-auto h-6 w-6 text-[#B42318]" />
            <p className="mt-2 text-[13px] font-semibold text-[#B42318]">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadConfig()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[12px] font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'plans' && (
              <MembershipPlansPanel
                plans={plans}
                onTogglePlan={(id) => {
                  const target = plans.find((p) => p.id === id);
                  if (!target) return;
                  void updateMembershipPlan(id, { isActive: !target.isActive })
                    .then((updated) => {
                      setPlans((prev) =>
                        prev.map((p) => (p.id === updated.id ? updated : p)),
                      );
                      onToast(
                        `${updated.name} ${updated.isActive ? 'activated' : 'paused'}`,
                      );
                    })
                    .catch((err) =>
                      onToast(err instanceof Error ? err.message : 'Update failed'),
                    );
                }}
                onEditPlan={openEditPlan}
                onOpenNewPlan={openCreatePlan}
              />
            )}

            {activeTab === 'fees' && (
              <FeePolicyPanel
                policy={feePolicy}
                ownerPin={ownerPin}
                onChangePolicy={setFeePolicy}
                onChangePin={setOwnerPin}
                onSavePolicy={() => void handleSaveFeePolicy()}
              />
            )}

            {activeTab === 'shifts' && (
              <ShiftsConfigPanel
                shifts={shifts}
                onToggleShift={(id) => {
                  const target = shifts.find((s) => s.id === id);
                  if (!target) return;
                  void updateShiftSlot(id, { isActive: !target.isActive })
                    .then((updated) => {
                      setShifts((prev) =>
                        prev.map((s) => (s.id === updated.id ? updated : s)),
                      );
                      onToast(
                        `${updated.name} ${updated.isActive ? 'enabled' : 'disabled'}`,
                      );
                    })
                    .catch((err) =>
                      onToast(err instanceof Error ? err.message : 'Update failed'),
                    );
                }}
                onEditShift={openEditShift}
                onOpenNewShift={openCreateShift}
              />
            )}
          </>
        )}
      </main>

      {/* Add / Edit Plan Modal */}
      {isPlanModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setIsPlanModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  MEMBERSHIP PLAN STUDIO
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  {editingPlan ? 'Edit Membership Plan' : 'Create Membership Plan'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Plan Name
                </label>
                <input
                  type="text"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="e.g. Weekend Exam Saver Pass"
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Hall / Category Label
                </label>
                <input
                  type="text"
                  value={planCategory}
                  onChange={(e) => setPlanCategory(e.target.value)}
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Cycle (Days)
                  </label>
                  <input
                    type="number"
                    value={planDays}
                    onChange={(e) => setPlanDays(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSavePlan()}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Shift Modal */}
      {isShiftModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setIsShiftModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  SHIFT WINDOW EDITOR
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  {editingShift ? 'Edit Shift Timing' : 'Create Shift Slot'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsShiftModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Shift Title
                </label>
                <input
                  type="text"
                  value={shiftName}
                  onChange={(e) => setShiftName(e.target.value)}
                  placeholder="e.g. Early Bird UPSC Slot"
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Start Time
                  </label>
                  <input
                    type="text"
                    value={shiftStart}
                    onChange={(e) => setShiftStart(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    End Time
                  </label>
                  <input
                    type="text"
                    value={shiftEnd}
                    onChange={(e) => setShiftEnd(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Seat Cap
                </label>
                <input
                  type="number"
                  value={shiftCap}
                  onChange={(e) => setShiftCap(e.target.value)}
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setIsShiftModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSaveShift()}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Shift
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
