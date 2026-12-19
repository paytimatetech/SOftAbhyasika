import {
  BellRing,
  BookOpenCheck,
  FileText,
  MessageCircle,
  Receipt,
  Share2,
} from 'lucide-react';
import type { PaymentStatus, StudentPaymentRecord } from '../../types/dashboard';

interface PaymentAvatarProps {
  initials: string;
  status: PaymentStatus;
}

const AVATAR_TONES: Record<PaymentStatus, string> = {
  partial: 'bg-[#FFF4DE] text-[#B54708] ring-[#FCE1AE]',
  overdue: 'bg-[#FCEBEC] text-[#B42318] ring-[#F8D0D3]',
  pending: 'bg-[#F2F4F7] text-[#344054] ring-[#EAECF0]',
  paid: 'bg-[#EAF5EF] text-[#027A48] ring-[#C6EBD8]',
};

/**
 * Circular student avatar for payment cards.
 */
export function PaymentAvatar({ initials, status }: PaymentAvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tracking-tight ring-2 ${AVATAR_TONES[status]}`}
    >
      {initials}
    </div>
  );
}

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
  label: string;
}

const STATUS_STYLES: Record<PaymentStatus, { pill: string; dot: string }> = {
  partial: {
    pill: 'border-[#FCE1AE] bg-[#FFF4DE] text-[#B54708]',
    dot: 'bg-[#F79009]',
  },
  overdue: {
    pill: 'border-[#F8D0D3] bg-[#FCEBEC] text-[#B42318]',
    dot: 'bg-[#F04438]',
  },
  pending: {
    pill: 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]',
    dot: 'bg-[#667085]',
  },
  paid: {
    pill: 'border-[#C6EBD8] bg-[#EAF5EF] text-[#027A48]',
    dot: 'bg-[#12B76A]',
  },
};

/**
 * Colored pill badge for Partially Paid, Overdue, Pending, and Paid in Full.
 */
export function PaymentStatusBadge({ status, label }: PaymentStatusBadgeProps) {
  const s = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold leading-[14px] ${s.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      <span>{label}</span>
    </span>
  );
}

const formatINR = (val: number) => `₹${val.toLocaleString('en-IN')}`;

/**
 * Three-column financial amount breakdown (INVOICE, RECEIVED, BALANCE/OVERDUE).
 */
export function PaymentBreakdown({ record }: { record: StudentPaymentRecord }) {
  const balanceColor =
    record.status === 'overdue'
      ? 'text-[#F04438]'
      : record.status === 'partial'
        ? 'text-[#B54708]'
        : record.status === 'paid'
          ? 'text-[#12B76A]'
          : 'text-[#101828]';

  return (
    <div className="grid grid-cols-3 gap-2 border-t border-[#EAECF0] pt-2.5">
      <div>
        <p className="text-[9.5px] font-bold uppercase tracking-[0.04em] text-[#667085]">INVOICE</p>
        <p className="mt-0.5 tabular-nums text-[13px] font-bold text-[#101828]">
          {formatINR(record.invoiceAmount)}
        </p>
      </div>

      <div className="border-l border-[#EAECF0] pl-2">
        <p className="text-[9.5px] font-bold uppercase tracking-[0.04em] text-[#667085]">
          RECEIVED
        </p>
        <p className="mt-0.5 tabular-nums text-[13px] font-bold text-[#12B76A]">
          {formatINR(record.receivedAmount)}
        </p>
      </div>

      <div className="border-l border-[#EAECF0] pl-2">
        <p className="text-[9.5px] font-bold uppercase tracking-[0.04em] text-[#667085]">
          {record.balanceLabel}
        </p>
        <p className={`mt-0.5 tabular-nums text-[13px] font-bold ${balanceColor}`}>
          {formatINR(record.balanceAmount)}
        </p>
      </div>
    </div>
  );
}

/**
 * Light-grey invoice metadata panel with 3-column PaymentBreakdown below.
 */
export function InvoiceInformationPanel({ record }: { record: StudentPaymentRecord }) {
  return (
    <div className="space-y-2.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
        <div>
          <span className="text-[#667085]">Invoice: </span>
          <span className="font-semibold text-[#101828]">{record.invoiceNumber}</span>
        </div>

        <div className="text-right">
          {record.receiptNumber ? (
            <>
              <span className="text-[#667085]">Receipt: </span>
              <span className="font-semibold text-[#027A48]">{record.receiptNumber}</span>
            </>
          ) : (
            <>
              <span className="text-[#667085]">Date: </span>
              <span className="font-medium text-[#101828]">{record.invoiceDate}</span>
            </>
          )}
        </div>

        <div className="col-span-2 flex items-center justify-between border-t border-[#EAECF0]/80 pt-1.5">
          <span className="text-[#667085]">{record.dueDateTitle}</span>
          <span
            className={`font-semibold ${
              record.status === 'overdue'
                ? 'text-[#F04438]'
                : record.status === 'paid'
                  ? 'text-[#027A48]'
                  : 'text-[#101828]'
            }`}
          >
            {record.dueDateLabel}
          </span>
        </div>
      </div>

      <PaymentBreakdown record={record} />
    </div>
  );
}

export function RecordPaymentButton({
  label = 'Record Pay',
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939] active:scale-[0.99]"
    >
      <Receipt className="h-3.5 w-3.5" strokeWidth={1.9} />
      <span>{label}</span>
    </button>
  );
}

export function WhatsAppButton({
  label = 'WhatsApp',
  urgent = false,
  onClick,
}: {
  label?: string;
  urgent?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] border px-3 py-2 text-[12px] font-semibold transition-colors active:scale-[0.99] ${
        urgent
          ? 'border-[#F8D0D3] bg-[#FCEBEC] text-[#B42318] hover:bg-[#FADADC]'
          : 'border-[#EAECF0] bg-[#F2F4F7] text-[#101828] hover:bg-[#EAECF0]'
      }`}
    >
      {urgent ? (
        <BellRing className="h-3.5 w-3.5" strokeWidth={1.85} />
      ) : (
        <MessageCircle className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={1.85} />
      )}
      <span>{label}</span>
    </button>
  );
}

export function ShareLinkButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0] active:scale-[0.99]"
    >
      <Share2 className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.85} />
      <span>Share Link</span>
    </button>
  );
}

export function ReceiptButton({
  label,
  iconOnly = false,
  variant = 'icon',
  onClick,
}: {
  label?: string;
  iconOnly?: boolean;
  variant?: 'icon' | 'primary-tax' | 'ledger';
  onClick: () => void;
}) {
  if (variant === 'primary-tax') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
      >
        <FileText className="h-3.5 w-3.5" strokeWidth={1.85} />
        <span>{label ?? 'View Tax Receipt'}</span>
      </button>
    );
  }

  if (variant === 'ledger') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
      >
        <BookOpenCheck className="h-3.5 w-3.5 text-[#344054]" strokeWidth={1.85} />
        <span>{label ?? 'Ledger'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label ?? 'View invoice document'}
      className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-2 text-[12px] font-semibold text-[#344054] transition-colors hover:bg-[#EAECF0]"
    >
      <FileText className="h-4 w-4" strokeWidth={1.85} />
      {!iconOnly && label && <span>{label}</span>}
    </button>
  );
}
