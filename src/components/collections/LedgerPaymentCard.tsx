import {
  BellRing,
  BookOpen,
  CheckCircle2,
  FileText,
  IndianRupee,
  Wallet,
} from 'lucide-react';
import type { CashflowLedgerRecord, CashflowPaymentStatus } from '../../types/dashboard';

interface InvoiceStatusBadgeProps {
  status: CashflowPaymentStatus;
  text: string;
}

/**
 * Reusable invoice status pill styled per AMS Owner financial color tokens.
 */
export function InvoiceStatusBadge({ status, text }: InvoiceStatusBadgeProps) {
  const styles: Record<CashflowPaymentStatus, string> = {
    pending: 'border-[#FEDF89] bg-[#FFF4DE] text-[#B54708]',
    overdue: 'border-[#FECDCA] bg-[#FCEBEC] text-[#F04438]',
    paid: 'border-[#A6F4C5] bg-[#EAF5EF] text-[#12B76A]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${styles[status]}`}
    >
      {status === 'paid' && <CheckCircle2 className="h-3 w-3" strokeWidth={2.2} />}
      <span>{text}</span>
    </span>
  );
}

/**
 * Light-grey metadata panel displaying Student ID, Shift, Invoice reference, and Due/Reference date.
 */
export function PaymentDetailsPanel({ record }: { record: CashflowLedgerRecord }) {
  return (
    <div className="mt-3 rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#667085]">
            Student ID
          </p>
          <p className="mt-0.5 font-semibold text-[#101828]">{record.studentId}</p>
        </div>

        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#667085]">
            Invoice
          </p>
          <p className="mt-0.5 font-semibold text-[#101828]">{record.invoiceRef}</p>
        </div>

        <div className="col-span-2 border-t border-[#EAECF0] pt-2">
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#667085]">
            Shift
          </p>
          <p className="mt-0.5 font-medium text-[#344054]">{record.shift}</p>
        </div>

        <div className="border-t border-[#EAECF0] pt-2">
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#667085]">
            {record.termOrDateLabel}
          </p>
          <p
            className={`mt-0.5 font-semibold ${
              record.status === 'overdue' ? 'text-[#F04438]' : 'text-[#101828]'
            }`}
          >
            {record.termOrDateValue}
          </p>
        </div>

        <div className="border-t border-[#EAECF0] pt-2">
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#667085]">
            {record.status === 'paid' ? 'Payment Status' : 'Desk Assignment'}
          </p>
          <p className="mt-0.5 font-semibold text-[#101828]">
            {record.status === 'paid' ? (
              <span className="inline-flex items-center gap-1 text-[#12B76A]">
                {record.clearanceStatus ?? 'Cleared'} • {record.signedBy ?? 'Cashier Desk #01'}
              </span>
            ) : (
              `Desk ${record.desk}`
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export function CollectPaymentButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
    >
      <Wallet className="h-3.5 w-3.5" strokeWidth={1.9} />
      <span>{label}</span>
    </button>
  );
}

export function LedgerButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3.5 py-2 text-[12px] font-semibold text-[#344054] transition-colors hover:bg-[#EAECF0]"
    >
      <BookOpen className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.9} />
      <span>Ledger</span>
    </button>
  );
}

export function ReminderButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#FECDCA] bg-[#FCEBEC] px-3.5 py-2 text-[12px] font-semibold text-[#B42318] transition-colors hover:bg-[#FEE4E2]"
    >
      <BellRing className="h-3.5 w-3.5" strokeWidth={1.9} />
      <span>Remind</span>
    </button>
  );
}

export function ReceiptButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#A6F4C5] bg-[#EAF5EF] px-3.5 py-2 text-[12px] font-semibold text-[#027A48] transition-colors hover:bg-[#D1FADF]"
    >
      <FileText className="h-3.5 w-3.5" strokeWidth={1.9} />
      <span>Slip / Receipt</span>
    </button>
  );
}

interface LedgerPaymentCardProps {
  record: CashflowLedgerRecord;
  onCollect: (record: CashflowLedgerRecord) => void;
  onOpenLedger: (record: CashflowLedgerRecord) => void;
  onSendReminder: (record: CashflowLedgerRecord) => void;
  onViewReceipt: (record: CashflowLedgerRecord) => void;
}

/**
 * Reusable Student Payment Card structured into Top Row, Middle Panel, and Bottom Actions.
 */
export function LedgerPaymentCard({
  record,
  onCollect,
  onOpenLedger,
  onSendReminder,
  onViewReceipt,
}: LedgerPaymentCardProps) {
  const formattedAmt = `₹${record.invoiceAmount.toLocaleString('en-IN')}`;

  const collectLabel =
    record.id === 'cf-1'
      ? 'Collect Cash / UPI'
      : record.id === 'cf-4'
        ? `Record ${formattedAmt}`
        : `Collect ${formattedAmt}`;

  return (
    <article className="flex flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
      <div>
        {/* TOP ROW: Student name + Desk badge + Invoice amount + Payment status badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-[14px] font-semibold text-[#101828]">
                {record.studentName}
              </h3>
              <span className="rounded-[6px] border border-[#EAECF0] bg-[#F2F4F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#344054]">
                {record.desk}
              </span>
            </div>

            <div className="mt-1.5">
              <InvoiceStatusBadge status={record.status} text={record.statusText} />
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="inline-flex items-center justify-end text-[17px] font-bold tracking-[-0.02em] text-[#101828] sm:text-[18px]">
              <IndianRupee className="h-3.5 w-3.5 text-[#475467]" strokeWidth={2.3} />
              <span>{record.invoiceAmount.toLocaleString('en-IN')}</span>
            </p>
            <p className="mt-0.5 text-[10px] font-medium text-[#667085]">
              {record.status === 'paid' ? 'Cleared' : 'Invoice Amt'}
            </p>
          </div>
        </div>

        {/* MIDDLE SECTION */}
        <PaymentDetailsPanel record={record} />
      </div>

      {/* BOTTOM SECTION: Actions */}
      <div className="mt-3.5 flex items-center gap-2 border-t border-[#EAECF0] pt-3">
        {record.status === 'paid' ? (
          <>
            <ReceiptButton onClick={() => onViewReceipt(record)} />
            <LedgerButton onClick={() => onOpenLedger(record)} />
          </>
        ) : (
          <>
            <CollectPaymentButton
              label={collectLabel}
              onClick={() => onCollect(record)}
            />
            {record.id === 'cf-2' ? (
              <ReminderButton onClick={() => onSendReminder(record)} />
            ) : (
              <LedgerButton onClick={() => onOpenLedger(record)} />
            )}
          </>
        )}
      </div>
    </article>
  );
}
