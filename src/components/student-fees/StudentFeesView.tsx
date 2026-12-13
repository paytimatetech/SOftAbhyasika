import { useState } from 'react';
import { CheckCircle2, QrCode, X } from 'lucide-react';
import { INITIAL_STUDENT_RECENT_PAYMENTS } from '../../data/mockStudentFees';
import type {
  StudentPaymentMethodId,
  StudentRecentPaymentItem,
} from '../../types/dashboard';
import {
  LastPaymentVerifiedCard,
  OutstandingBalanceCard,
  StudentPaymentStatsRow,
} from './OutstandingAndStatsCards';
import {
  QuickSettlementCard,
  RecentPaymentsCard,
  ViewFullLedgerAndFooter,
} from './RecentAndSettlementCards';
import { StudentFeesHeader } from './StudentFeesHeader';
import { UpcomingDuesCard } from './UpcomingDuesCard';

interface StudentFeesViewProps {
  onBack: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Student Fees & Payment Management screen.
 */
export function StudentFeesView({ onBack, onToast }: StudentFeesViewProps) {
  const [outstandingAmount, setOutstandingAmount] = useState(2500);
  const [paidThisMonth, setPaidThisMonth] = useState(2500);
  const [payments, setPayments] = useState<StudentRecentPaymentItem[]>(
    INITIAL_STUDENT_RECENT_PAYMENTS,
  );
  const [selectedMethod, setSelectedMethod] =
    useState<StudentPaymentMethodId>('UPI');

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [ledgerModalOpen, setLedgerModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);

  const latestPayment = payments[0];

  const handleConfirmPayment = () => {
    if (outstandingAmount <= 0) return;

    const newReceiptRef = '#RCP-90418';
    const newTx: StudentRecentPaymentItem = {
      id: `srp-${Date.now()}`,
      iconType: selectedMethod === 'Desk Counter' ? 'cash' : 'bank',
      title: 'October Membership Fee',
      date: '06 Oct 2026',
      methodLabel: selectedMethod,
      amount: outstandingAmount,
      statusLabel: 'Paid',
      receiptRef: newReceiptRef,
    };

    setPayments((prev) => [newTx, ...prev]);
    setPaidThisMonth((prev) => prev + outstandingAmount);
    setOutstandingAmount(0);
    setPayModalOpen(false);
    setQrModalOpen(false);
    onToast(`₹2,500 settled via ${selectedMethod} (${newReceiptRef})`);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <StudentFeesHeader onBack={onBack} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Column: Outstanding Balance + Stats + Last Payment Verified + Upcoming Dues */}
          <div className="space-y-4 lg:col-span-6">
            <OutstandingBalanceCard
              outstandingAmount={outstandingAmount}
              onPayNow={() => setPayModalOpen(true)}
            />

            <StudentPaymentStatsRow
              paidThisMonth={paidThisMonth}
              pendingAmount={outstandingAmount}
            />

            <LastPaymentVerifiedCard
              receiptRef={latestPayment.receiptRef}
              amountText={`₹${latestPayment.amount.toLocaleString('en-IN')} • ${latestPayment.date}`}
              onInspectReceipt={() => setReceiptModalOpen(true)}
            />

            <UpcomingDuesCard
              isSettled={outstandingAmount === 0}
              onPayMembership={() => setPayModalOpen(true)}
              onOpenQrCode={() => setQrModalOpen(true)}
            />
          </div>

          {/* Right Column: Recent Payments + Quick Settlement + Full Ledger + Footer */}
          <div className="space-y-4 lg:col-span-6">
            <RecentPaymentsCard payments={payments} />

            <QuickSettlementCard
              amount={outstandingAmount}
              selectedMethod={selectedMethod}
              onSelectMethod={setSelectedMethod}
              onProceedToPay={() => setPayModalOpen(true)}
            />

            <ViewFullLedgerAndFooter
              onViewLedger={() => setLedgerModalOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Instant Payment Confirmation Modal */}
      {payModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setPayModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  ABHYASIKA SECURE PAY
                </p>
                <h3 className="mt-0.5 text-[16px] font-semibold text-[#101828]">
                  Pay October Membership • ₹{outstandingAmount.toLocaleString('en-IN')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">Plan</span>
                <span className="font-semibold text-[#101828]">
                  Monthly AC Plan • Desk Hall B-14
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Selected Method</span>
                <span className="font-semibold text-[#101828]">{selectedMethod}</span>
              </div>
              <div className="flex justify-between border-t border-[#EAECF0] pt-2">
                <span className="font-semibold text-[#101828]">Payable Amount</span>
                <span className="font-bold text-[#101828]">
                  ₹{outstandingAmount.toLocaleString('en-IN')}.00
                </span>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="flex-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="flex-1 rounded-full bg-[#030B20] py-2.5 text-[12px] font-semibold text-white hover:bg-[#101828]"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPI QR Payment Modal */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 text-center shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3 text-left">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#2684E8]">
                  ABHYASIKA VERIFIED UPI QR
                </p>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  Scan &amp; Pay ₹{outstandingAmount.toLocaleString('en-IN')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-auto mt-4 flex h-40 w-40 items-center justify-center rounded-[14px] border border-dashed border-[#101828] bg-[#F7F8FA]">
              <QrCode className="h-28 w-28 text-[#101828]" strokeWidth={1.4} />
            </div>

            <p className="mt-3 text-[12px] font-semibold text-[#101828]">
              abhyasika.fcroad@icici
            </p>
            <p className="mt-0.5 text-[11px] text-[#667085]">
              Instant auto-reconciliation for Hall B-14
            </p>

            {outstandingAmount > 0 && (
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="mt-4 w-full rounded-full bg-[#030B20] py-2.5 text-[12.5px] font-semibold text-white"
              >
                Simulate UPI Payment Success
              </button>
            )}
          </div>
        </div>
      )}

      {/* Receipt Preview Modal */}
      {receiptModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setReceiptModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-[#EAECF0] pb-3">
              <CheckCircle2 className="h-5 w-5 text-[#12B76A]" />
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  Verified Fee Receipt
                </h3>
                <p className="text-[11px] text-[#667085]">{latestPayment.receiptRef}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 rounded-[12px] bg-[#F7F8FA] p-3.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">Description</span>
                <span className="font-semibold text-[#101828]">{latestPayment.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Date</span>
                <span className="font-semibold text-[#101828]">{latestPayment.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Mode</span>
                <span className="font-semibold text-[#101828]">
                  {latestPayment.methodLabel}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EAECF0] pt-2">
                <span className="font-semibold text-[#101828]">Paid Amount</span>
                <span className="font-bold text-[#12B76A]">
                  ₹{latestPayment.amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReceiptModalOpen(false)}
              className="mt-4 w-full rounded-full bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Full Fiscal Ledger Modal */}
      {ledgerModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setLedgerModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  COMPLETE STUDENT LEDGER
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Fiscal Year 2026–27
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLedgerModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-[300px] space-y-2 overflow-y-auto pr-1 text-[12px]">
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3"
                >
                  <div>
                    <p className="font-semibold text-[#101828]">{p.title}</p>
                    <p className="text-[10.5px] text-[#667085]">
                      {p.date} • {p.methodLabel} • {p.receiptRef}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#101828]">
                      ₹{p.amount.toLocaleString('en-IN')}
                    </p>
                    <span className="text-[10px] font-semibold text-[#12B76A]">Paid</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLedgerModalOpen(false)}
              className="mt-4 w-full rounded-full bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Close Ledger
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
