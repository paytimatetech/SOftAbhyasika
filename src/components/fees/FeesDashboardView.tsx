import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Plus, Receipt, User, X } from 'lucide-react';
import {
  collectStaffFeeApi,
  fetchStaffFees,
  type StaffFeesResponse,
} from '../../services/staffApi';
import type { PaymentFilterTabId, StudentPaymentRecord } from '../../types/dashboard';
import { NotificationIcon } from '../NotificationIcon';
import { ComplianceAuditCard } from './ComplianceAuditCard';
import { PaymentFilterChip, PaymentSearchBar } from './PaymentFilterChips';
import { PaymentReconciliationCard } from './PaymentReconciliationCard';
import { PaymentSummaryCard } from './PaymentSummaryCard';
import { StudentPaymentCard } from './StudentPaymentCard';

interface FeesDashboardViewProps {
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onPaymentRecorded?: (studentName: string, amount: number, method: string) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Fees & Dues Management dashboard (Screen 07).
 */
export function FeesDashboardView({
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
  onPaymentRecorded,
  onToast,
}: FeesDashboardViewProps) {
  const [records, setRecords] = useState<StudentPaymentRecord[]>([]);
  const [summary, setSummary] = useState<StaffFeesResponse['summary']>({
    outstandingInr: 0,
    pendingStudents: 0,
    overdueInr: 0,
    overdueCount: 0,
    partialInr: 0,
    partialCount: 0,
    todayInr: 0,
    todayReceiptsCount: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<PaymentFilterTabId>('all');
  const [isSyncing, setIsSyncing] = useState(false);

  const [paymentModalRecord, setPaymentModalRecord] = useState<StudentPaymentRecord | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash'>('UPI');
  const [paymentAmountInput, setPaymentAmountInput] = useState('');
  const [receiptPreviewRecord, setReceiptPreviewRecord] = useState<StudentPaymentRecord | null>(
    null,
  );

  const loadFees = useCallback(async () => {
    try {
      const data = await fetchStaffFees();
      setRecords(data.records);
      setSummary(data.summary);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load fees ledger');
    }
  }, [onToast]);

  useEffect(() => {
    void loadFees();
  }, [loadFees]);

  const filterTabs = useMemo(
    () => [
      { id: 'all' as const, label: 'All', count: records.length },
      { id: 'pending' as const, label: 'Pending', count: records.filter((r) => r.status === 'pending').length },
      { id: 'partial' as const, label: 'Partial', count: records.filter((r) => r.status === 'partial').length },
      { id: 'overdue' as const, label: 'Overdue', count: records.filter((r) => r.status === 'overdue').length },
      { id: 'paid' as const, label: 'Paid', count: records.filter((r) => r.status === 'paid').length },
    ],
    [records],
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (activeFilter !== 'all' && rec.status !== activeFilter) return false;
      if (!q) return true;
      return (
        rec.name.toLowerCase().includes(q) ||
        rec.studentId.toLowerCase().includes(q) ||
        rec.seat.toLowerCase().includes(q) ||
        rec.invoiceNumber.toLowerCase().includes(q)
      );
    });
  }, [records, activeFilter, searchQuery]);

  const openRecordPayModal = (record: StudentPaymentRecord) => {
    setPaymentModalRecord(record);
    setPaymentAmountInput(String(record.balanceAmount || 1500));
  };

  const handleConfirmPayment = async () => {
    const target = paymentModalRecord ?? records.find((r) => r.status !== 'paid');
    if (!target) {
      setPaymentModalRecord(null);
      return;
    }

    const amount = Math.max(10, Number(paymentAmountInput) || target.balanceAmount);
    try {
      const res = await collectStaffFeeApi({
        invoiceId: target.id,
        amount,
        method: paymentMethod,
      });
      await loadFees();
      setPaymentModalRecord(null);
      onPaymentRecorded?.(res.studentName, res.amount, paymentMethod);
      onToast(
        `Recorded ₹${res.amount.toLocaleString('en-IN')} (${paymentMethod}) • ${res.receiptNumber}`,
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to record payment');
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    await loadFees();
    setIsSyncing(false);
    onToast('Digital ledger reconciled with PostgreSQL');
  };

  return (
    <div className="flex w-full flex-col">
      {/* 2. White Application Header */}
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
              <Building2 className="h-5 w-5" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase leading-[12px] tracking-[0.06em] text-[#2684E8]">
                OPERATIONAL OPS
              </p>
              <h1 className="truncate text-[17px] font-semibold leading-[22px] tracking-[-0.015em] text-[#101828] md:text-[19px]">
                Fees And Dues
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <NotificationIcon
              unreadCount={unreadNotifications}
              hasUnread={unreadNotifications > 0}
              onClick={onNotificationClick}
              isActive={notificationsOpen}
            />
            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Staff profile"
              className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <User className="h-[19px] w-[19px]" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:space-y-5 md:px-6 md:pt-5 lg:px-8">
        {/* 3. Page Heading + Full-Width Primary Button */}
        <section
          aria-label="Fees and Dues Heading"
          className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
        >
          <div>
            <h2 className="text-[20px] font-semibold leading-[26px] tracking-[-0.02em] text-[#101828] md:text-[24px]">
              Fees &amp; Dues
            </h2>
            <p className="mt-0.5 text-[12.5px] leading-[18px] text-[#667085] md:text-[13.5px]">
              Track student payments and outstanding balances across active shifts.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const firstPending = records.find((r) => r.status !== 'paid') ?? records[0];
              openRecordPayModal(firstPending);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#101828] px-4 py-3 text-[13.5px] font-semibold text-white shadow-[0_3px_10px_rgba(16,24,40,0.18)] transition-colors hover:bg-[#1D2939] active:scale-[0.99] lg:w-auto lg:min-w-[210px]"
          >
            <Receipt className="h-4 w-4" strokeWidth={1.9} />
            <Plus className="h-4 w-4 -ml-1" strokeWidth={2.25} />
            <span>Record Payment</span>
          </button>
        </section>

        {/* 4. Payment Reconciliation Status */}
        <PaymentReconciliationCard isSyncing={isSyncing} onSync={handleSync} />

        {/* 5. Payment Summary Statistics (2x2 on mobile/tablet, 4-col on wide desktop) */}
        <section
          aria-label="Payment Summary Statistics"
          className="grid grid-cols-2 gap-3 xl:grid-cols-4"
        >
          <PaymentSummaryCard
            label="OUTSTANDING"
            amount={`₹${summary.outstandingInr.toLocaleString('en-IN')}`}
            description={`${summary.pendingStudents} students pending.`}
            tone="neutral"
          />
          <PaymentSummaryCard
            label="OVERDUE"
            amount={`₹${summary.overdueInr.toLocaleString('en-IN')}`}
            description={`${summary.overdueCount} invoices past due.`}
            tone="danger"
          />
          <PaymentSummaryCard
            label="PARTIAL"
            amount={`₹${summary.partialInr.toLocaleString('en-IN')}`}
            description={`${String(summary.partialCount).padStart(2, '0')} invoices balance.`}
            tone="warning"
          />
          <PaymentSummaryCard
            label="TODAY"
            amount={`₹${summary.todayInr.toLocaleString('en-IN')}`}
            description={`${summary.todayReceiptsCount} shift receipts.`}
            tone="success"
          />
        </section>

        {/* 6. Search and Filter */}
        <section
          aria-label="Search and Filter Payments"
          className="space-y-3 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:space-y-0"
        >
          <div className="w-full lg:max-w-[400px]">
            <PaymentSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onFilterClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
                onToast(`Showing all ${records.length} active billing records`);
              }}
            />
          </div>

          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:px-0 md:pb-0">
            {filterTabs.map((tab) => (
              <PaymentFilterChip
                key={tab.id}
                label={`${tab.label} (${tab.count})`}
                selected={activeFilter === tab.id}
                onClick={() => setActiveFilter(tab.id)}
              />
            ))}
          </div>
        </section>

        {/* 7 & 8. Student Payment Records */}
        <section aria-label="Student Payment Records">
          {filteredRecords.length > 0 ? (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
              {filteredRecords.map((record) => (
                <StudentPaymentCard
                  key={record.id}
                  record={record}
                  onRecordPay={openRecordPayModal}
                  onSecondaryAction={(rec) => {
                    if (rec.secondaryAction === 'whatsapp') {
                      onToast(`WhatsApp payment reminder sent to ${rec.name}`);
                    } else if (rec.secondaryAction === 'urgent-ping') {
                      onToast(`Urgent overdue ping sent to ${rec.name} (${rec.invoiceNumber})`);
                    } else if (rec.secondaryAction === 'share-link') {
                      onToast(`UPI payment link copied for ${rec.name}`);
                    } else {
                      setReceiptPreviewRecord(rec);
                    }
                  }}
                  onReceiptClick={(rec) => setReceiptPreviewRecord(rec)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center">
              <p className="text-[14px] font-semibold text-[#101828]">
                No invoices match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSearchQuery('');
                }}
                className="mt-3 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white"
              >
                Show All Invoices
              </button>
            </div>
          )}
        </section>

        {/* 9. Compliance & Audit Section */}
        <ComplianceAuditCard />
      </main>

      {/* Record Payment Sheet */}
      {paymentModalRecord && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setPaymentModalRecord(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  Record Payment • {paymentModalRecord.name}
                </h3>
                <p className="text-[12px] text-[#667085]">
                  {paymentModalRecord.invoiceNumber} • Seat {paymentModalRecord.seat}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalRecord(null)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#344054]">
                  Amount Received (₹)
                </label>
                <input
                  type="number"
                  value={paymentAmountInput}
                  onChange={(e) => setPaymentAmountInput(e.target.value)}
                  className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[13.5px] font-semibold tabular-nums text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#344054]">
                  Payment Mode
                </label>
                <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] p-1">
                  {(['UPI', 'Cash'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMethod(mode)}
                      className={`rounded-[8px] py-1.5 text-[12.5px] font-semibold transition-all ${
                        paymentMethod === mode
                          ? 'bg-[#101828] text-white'
                          : 'text-[#475467] hover:text-[#101828]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleConfirmPayment}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Confirm &amp; Issue Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice / Tax Receipt Modal */}
      {receiptPreviewRecord && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setReceiptPreviewRecord(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  {receiptPreviewRecord.receiptNumber ?? receiptPreviewRecord.invoiceNumber}
                </h3>
                <p className="text-[12px] text-[#667085]">
                  {receiptPreviewRecord.name} ({receiptPreviewRecord.studentId})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptPreviewRecord(null)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">Invoice Amount</span>
                <span className="font-semibold tabular-nums text-[#101828]">
                  ₹{receiptPreviewRecord.invoiceAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Received</span>
                <span className="font-semibold tabular-nums text-[#12B76A]">
                  ₹{receiptPreviewRecord.receivedAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Remaining Balance</span>
                <span className="font-semibold tabular-nums text-[#101828]">
                  ₹{receiptPreviewRecord.balanceAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReceiptPreviewRecord(null)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
