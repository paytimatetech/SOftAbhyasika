import {
  Banknote,
  Info,
  Landmark,
  Receipt,
  Wallet,
  Zap,
} from 'lucide-react';
import { QUICK_SETTLEMENT_METHODS } from '../../data/mockStudentFees';
import type {
  StudentPaymentMethodId,
  StudentRecentPaymentItem,
} from '../../types/dashboard';

export function RecentPaymentsCard({
  payments,
}: {
  payments: StudentRecentPaymentItem[];
}) {
  return (
    <section
      aria-label="Recent Payments"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2 pb-3">
        <h3 className="text-[13.5px] font-semibold text-[#101828]">Recent Payments</h3>
        <span className="text-[10.5px] font-medium text-[#667085]">
          Fiscal Year 2026–27
        </span>
      </div>

      <div className="divide-y divide-[#EAECF0] border-t border-[#EAECF0]">
        {payments.map((tx) => {
          const Icon = tx.iconType === 'bank' ? Landmark : Banknote;
          return (
            <div key={tx.id} className="space-y-2.5 py-3.5 last:pb-0">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
                    <Icon className="h-4 w-4" strokeWidth={1.85} />
                  </span>

                  <div className="min-w-0">
                    <h4 className="text-[12.5px] font-semibold text-[#101828]">
                      {tx.title}
                    </h4>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[#667085]">
                      <span>{tx.date}</span>
                      <span>•</span>
                      <span className="rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[9.5px] font-medium text-[#344054]">
                        {tx.methodLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-[13.5px] font-bold text-[#101828]">
                    ₹{tx.amount.toLocaleString('en-IN')}
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#EAF8F0] px-2 py-0.5 text-[9.5px] font-semibold text-[#12B76A]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
                    <span>{tx.statusLabel}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-[9px] bg-[#F2F4F7] px-3 py-1.5 text-[10.5px]">
                <span className="font-medium text-[#667085]">Receipt Ref</span>
                <span className="font-semibold text-[#101828]">{tx.receiptRef}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface QuickSettlementCardProps {
  amount: number;
  selectedMethod: StudentPaymentMethodId;
  onSelectMethod: (method: StudentPaymentMethodId) => void;
  onProceedToPay: () => void;
}

export function QuickSettlementCard({
  amount,
  selectedMethod,
  onSelectMethod,
  onProceedToPay,
}: QuickSettlementCardProps) {
  return (
    <section
      aria-label="Quick Settlement"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-[#101828]" strokeWidth={2} />
          <h3 className="text-[13.5px] font-semibold text-[#101828]">Quick Settlement</h3>
        </div>
        <span className="text-[15px] font-bold text-[#101828]">
          ₹{amount.toLocaleString('en-IN')}
        </span>
      </div>

      {/* Payment Method Badges */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {QUICK_SETTLEMENT_METHODS.map((method) => {
          const isSelected = selectedMethod === method;
          return (
            <button
              key={method}
              type="button"
              onClick={() => onSelectMethod(method)}
              className={`rounded-full px-3 py-1.5 text-[10.5px] font-semibold transition-colors ${
                isSelected
                  ? 'bg-[#101828] text-white'
                  : 'bg-[#F2F4F7] text-[#667085] hover:bg-[#EAECF0] hover:text-[#101828]'
              }`}
            >
              {method}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={amount <= 0}
        onClick={onProceedToPay}
        className="mt-4 inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#030B20] px-5 text-[13px] font-semibold text-white shadow-[0_3px_10px_rgba(3,11,32,0.18)] transition-colors hover:bg-[#101828] disabled:opacity-50"
      >
        <Wallet className="h-4 w-4" strokeWidth={1.9} />
        <span>Proceed to Pay</span>
      </button>
    </section>
  );
}

export function ViewFullLedgerAndFooter({
  onViewLedger,
}: {
  onViewLedger: () => void;
}) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onViewLedger}
        className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#EAECF0] bg-white px-5 text-[12.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:bg-[#F2F4F7]"
      >
        <Receipt className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
        <span>View Full Ledger</span>
      </button>

      <footer className="flex items-start gap-2 px-1 pb-2 text-[10.5px] leading-relaxed text-[#667085]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#667085]" strokeWidth={1.9} />
        <p>
          Fees are collected and receipted at the library desk or via branch administrator
          records. Online transactions are managed directly by counter staff.
        </p>
      </footer>
    </div>
  );
}
