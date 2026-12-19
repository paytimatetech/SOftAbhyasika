import { Calendar, Info, QrCode, Wallet } from 'lucide-react';

interface UpcomingDuesCardProps {
  isSettled: boolean;
  amount: number;
  invoiceNumber: string | null;
  dueDate: string | null;
  seatLabel: string;
  onPayMembership: () => void;
  onOpenQrCode: () => void;
}

/**
 * Upcoming Dues card driven by live pending PostgreSQL invoice.
 */
export function UpcomingDuesCard({
  isSettled,
  amount,
  invoiceNumber,
  dueDate,
  seatLabel,
  onPayMembership,
  onOpenQrCode,
}: UpcomingDuesCardProps) {
  return (
    <section aria-label="Upcoming Dues" className="space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <div className="inline-flex items-center gap-1.5">
          <h2 className="text-[13.5px] font-semibold text-[#101828]">Upcoming Dues</h2>
          <Info className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.9} />
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          {isSettled ? 'CLEAR' : 'SCHEDULED'}
        </span>
      </div>

      <article className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[14px] font-semibold text-[#101828]">
              {invoiceNumber ? `Invoice ${invoiceNumber}` : 'No Active Invoice'}
            </h3>
            <p className="mt-0.5 text-[11px] text-[#667085]">{seatLabel}</p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[17px] font-bold text-[#101828]">
              ₹{amount.toLocaleString('en-IN')}
            </p>
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                isSettled
                  ? 'bg-[#EAF8F0] text-[#12B76A]'
                  : 'bg-[#FFF4E5] text-[#F79009]'
              }`}
            >
              {isSettled ? 'Clear' : 'Pending'}
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-[11px] bg-[#F2F4F7] p-3 text-[11px] text-[#667085]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#475467]" strokeWidth={1.9} />
          <span>
            Cash / Reception payments are verified directly in the branch ledger.
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#EAECF0] pt-3 text-[11px]">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.85} />
            <div>
              <p className="text-[10px] text-[#667085]">Status</p>
              <p className="font-semibold text-[#101828]">
                {isSettled ? 'All settled' : 'Awaiting payment'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[10px] text-[#667085]">Due Date</p>
            <p className="font-semibold text-[#101828]">{dueDate ?? '—'}</p>
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-2.5">
          <button
            type="button"
            disabled={isSettled}
            onClick={onPayMembership}
            className={`inline-flex h-[42px] flex-[1.5] items-center justify-center gap-1.5 rounded-full px-4 text-[12px] font-semibold transition-colors ${
              isSettled
                ? 'cursor-default bg-[#EAF8F0] text-[#12B76A]'
                : 'bg-[#030B20] text-white hover:bg-[#101828]'
            }`}
          >
            <Wallet className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>
              {isSettled
                ? 'No Dues Pending'
                : `Pay ₹${amount.toLocaleString('en-IN')}`}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenQrCode}
            disabled={isSettled}
            className="inline-flex h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-3.5 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0] disabled:opacity-50"
          >
            <QrCode className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>QR Code</span>
          </button>
        </div>
      </article>
    </section>
  );
}
