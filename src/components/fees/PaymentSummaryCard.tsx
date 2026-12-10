import { AlertCircle, CheckCircle2, Clock, Receipt } from 'lucide-react';

export type PaymentSummaryTone = 'neutral' | 'danger' | 'warning' | 'success';

interface PaymentSummaryCardProps {
  label: string;
  amount: string;
  description: string;
  tone: PaymentSummaryTone;
}

const CARD_TONE_STYLES: Record<
  PaymentSummaryTone,
  { card: string; label: string; amount: string; iconWrap: string }
> = {
  neutral: {
    card: 'border-[#EAECF0] bg-white',
    label: 'text-[#667085]',
    amount: 'text-[#101828]',
    iconWrap: 'bg-[#F2F4F7] text-[#101828]',
  },
  danger: {
    card: 'border-[#F8D0D3] bg-[#FCEBEC]/65',
    label: 'text-[#B42318]',
    amount: 'text-[#F04438]',
    iconWrap: 'bg-[#FCEBEC] text-[#F04438]',
  },
  warning: {
    card: 'border-[#FCE1AE] bg-[#FFF4DE]/70',
    label: 'text-[#B54708]',
    amount: 'text-[#B54708]',
    iconWrap: 'bg-[#FFF4DE] text-[#F79009]',
  },
  success: {
    card: 'border-[#C6EBD8] bg-[#EAF5EF]/75',
    label: 'text-[#027A48]',
    amount: 'text-[#12B76A]',
    iconWrap: 'bg-[#EAF5EF] text-[#12B76A]',
  },
};

/**
 * Equal-sized KPI summary card for Outstanding, Overdue, Partial, and Today fee metrics.
 */
export function PaymentSummaryCard({
  label,
  amount,
  description,
  tone,
}: PaymentSummaryCardProps) {
  const style = CARD_TONE_STYLES[tone];
  const Icon =
    tone === 'danger'
      ? AlertCircle
      : tone === 'warning'
        ? Clock
        : tone === 'success'
          ? CheckCircle2
          : Receipt;

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-[14px] border p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${style.card}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[10.5px] font-bold uppercase tracking-[0.05em] ${style.label}`}>
          {label}
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] ${style.iconWrap}`}
        >
          <Icon className="h-4 w-4" strokeWidth={1.85} />
        </span>
      </div>

      <p
        className={`mt-2.5 tabular-nums text-[24px] font-bold leading-[28px] tracking-[-0.02em] sm:text-[26px] ${style.amount}`}
      >
        {amount}
      </p>

      <p className="mt-1.5 text-[11px] font-medium text-[#667085]">{description}</p>
    </article>
  );
}
