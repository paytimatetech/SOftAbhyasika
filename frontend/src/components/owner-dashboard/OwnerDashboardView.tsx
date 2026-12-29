import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, BarChart3, Plus, X } from 'lucide-react';
import {
  createOwnerExpense,
  decideOwnerApprovalRequest,
  fetchOwnerDashboardOverview,
} from '../../services/ownerApi';
import type {
  BranchSummaryItem,
  NavTabId,
  OwnerApprovalItem,
  OwnerKpiMetric,
  OwnerWeeklyIntakeItem,
  StaffOnDutyItem,
} from '../../types/dashboard';
import { BranchPerformanceSection } from './BranchPerformanceSection';
import { OwnerApprovalsAndStaff } from './OwnerApprovalsAndStaff';
import { OwnerCommandGrid } from './OwnerCommandGrid';
import { OwnerDashboardHeader } from './OwnerDashboardHeader';
import { OwnerKpiGrid } from './OwnerKpiGrid';
import { OwnerRevenueChartCard } from './OwnerRevenueChartCard';

interface OwnerDashboardViewProps {
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onNavigate: (tab: NavTabId) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive AMS Owner Dashboard (Executive HQ & Multi-Branch Overview).
 */
export function OwnerDashboardView({
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
  onNavigate,
  onToast,
}: OwnerDashboardViewProps) {
  const [selectedBranch, setSelectedBranch] = useState('My Center');
  const [kpis, setKpis] = useState<OwnerKpiMetric[]>([]);
  const [branchSummaries, setBranchSummaries] = useState<BranchSummaryItem[]>([]);
  const [approvals, setApprovals] = useState<OwnerApprovalItem[]>([]);
  const [activeStaff, setActiveStaff] = useState<StaffOnDutyItem[]>([]);
  const [weeklyData, setWeeklyData] = useState<OwnerWeeklyIntakeItem[]>([]);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('1200');
  const [extraExpense, setExtraExpense] = useState(0);

  const loadDashboard = async () => {
    try {
      const data = await fetchOwnerDashboardOverview();
      setKpis(data.kpis);
      setBranchSummaries(data.branchSummaries);
      if (data.branchSummaries.length > 0) {
        setSelectedBranch(data.branchSummaries[0].name);
      }
      setApprovals(data.approvals);
      setActiveStaff(data.activeStaff);
      setWeeklyData(data.weeklyData);
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Unable to load Owner HQ metrics',
      );
    }
  };

  useEffect(() => {
    void loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleKpis = useMemo(() => {
    if (extraExpense > 0) {
      return kpis.map((k) =>
        k.id === 'kpi-rev'
          ? {
              ...k,
              subtitle: `Net after ₹${extraExpense.toLocaleString('en-IN')} logged expense`,
            }
          : k,
      );
    }
    return kpis;
  }, [kpis, extraExpense]);

  const handleApprove = async (item: OwnerApprovalItem) => {
    try {
      await decideOwnerApprovalRequest(item.id, 'APPROVED');
      setApprovals((prev) => prev.filter((a) => a.id !== item.id));
      onToast(`${item.code} approved & recorded in PostgreSQL Audit Trail`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Approval update failed');
    }
  };

  const handleDecline = async (item: OwnerApprovalItem) => {
    try {
      await decideOwnerApprovalRequest(item.id, 'REJECTED');
      setApprovals((prev) => prev.filter((a) => a.id !== item.id));
      onToast(`${item.code} declined and logged to branch lead`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Decline update failed');
    }
  };

  const handleSaveExpense = async () => {
    const amt = Number(expenseAmount.replace(/[^0-9]/g, ''));
    if (!expenseTitle.trim() || !amt || amt <= 0) {
      onToast('Enter expense description and valid amount');
      return;
    }
    try {
      await createOwnerExpense({
        title: expenseTitle.trim(),
        vendorName: 'Owner Petty Cash',
        category: 'supplies',
        branchName: branchSummaries[0]?.name ?? selectedBranch,
        amountInr: amt,
        paymentMode: 'UPI',
        status: 'paid',
      });
      setExtraExpense((prev) => prev + amt);
      onToast(`Logged ₹${amt.toLocaleString('en-IN')} expense (${expenseTitle.trim()})`);
      setExpenseTitle('');
      setExpenseModalOpen(false);
      void loadDashboard();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to log expense');
    }
  };

  const branchOptions = useMemo(
    () =>
      branchSummaries.length > 0
        ? branchSummaries.map((b) => b.name)
        : [selectedBranch],
    [branchSummaries, selectedBranch],
  );

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      <OwnerDashboardHeader
        selectedBranch={selectedBranch}
        branchOptions={branchOptions}
        onBranchChange={(b) => {
          setSelectedBranch(b);
          onToast(`Filtered Owner Dashboard to ${b}`);
        }}
        unreadNotifications={unreadNotifications}
        notificationsOpen={notificationsOpen}
        onNotificationClick={onNotificationClick}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {/* Greeting + Executive Actions Row */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#101828] sm:text-[22px]">
              Good morning, Tejas
            </h2>
            <p className="mt-0.5 text-[12px] text-[#667085] sm:text-[13px]">
              Branch revenue, occupancy &amp; staff operations overview.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:bg-[#F2F4F7]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-[#667085]" />
              <span>Staff Desk</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:bg-[#F2F4F7]"
            >
              <BarChart3 className="h-3.5 w-3.5 text-[#2684E8]" />
              <span>Reports</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('branches')}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:bg-[#F2F4F7]"
            >
              <span>Branches</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('expenses')}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-white px-3 py-2 text-[11.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:bg-[#F2F4F7]"
            >
              <span>Expenses</span>
            </button>

            <button
              type="button"
              onClick={() => setExpenseModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[11.5px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Expense</span>
            </button>
          </div>
        </section>

        {/* Executive KPI Grid */}
        <OwnerKpiGrid metrics={visibleKpis} onNavigate={onNavigate} />

        {/* Multi-Branch Performance Row */}
        <BranchPerformanceSection
          branches={branchSummaries}
          selectedBranchFilter={selectedBranch}
          onSelectBranch={(b) => {
            setSelectedBranch(b);
            onToast(`Viewing metrics for ${b}`);
          }}
        />

        {/* Responsive 12-Col Analytics + Command + Approvals Body */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-7">
            <OwnerRevenueChartCard
              weeklyData={weeklyData}
              onOpenLedger={() => onNavigate('owner-fees')}
            />
            <OwnerCommandGrid onNavigate={onNavigate} />
          </div>

          <div className="lg:col-span-5">
            <OwnerApprovalsAndStaff
              approvals={approvals}
              onApprove={(it) => void handleApprove(it)}
              onReject={(it) => void handleDecline(it)}
              staffList={activeStaff}
              onManageStaff={() => onNavigate('staff-management')}
            />
          </div>
        </div>
      </main>

      {/* Quick Owner Expense Modal */}
      {expenseModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setExpenseModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  OWNER PETTY CASH &amp; OPS
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Record Branch Expense
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setExpenseModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Expense Description
                </label>
                <input
                  type="text"
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                  placeholder="e.g. Water Dispenser Filter Service"
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Amount (₹)
                </label>
                <input
                  type="text"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setExpenseModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveExpense}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
