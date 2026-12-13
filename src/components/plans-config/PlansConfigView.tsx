import { useState } from 'react';
import { X } from 'lucide-react';
import {
  INITIAL_FEE_POLICY,
  INITIAL_MEMBERSHIP_PLANS,
  INITIAL_SHIFT_SLOTS,
} from '../../data/mockPlansConfig';
import type {
  FeePolicyConfig,
  MembershipPlanConfigItem,
  PlansConfigTabId,
  ShiftSlotConfigItem,
} from '../../types/dashboard';
import { FeePolicyPanel, ShiftsConfigPanel } from './FeeAndShiftsPanels';
import { MembershipPlansPanel } from './MembershipPlansPanel';
import { PlansConfigHeader } from './PlansConfigHeader';

interface PlansConfigViewProps {
  initialTab?: PlansConfigTabId;
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Plans, Fee Configuration & Shifts CRUD Console.
 */
export function PlansConfigView({
  initialTab = 'plans',
  onBack,
  onProfileClick,
  onToast,
}: PlansConfigViewProps) {
  const [activeTab, setActiveTab] = useState<PlansConfigTabId>(initialTab);
  const [plans, setPlans] = useState<MembershipPlanConfigItem[]>(
    INITIAL_MEMBERSHIP_PLANS,
  );
  const [feePolicy, setFeePolicy] = useState<FeePolicyConfig>(INITIAL_FEE_POLICY);
  const [ownerPin, setOwnerPin] = useState('');
  const [shifts, setShifts] = useState<ShiftSlotConfigItem[]>(INITIAL_SHIFT_SLOTS);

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

  const handleSavePlan = () => {
    const cleanName = planName.trim();
    const numericPrice = Number(planPrice.replace(/[^0-9]/g, ''));
    const numericDays = Number(planDays.replace(/[^0-9]/g, '')) || 30;
    if (!cleanName || !numericPrice) {
      onToast('Enter plan name and valid pricing');
      return;
    }

    if (editingPlan) {
      setPlans((prev) =>
        prev.map((p) =>
          p.id === editingPlan.id
            ? {
                ...p,
                name: cleanName,
                categoryLabel: planCategory.trim() || p.categoryLabel,
                priceInr: numericPrice,
                durationDays: numericDays,
              }
            : p,
        ),
      );
      onToast(`Updated "${cleanName}" (₹${numericPrice.toLocaleString('en-IN')})`);
    } else {
      const created: MembershipPlanConfigItem = {
        id: `plan-${Date.now()}`,
        name: cleanName,
        categoryLabel: planCategory.trim() || 'Main Branch Zone',
        priceInr: numericPrice,
        durationDays: numericDays,
        activeMembers: 0,
        isActive: true,
        amenities: ['Wi-Fi 6 Access', 'Power Socket'],
      };
      setPlans((prev) => [created, ...prev]);
      onToast(`Created plan "${cleanName}"`);
    }
    setIsPlanModalOpen(false);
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

  const handleSaveShift = () => {
    const cleanName = shiftName.trim();
    const cap = Number(shiftCap.replace(/[^0-9]/g, '')) || 0;
    if (!cleanName) {
      onToast('Enter shift slot title');
      return;
    }
    if (editingShift) {
      setShifts((prev) =>
        prev.map((s) =>
          s.id === editingShift.id
            ? {
                ...s,
                name: cleanName,
                startTime: shiftStart.trim() || s.startTime,
                endTime: shiftEnd.trim() || s.endTime,
                maxCapacity: cap,
              }
            : s,
        ),
      );
      onToast(`Updated "${cleanName}" (${shiftStart} – ${shiftEnd})`);
    } else {
      const created: ShiftSlotConfigItem = {
        id: `slot-${Date.now()}`,
        name: cleanName,
        startTime: shiftStart.trim() || '10:00 AM',
        endTime: shiftEnd.trim() || '04:00 PM',
        maxCapacity: cap || 60,
        enrolledCount: 0,
        leadStaff: 'Front Desk Staff',
        isActive: true,
      };
      setShifts((prev) => [...prev, created]);
      onToast(`Added shift slot "${cleanName}"`);
    }
    setIsShiftModalOpen(false);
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
        {activeTab === 'plans' && (
          <MembershipPlansPanel
            plans={plans}
            onTogglePlan={(id) => {
              setPlans((prev) =>
                prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p)),
              );
              onToast('Updated plan availability status');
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
            onSavePolicy={() => {
              if (ownerPin.trim().length < 4) {
                onToast('Enter 4-digit Owner PIN to authorize fee rules');
                return;
              }
              setOwnerPin('');
              onToast('Fee rules, deposits & GST settings updated and signed');
            }}
          />
        )}

        {activeTab === 'shifts' && (
          <ShiftsConfigPanel
            shifts={shifts}
            onToggleShift={(id) => {
              setShifts((prev) =>
                prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)),
              );
              onToast('Updated shift status');
            }}
            onEditShift={openEditShift}
            onOpenNewShift={openCreateShift}
          />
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
                onClick={handleSavePlan}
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
                onClick={handleSaveShift}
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
