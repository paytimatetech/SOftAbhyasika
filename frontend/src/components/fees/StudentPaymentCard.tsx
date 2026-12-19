import type { StudentPaymentRecord } from '../../types/dashboard';
import {
  InvoiceInformationPanel,
  PaymentAvatar,
  PaymentStatusBadge,
  ReceiptButton,
  RecordPaymentButton,
  ShareLinkButton,
  WhatsAppButton,
} from './PaymentParts';

interface StudentPaymentCardProps {
  record: StudentPaymentRecord;
  onRecordPay: (record: StudentPaymentRecord) => void;
  onSecondaryAction: (record: StudentPaymentRecord) => void;
  onReceiptClick: (record: StudentPaymentRecord) => void;
}

/**
 * Three-section Student Payment Card:
 * Section A – Student Information, Section B – Invoice Breakdown, Section C – Actions.
 */
export function StudentPaymentCard({
  record,
  onRecordPay,
  onSecondaryAction,
  onReceiptClick,
}: StudentPaymentCardProps) {
  const isPaid = record.status === 'paid';

  return (
    <article className="flex h-full flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
      <div className="space-y-3">
        {/* SECTION A – Student Information */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-start gap-3">
            <PaymentAvatar initials={record.initials} status={record.status} />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="truncate text-[14px] font-semibold leading-[19px] text-[#101828]">
                  {record.name}
                </h3>
                <span className="text-[11px] font-medium text-[#667085]">{record.studentId}</span>
              </div>

              <p className="mt-0.5 text-[11.5px] text-[#667085]">
                Seat <span className="font-semibold text-[#101828]">{record.seat}</span> •{' '}
                {record.shift}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <PaymentStatusBadge status={record.status} label={record.statusLabel} />
          </div>
        </div>

        {/* SECTION B – Invoice Breakdown */}
        <InvoiceInformationPanel record={record} />
      </div>

      {/* SECTION C – Actions */}
      <div className="mt-3.5 flex items-center gap-2 border-t border-[#F2F4F7] pt-3">
        {isPaid ? (
          <>
            <ReceiptButton
              variant="primary-tax"
              label="View Tax Receipt"
              onClick={() => onReceiptClick(record)}
            />
            <ReceiptButton
              variant="ledger"
              label="Ledger"
              onClick={() => onSecondaryAction(record)}
            />
          </>
        ) : (
          <>
            <RecordPaymentButton onClick={() => onRecordPay(record)} />

            {record.secondaryAction === 'whatsapp' && (
              <WhatsAppButton label="WhatsApp" onClick={() => onSecondaryAction(record)} />
            )}

            {record.secondaryAction === 'urgent-ping' && (
              <WhatsAppButton
                label="Urgent Ping"
                urgent
                onClick={() => onSecondaryAction(record)}
              />
            )}

            {record.secondaryAction === 'share-link' && (
              <ShareLinkButton onClick={() => onSecondaryAction(record)} />
            )}

            {record.hasReceiptIcon && (
              <ReceiptButton
                iconOnly
                label={`Open ${record.invoiceNumber}`}
                onClick={() => onReceiptClick(record)}
              />
            )}
          </>
        )}
      </div>
    </article>
  );
}
