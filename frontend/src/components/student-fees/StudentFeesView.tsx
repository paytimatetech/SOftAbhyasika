import { useCallback, useEffect, useState } from 'react';
import { QrCode, X } from 'lucide-react';
import {
  fetchMyFees,
  payMyFees,
  type LiveStudentFeesResponse,
} from '../../services/studentApi';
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

function mapMethodToApi(
  m: StudentPaymentMethodId,
): 'UPI' | 'CASH' | 'CARD' | 'NEFT' | 'AUTO_DEBIT' {
  if (m === 'Debit / Credit Card') return 'CARD';
  if (m === 'Net Banking') return 'NEFT';
  if (m === 'Desk Counter') return 'CASH';
  return 'UPI';
}

/**
 * Full-screen responsive Student Fees & Payment Management screen (Live PostgreSQL).
 */
export function StudentFeesView({ onBack, onToast }: StudentFeesViewProps) {
  const [data, setData] = useState<LiveStudentFeesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedMethod, setSelectedMethod] =
    useState<StudentPaymentMethodId>('UPI');

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [ledgerModalOpen, setLedgerModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);

  const loadFees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchMyFees();
      setData(res);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load fees ledger');
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    void loadFees();
  }, [loadFees]);

  const outstandingAmount = data?.summary.outstandingAmount ?? 0;
  const paidThisMonth = data?.summary.paidThisMonth ?? 0;
  const payments: StudentRecentPaymentItem[] = (data?.payments ?? []).map((p) => ({
    id: p.id,
    iconType: p.iconType,
    title: p.title,
    date: p.date,
    methodLabel: p.methodLabel,
    amount: p.amount,
    statusLabel: 'Paid',
    receiptRef: p.receiptRef,
  }));
  const latestPayment = payments[0] ?? null;

  const handleConfirmPayment = async () => {
    if (outstandingAmount <= 0 || submitting) return;
    setSubmitting(true);
    try {
      const res = await payMyFees({
        invoiceId: data?.summary.nextInvoiceId ?? undefined,
        method: mapMethodToApi(selectedMethod),
      });
      setPayModalOpen(false);
      setQrModalOpen(false);
      onToast(
        res.message ||
          `₹${res.payment.amount.toLocaleString('en-IN')} submitted via ${selectedMethod} for front-desk verification (${res.payment.receiptRef})`,
      );
      await loadFees();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <StudentFeesHeader onBack={onBack} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {loading && !data ? (
          <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center text-[13px] text-[#667085]">
            Loading your live fees &amp; invoice ledger…
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
            <div className="space-y-4 lg:col-span-6">
              <OutstandingBalanceCard
                outstandingAmount={outstandingAmount}
                dueLabel={
                  data?.summary.nextDueDate
                    ? `Due: ${data.summary.nextDueDate}`
                    : 'No pending dues'
                }
                seatLabel={data?.summary.seatLabel ?? 'No seat assigned'}
                onPayNow={() => setPayModalOpen(true)}
              />

              <StudentPaymentStatsRow
                paidThisMonth={paidThisMonth}
                pendingAmount={outstandingAmount}
              />

              {latestPayment && (
                <LastPaymentVerifiedCard
                  receiptRef={latestPayment.receiptRef}
                  amountText={`₹${latestPayment.amount.toLocaleString('en-IN')} • ${latestPayment.date}`}
                  onInspectReceipt={() => setReceiptModalOpen(true)}
                />
              )}

              <UpcomingDuesCard
                isSettled={outstandingAmount === 0}
                amount={outstandingAmount}
                invoiceNumber={data?.summary.nextInvoiceNumber ?? null}
                dueDate={data?.summary.nextDueDate ?? null}
                seatLabel={data?.summary.seatLabel ?? 'No seat assigned'}
                onPayMembership={() => setPayModalOpen(true)}
                onOpenQrCode={() => setQrModalOpen(true)}
              />
            </div>

            <div className="space-y-4 lg:col-span-6">
              {payments.length > 0 ? (
                <RecentPaymentsCard payments={payments} />
              ) : (
                <div className="rounded-[16px] border border-[#EAECF0] bg-white p-6 text-center shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
                  <p className="text-[13.5px] font-semibold text-[#101828]">
                    No Payment Receipts Yet
                  </p>
                  <p className="mt-1 text-[12px] text-[#667085]">
                    Completed membership and desk fee payments will appear here automatically.
                  </p>
                </div>
              )}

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
        )}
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
                  Settle {data?.summary.nextInvoiceNumber ?? 'Membership'} • ₹
                  {outstandingAmount.toLocaleString('en-IN')}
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
                <span className="text-[#667085]">Allocation</span>
                <span className="font-semibold text-[#101828]">
                  {data?.summary.seatLabel ?? 'Branch Desk'}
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
                disabled={submitting}
                onClick={() => void handleConfirmPayment()}
                className="flex-1 rounded-full bg-[#030B20] py-2.5 text-[12px] font-semibold text-white hover:bg-[#101828] disabled:opacity-60"
              >
                {submitting ? 'Processing…' : 'Confirm Payment'}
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
              {data?.summary.branchName ?? 'Abhyasika Branch'}
            </p>
            <p className="mt-0.5 text-[11px] text-[#667085]">
              Instant reconciliation into branch fee ledger
            </p>

            <button
              type="button"
              disabled={submitting || outstandingAmount <= 0}
              onClick={() => void handleConfirmPayment()}
              className="mt-4 w-full rounded-full bg-[#030B20] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#101828] disabled:opacity-60"
            >
              {submitting ? 'Confirming…' : 'Mark Payment Complete'}
            </button>
          </div>
        </div>
      )}

      {/* Full Ledger Modal */}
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
                  COMPLETE INVOICE LEDGER
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  All Invoices &amp; Balances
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
            <div className="mt-4 max-h-[300px] space-y-2 overflow-y-auto text-[12px]">
              {(data?.invoices ?? []).length === 0 ? (
                <p className="py-4 text-center text-[#667085]">No invoices recorded yet.</p>
              ) : (
                (data?.invoices ?? []).map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] p-3"
                  >
                    <div>
                      <p className="font-semibold text-[#101828]">{inv.invoiceNumber}</p>
                      <p className="text-[10.5px] text-[#667085]">Due: {inv.dueDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#101828]">
                        ₹{inv.totalAmount.toLocaleString('en-IN')}
                      </p>
                      <span className="text-[10px] font-semibold text-[#667085]">
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Latest Receipt Modal */}
      {receiptModalOpen && latestPayment && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setReceiptModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Receipt {latestPayment.receiptRef}
            </h3>
            <div className="mt-3 space-y-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">Reference</span>
                <span className="font-semibold text-[#101828]">{latestPayment.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Date</span>
                <span className="font-semibold text-[#101828]">{latestPayment.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Method</span>
                <span className="font-semibold text-[#101828]">
                  {latestPayment.methodLabel}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EAECF0] pt-2">
                <span className="font-semibold text-[#101828]">Amount Paid</span>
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
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
