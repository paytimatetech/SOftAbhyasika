import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw, Search, X } from 'lucide-react';
import {
  createOwnerExpense,
  fetchOwnerExpenses,
  markOwnerExpensePaid,
} from '../../services/ownerApi';
import type { ExpenseCategoryId, OwnerExpenseRecord } from '../../types/dashboard';
import {
  ExpenseCategoryBreakdown,
  ExpenseSummaryGrid,
  ExpenseVoucherCard,
} from './ExpenseComponents';
import { ExpensesHeader } from './ExpensesHeader';

interface ExpensesViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Expenses & Vendor Payouts Ledger backed by PostgreSQL.
 */
export function ExpensesView({
  onBack,
  onProfileClick,
  onToast,
}: ExpensesViewProps) {
  const [expenses, setExpenses] = useState<OwnerExpenseRecord[]>([]);
  const [branchOptions, setBranchOptions] = useState<string[]>(['All Branches']);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [branchFilter, setBranchFilter] = useState('All Branches');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'due'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Expense Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [vendor, setVendor] = useState('');
  const [category, setCategory] = useState<ExpenseCategoryId>('utilities');
  const [branch, setBranch] = useState('All Branches');
  const [amount, setAmount] = useState('2400');
  const [paymentMode, setPaymentMode] =
    useState<OwnerExpenseRecord['paymentMode']>('UPI');
  const [status, setStatus] = useState<'paid' | 'due'>('paid');

  const loadExpenses = async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchOwnerExpenses();
      setExpenses(data.expenses);
      setBranchOptions(data.branches);
      if (data.branches.length > 0) {
        const defaultBranch =
          data.branches.length > 1 ? data.branches[1] : data.branches[0];
        setBranch(defaultBranch);
        setBranchFilter(data.branches.length === 1 ? data.branches[0] : 'All Branches');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to load expense vouchers';
      setLoadError(msg);
      onToast(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadExpenses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stats = useMemo(() => {
    const totalOpex = expenses.reduce((sum, e) => sum + e.amountInr, 0);
    const dueList = expenses.filter((e) => e.status === 'due');
    const dueAmount = dueList.reduce((sum, e) => sum + e.amountInr, 0);
    return {
      totalOpex,
      dueAmount,
      paidCount: expenses.length - dueList.length,
      dueCount: dueList.length,
    };
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((e) => {
      if (branchFilter !== 'All Branches' && e.branchName !== branchFilter) {
        return false;
      }
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.vendorName.toLowerCase().includes(q) ||
        e.voucherCode.toLowerCase().includes(q)
      );
    });
  }, [expenses, branchFilter, statusFilter, searchQuery]);

  const handleSaveExpense = async () => {
    const cleanTitle = title.trim();
    const numeric = Number(amount.replace(/[^0-9]/g, ''));
    if (!cleanTitle || !numeric) {
      onToast('Enter bill description and valid ₹ amount');
      return;
    }

    setIsSaving(true);
    try {
      const created = await createOwnerExpense({
        title: cleanTitle,
        vendorName: vendor.trim() || 'Local Service Vendor',
        category,
        branchName: branch,
        amountInr: numeric,
        paymentMode,
        status,
      });

      setExpenses((prev) => [created, ...prev]);
      setTitle('');
      setVendor('');
      setAmount('2400');
      setAddModalOpen(false);
      onToast(`Logged ${created.voucherCode} (₹${numeric.toLocaleString('en-IN')})`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to log expense');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkPaid = async (item: OwnerExpenseRecord) => {
    try {
      const updated = await markOwnerExpensePaid(item.id);
      setExpenses((prev) =>
        prev.map((e) => (e.id === updated.id ? updated : e)),
      );
      onToast(`Settled ${updated.voucherCode} (₹${updated.amountInr.toLocaleString('en-IN')})`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to settle bill');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <ExpensesHeader
        onBack={onBack}
        onOpenAddModal={() => setAddModalOpen(true)}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        <ExpenseSummaryGrid
          totalOpex={stats.totalOpex}
          dueAmount={stats.dueAmount}
          paidCount={stats.paidCount}
          dueCount={stats.dueCount}
        />

        {/* Search + Branch & Status Filters */}
        <section className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vendor, bill title or voucher ID..."
                className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-white pl-10 pr-4 text-[13px] text-[#101828] placeholder:text-[#98A2B3] focus:border-[#2684E8] focus:outline-none"
              />
            </div>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              aria-label="Filter by Branch"
              className="h-[42px] rounded-[12px] border border-[#EAECF0] bg-white px-3 text-[12.5px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
            >
              {branchOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {(
              [
                { id: 'all', label: `All Bills (${expenses.length})` },
                { id: 'due', label: `Pending (${stats.dueCount})` },
                { id: 'paid', label: `Paid (${stats.paidCount})` },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`rounded-full border px-3.5 py-1 text-[11.5px] font-semibold transition-colors ${
                  statusFilter === chip.id
                    ? 'border-[#101828] bg-[#101828] text-white'
                    : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F2F4F7]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </section>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-[16px] border border-[#EAECF0] bg-white p-10 text-[13px] font-medium text-[#667085]">
            <Loader2 className="h-4.5 w-4.5 animate-spin text-[#2684E8]" />
            <span>Loading PostgreSQL expense ledger...</span>
          </div>
        ) : loadError ? (
          <div className="rounded-[16px] border border-[#FDA29B] bg-[#FEF3F2] p-5 text-center">
            <AlertCircle className="mx-auto h-6 w-6 text-[#B42318]" />
            <p className="mt-2 text-[13px] font-semibold text-[#B42318]">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadExpenses()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[12px] font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            <div className="space-y-3 lg:col-span-7">
              {filteredExpenses.map((item) => (
                <ExpenseVoucherCard
                  key={item.id}
                  item={item}
                  onMarkPaid={(it) => void handleMarkPaid(it)}
                />
              ))}
            </div>

            <div className="lg:col-span-5">
              <ExpenseCategoryBreakdown expenses={expenses} />
            </div>
          </div>
        )}
      </main>

      {/* Log Expense Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  OPEX VOUCHER ENTRY
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Record Branch Expense
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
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
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. UPS Battery Servicing"
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Vendor
                  </label>
                  <input
                    type="text"
                    value={vendor}
                    onChange={(e) => setVendor(e.target.value)}
                    placeholder="Vendor name"
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseCategoryId)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    <option value="utilities">Electricity &amp; AC</option>
                    <option value="rent">Rent &amp; Lease</option>
                    <option value="payroll">Staff Payroll</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="supplies">Pantry &amp; Supplies</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Branch
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    {branchOptions.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Payment Mode
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) =>
                      setPaymentMode(
                        e.target.value as OwnerExpenseRecord['paymentMode'],
                      )
                    }
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    <option value="UPI">UPI</option>
                    <option value="NEFT">NEFT</option>
                    <option value="Cash">Cash</option>
                    <option value="Auto-Debit">Auto-Debit</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Payment Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'paid' | 'due')}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    <option value="paid">Paid Immediately</option>
                    <option value="due">Pending Bill</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveExpense()}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939] disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : 'Save Voucher'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
