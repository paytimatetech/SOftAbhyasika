import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Printer,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import {
  CASHFLOW_FILTER_TABS,
  CASHFLOW_SUMMARY_CARDS,
  INITIAL_CASHFLOW_RECORDS,
  SEVEN_DAY_INTAKE_DATA,
} from '../../data/mockCollections';
import type {
  CashflowFilterTabId,
  CashflowLedgerRecord,
  ConsoleViewStateMode,
} from '../../types/dashboard';
import { CashflowHeader, MonthSelector } from './CashflowHeader';
import { ConsoleViewStatePanel } from './ConsoleViewStatePanel';
import { FinancialSummaryCard } from './FinancialSummaryCard';
import {
  LedgerFilterRow,
  RecordPaymentButton,
  StudentSearchField,
} from './LedgerFilterControls';
import { LedgerPaymentCard } from './LedgerPaymentCard';
import { SevenDayIntakeChart } from './SevenDayIntakeChart';

interface CashflowLedgerViewProps {
  onProfileClick: () => void;
  onPaymentRecorded?: (studentName: string, amount: number, method: 'Cash' | 'UPI') => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Fees & Collections / Cashflow & Dues Ledger view.
 */
export function CashflowLedgerView({
  onProfileClick,
  onPaymentRecorded,
  onToast,
}: CashflowLedgerViewProps) {
  const [selectedMonth, setSelectedMonth] = useState('Oct 2026');
  const [records, setRecords] = useState<CashflowLedgerRecord[]>(INITIAL_CASHFLOW_RECORDS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<CashflowFilterTabId>('all');
  const [consoleMode, setConsoleMode] = useState<ConsoleViewStateMode>('active');

  const [collectTarget, setCollectTarget] = useState<CashflowLedgerRecord | null>(null);
  const [isNewRecordOpen, setIsNewRecordOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash'>('UPI');
  const [customStudentName, setCustomStudentName] = useState('');
  const [customDesk, setCustomDesk] = useState('A-09');
  const [customAmount, setCustomAmount] = useState('2500');

  const [receiptRecord, setReceiptRecord] = useState<CashflowLedgerRecord | null>(null);
  const [ledgerRecord, setLedgerRecord] = useState<CashflowLedgerRecord | null>(null);

  const [collectedDelta, setCollectedDelta] = useState(0);
  const [receiptDelta, setReceiptDelta] = useState(0);

  const summaryCards = useMemo(() => {
    const baseCollected = 128450 + collectedDelta;
    const baseOutstanding = Math.max(0, 28400 - collectedDelta);
    const baseReceipts = 64 + receiptDelta;
    const overdueCount = records.filter((r) => r.status === 'overdue').length + 6;

    return CASHFLOW_SUMMARY_CARDS.map((card) => {
      if (card.id === 'collected') {
        return {
          ...card,
          label: `Collected (${selectedMonth.split(' ')[0]})`,
          amount: `₹${baseCollected.toLocaleString('en-IN')}`,
        };
      }
      if (card.id === 'outstanding') {
        return {
          ...card,
          amount: `₹${baseOutstanding.toLocaleString('en-IN')}`,
        };
      }
      if (card.id === 'overdue-slips') {
        return {
          ...card,
          amount: `${overdueCount} Accounts`,
        };
      }
      if (card.id === 'receipts-cut') {
        return {
          ...card,
          amount: `${baseReceipts}`,
        };
      }
      return card;
    });
  }, [collectedDelta, receiptDelta, records, selectedMonth]);

  const filterTabs = useMemo(() => {
    const pendingDelta =
      records.filter((r) => r.status === 'pending').length -
      INITIAL_CASHFLOW_RECORDS.filter((r) => r.status === 'pending').length;
    const overdueDelta =
      records.filter((r) => r.status === 'overdue').length -
      INITIAL_CASHFLOW_RECORDS.filter((r) => r.status === 'overdue').length;
    const paidDelta =
      records.filter((r) => r.status === 'paid').length -
      INITIAL_CASHFLOW_RECORDS.filter((r) => r.status === 'paid').length;

    return CASHFLOW_FILTER_TABS.map((tab) => {
      if (tab.id === 'all') {
        return { ...tab, count: tab.count + (records.length - INITIAL_CASHFLOW_RECORDS.length) };
      }
      if (tab.id === 'pending') {
        return { ...tab, count: Math.max(0, tab.count + pendingDelta) };
      }
      if (tab.id === 'overdue') {
        return { ...tab, count: Math.max(0, tab.count + overdueDelta) };
      }
      if (tab.id === 'paid') {
        return { ...tab, count: Math.max(0, tab.count + paidDelta) };
      }
      return tab;
    });
  }, [records]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return records.filter((item) => {
      if (activeFilter !== 'all' && item.status !== activeFilter) {
        return false;
      }

      if (!query) return true;

      return (
        item.studentName.toLowerCase().includes(query) ||
        item.studentId.toLowerCase().includes(query) ||
        item.desk.toLowerCase().includes(query) ||
        item.invoiceRef.toLowerCase().includes(query)
      );
    });
  }, [records, activeFilter, searchQuery]);

  const confirmCollection = () => {
    if (!collectTarget) return;

    const utrRef =
      paymentMethod === 'UPI'
        ? `UPI/${Math.floor(2170000 + Math.random() * 80000)}`
        : `CASH/${Math.floor(4100 + Math.random() * 900)}`;

    const updated: CashflowLedgerRecord = {
      ...collectTarget,
      status: 'paid',
      statusText: 'Paid (24 Oct)',
      shift: `${collectTarget.shift.split('•')[0].trim()} • Paid via ${paymentMethod}`,
      termOrDateLabel: 'Reference',
      termOrDateValue: utrRef,
      paymentMethod,
      paymentReference: utrRef,
      clearanceStatus: 'Cleared',
      signedBy: 'Cashier Desk #01',
    };

    setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setCollectedDelta((d) => d + collectTarget.invoiceAmount);
    setReceiptDelta((r) => r + 1);
    onPaymentRecorded?.(collectTarget.studentName, collectTarget.invoiceAmount, paymentMethod);
    onToast(
      `₹${collectTarget.invoiceAmount.toLocaleString('en-IN')} collected via ${paymentMethod} for ${collectTarget.studentName}`,
    );
    setCollectTarget(null);
    setReceiptRecord(updated);
  };

  const confirmCustomRecord = () => {
    const parsedAmount = Number(customAmount.replace(/[^0-9]/g, ''));
    if (!customStudentName.trim() || !parsedAmount || parsedAmount <= 0) {
      onToast('Enter student name and a valid fee amount');
      return;
    }

    const utrRef =
      paymentMethod === 'UPI'
        ? `UPI/${Math.floor(2180000 + Math.random() * 80000)}`
        : `CASH/${Math.floor(5100 + Math.random() * 900)}`;

    const newRec: CashflowLedgerRecord = {
      id: `cf-${Date.now()}`,
      studentName: customStudentName.trim(),
      desk: customDesk.trim() || 'A-09',
      studentId: `AMS-00${Math.floor(130 + Math.random() * 70)}`,
      shift: `Morning Shift • Paid via ${paymentMethod}`,
      invoiceAmount: parsedAmount,
      status: 'paid',
      statusText: 'Paid (24 Oct)',
      invoiceRef: `#AMS-INV-${Math.floor(130 + Math.random() * 60)}`,
      termOrDateLabel: 'Reference',
      termOrDateValue: utrRef,
      paymentMethod,
      paymentReference: utrRef,
      clearanceStatus: 'Cleared',
      signedBy: 'Cashier Desk #01',
    };

    setRecords((prev) => [newRec, ...prev]);
    setCollectedDelta((d) => d + parsedAmount);
    setReceiptDelta((r) => r + 1);
    onPaymentRecorded?.(newRec.studentName, parsedAmount, paymentMethod);
    onToast(
      `Receipt generated for ${newRec.studentName} (₹${parsedAmount.toLocaleString('en-IN')})`,
    );
    setCustomStudentName('');
    setIsNewRecordOpen(false);
    setReceiptRecord(newRec);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      {/* Application Header + Audited Ledger Mode Banner */}
      <CashflowHeader
        selectedMonth={selectedMonth}
        onChangeMonth={(m) => {
          setSelectedMonth(m);
          onToast(`Viewing cashflow ledger for ${m}`);
        }}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {/* Page Heading Row */}
        <section className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#2684E8]">
              PHYSICAL POS DESK
            </p>
            <h2 className="mt-0.5 text-[20px] font-semibold tracking-[-0.02em] text-[#101828] sm:text-[22px]">
              Cashflow &amp; Dues Ledger
            </h2>
          </div>

          <MonthSelector
            selectedMonth={selectedMonth}
            onChangeMonth={(m) => {
              setSelectedMonth(m);
              onToast(`Switched ledger period to ${m}`);
            }}
          />
        </section>

        {/* Financial Summary Grid + 7-Day Intake Trend */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
          <section
            aria-label="Financial Summary Cards"
            className="grid grid-cols-2 gap-3 lg:col-span-5"
          >
            {summaryCards.map((card) => (
              <FinancialSummaryCard key={card.id} item={card} />
            ))}
          </section>

          <div className="lg:col-span-7">
            <SevenDayIntakeChart bars={SEVEN_DAY_INTAKE_DATA} />
          </div>
        </div>

        {/* Search + Record Payment + Filter Chips */}
        <section aria-label="Search and Filter Payments" className="space-y-3">
          <div className="flex items-center gap-2.5">
            <StudentSearchField value={searchQuery} onChange={setSearchQuery} />
            <RecordPaymentButton
              onClick={() => {
                setPaymentMethod('UPI');
                setCustomAmount('2500');
                setIsNewRecordOpen(true);
              }}
            />
          </div>

          <LedgerFilterRow
            tabs={filterTabs}
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
          />
        </section>

        {/* Payment Record Cards / Skeleton / Zero Dues States */}
        {consoleMode === 'skeleton' ? (
          <section
            aria-label="Loading payment records"
            className="grid grid-cols-1 gap-3.5 md:grid-cols-2"
          >
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className="animate-pulse rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="h-4 w-32 rounded bg-[#EAECF0]" />
                    <div className="h-5 w-24 rounded-full bg-[#F2F4F7]" />
                  </div>
                  <div className="h-6 w-16 rounded bg-[#EAECF0]" />
                </div>
                <div className="mt-3 h-24 rounded-[11px] bg-[#F2F4F7]" />
                <div className="mt-3.5 flex gap-2 border-t border-[#EAECF0] pt-3">
                  <div className="h-9 flex-1 rounded-[10px] bg-[#EAECF0]" />
                  <div className="h-9 w-24 rounded-[10px] bg-[#F2F4F7]" />
                </div>
              </div>
            ))}
          </section>
        ) : consoleMode === 'zero-dues' ? (
          <section className="rounded-[16px] border border-[#A6F4C5] bg-white p-8 text-center shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF5EF] text-[#12B76A]">
              <CheckCircle2 className="h-6 w-6" strokeWidth={2} />
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-[#101828]">
              Zero Dues Pending in {selectedMonth}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-[12px] text-[#667085]">
              All active desks and shift allocations are reconciled with Cashier Desk #01. Switch
              back to Active Feed to inspect full payment history.
            </p>
            <button
              type="button"
              onClick={() => setConsoleMode('active')}
              className="mt-4 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
            >
              Return to Active Feed
            </button>
          </section>
        ) : filteredRecords.length === 0 ? (
          <section className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center">
            <p className="text-[14px] font-semibold text-[#101828]">
              No matching payment slips found
            </p>
            <p className="mt-1 text-[12px] text-[#667085]">
              Try clearing your search filter or switching to All ({filterTabs[0]?.count ?? 72}).
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
              }}
              className="mt-4 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-4 py-2 text-[12px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
            >
              Reset Filters
            </button>
          </section>
        ) : (
          <section
            aria-label="Student Payment Cards"
            className="grid grid-cols-1 gap-3.5 md:grid-cols-2"
          >
            {filteredRecords.map((record) => (
              <LedgerPaymentCard
                key={record.id}
                record={record}
                onCollect={(rec) => {
                  setPaymentMethod('UPI');
                  setCollectTarget(rec);
                }}
                onOpenLedger={(rec) => setLedgerRecord(rec)}
                onSendReminder={(rec) =>
                  onToast(
                    `WhatsApp & SMS due reminder queued for ${rec.studentName} (${rec.invoiceRef})`,
                  )
                }
                onViewReceipt={(rec) => setReceiptRecord(rec)}
              />
            ))}
          </section>
        )}

        {/* CONSOLE VIEW STATE MODE */}
        <ConsoleViewStatePanel mode={consoleMode} onChangeMode={setConsoleMode} />
      </main>

      {/* Collect Payment Modal */}
      {collectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setCollectTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  POS CASHIER COLLECTION
                </p>
                <h3 className="mt-0.5 text-[16px] font-semibold text-[#101828]">
                  Collect ₹{collectTarget.invoiceAmount.toLocaleString('en-IN')}
                </h3>
                <p className="text-[11.5px] text-[#667085]">
                  {collectTarget.studentName} • Desk {collectTarget.desk} ({collectTarget.invoiceRef})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCollectTarget(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
                Select Payment Mode
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  className={`flex items-center justify-center gap-2 rounded-[11px] border px-3 py-2.5 text-[12.5px] font-semibold transition-colors ${
                    paymentMethod === 'UPI'
                      ? 'border-[#101828] bg-[#101828] text-white'
                      : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                  <span>Direct UPI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Cash')}
                  className={`flex items-center justify-center gap-2 rounded-[11px] border px-3 py-2.5 text-[12.5px] font-semibold transition-colors ${
                    paymentMethod === 'Cash'
                      ? 'border-[#101828] bg-[#101828] text-white'
                      : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                  }`}
                >
                  <Wallet className="h-4 w-4" />
                  <span>Cash Drawer</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setCollectTarget(null)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmCollection}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Confirm &amp; Issue Slip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* + Record Quick Payment Modal */}
      {isNewRecordOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setIsNewRecordOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  NEW LEDGER ENTRY
                </p>
                <h3 className="mt-0.5 text-[16px] font-semibold text-[#101828]">
                  Record Walk-In Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewRecordOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Student Name</label>
                <input
                  type="text"
                  value={customStudentName}
                  onChange={(e) => setCustomStudentName(e.target.value)}
                  placeholder="e.g. Kunal Deshpande"
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Desk</label>
                  <input
                    type="text"
                    value={customDesk}
                    onChange={(e) => setCustomDesk(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Amount (₹)</label>
                  <input
                    type="text"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  className={`rounded-[10px] border py-2 text-[12px] font-semibold ${
                    paymentMethod === 'UPI'
                      ? 'border-[#101828] bg-[#101828] text-white'
                      : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                  }`}
                >
                  UPI Transfer
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Cash')}
                  className={`rounded-[10px] border py-2 text-[12px] font-semibold ${
                    paymentMethod === 'Cash'
                      ? 'border-[#101828] bg-[#101828] text-white'
                      : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                  }`}
                >
                  Cash Payment
                </button>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setIsNewRecordOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmCustomRecord}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt / Slip Modal */}
      {receiptRecord && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setReceiptRecord(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF5EF] text-[#12B76A]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#101828]">
                    Official Fee Slip
                  </h3>
                  <p className="text-[11px] text-[#667085]">{receiptRecord.invoiceRef}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptRecord(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">Student</span>
                <span className="font-semibold text-[#101828]">
                  {receiptRecord.studentName} ({receiptRecord.studentId})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Desk</span>
                <span className="font-semibold text-[#101828]">{receiptRecord.desk}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Reference</span>
                <span className="font-semibold text-[#101828]">
                  {receiptRecord.paymentReference ?? receiptRecord.termOrDateValue}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Signed By</span>
                <span className="font-semibold text-[#12B76A]">
                  {receiptRecord.signedBy ?? 'Cashier Desk #01'}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EAECF0] pt-2 text-[14px]">
                <span className="font-semibold text-[#101828]">Amount Cleared</span>
                <span className="font-bold text-[#101828]">
                  ₹{receiptRecord.invoiceAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onToast(`Thermal slip printed for ${receiptRecord.invoiceRef}`);
                  setReceiptRecord(null);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                <Printer className="h-4 w-4" />
                <span>Print POS Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ledger Audit Modal */}
      {ledgerRecord && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setLedgerRecord(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  STUDENT FEE LEDGER
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  {ledgerRecord.studentName} • {ledgerRecord.studentId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLedgerRecord(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
                <div>
                  <p className="font-semibold text-[#101828]">{ledgerRecord.invoiceRef}</p>
                  <p className="text-[11px] text-[#667085]">{ledgerRecord.shift}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#101828]">
                    ₹{ledgerRecord.invoiceAmount.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[10.5px] text-[#667085]">{ledgerRecord.statusText}</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-[10px] border border-[#EAECF0] bg-white p-3">
                <div>
                  <p className="font-semibold text-[#101828]">#AMS-INV-098</p>
                  <p className="text-[11px] text-[#667085]">Sep 2026 • Desk {ledgerRecord.desk}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#12B76A]">Paid</p>
                  <p className="text-[10.5px] text-[#667085]">Cleared 02 Sep</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLedgerRecord(null)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Close Ledger
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
