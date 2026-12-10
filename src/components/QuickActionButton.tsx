import { ArrowUpRight, LayoutGrid, QrCode, Receipt, UserPlus } from 'lucide-react';
import type { QuickActionItem } from '../types/dashboard';

interface QuickActionButtonProps {
  action: QuickActionItem;
  onClick?: (action: QuickActionItem) => void;
}

const ACTION_ICONS = {
  qr: QrCode,
  'user-plus': UserPlus,
  receipt: Receipt,
  grid: LayoutGrid,
};

const LIGHT_ICON_ACCENTS: Record<QuickActionItem['id'], string> = {
  'scan-qr': 'bg-[#EFF8FF] text-[#2684E8] border-[#B2DDFF]',
  'add-student': 'bg-[#EFF8FF] text-[#2684E8] border-[#B2DDFF]',
  'collect-fee': 'bg-[#ECFDF3] text-[#12B76A] border-[#A6F4C5]',
  'seat-layout': 'bg-[#EFF8FF] text-[#2684E8] border-[#B2DDFF]',
};

const NAVY_ICON_ACCENTS: Record<QuickActionItem['id'], string> = {
  'scan-qr': 'bg-[#2684E8]/25 text-[#93C5FD] border-[#2684E8]/40',
  'add-student': 'bg-white/15 text-white border-white/20',
  'collect-fee': 'bg-white/15 text-white border-white/20',
  'seat-layout': 'bg-[#2684E8]/25 text-[#93C5FD] border-[#2684E8]/40',
};

/**
 * High-contrast interactive quick action tile with elevated surface, larger accent icon,
 * and hover/active highlight across mobile, tablet, and laptop layouts.
 */
export function QuickActionButton({ action, onClick }: QuickActionButtonProps) {
  const Icon = ACTION_ICONS[action.icon];
  const isNavy = action.variant === 'navy';

  return (
    <button
      type="button"
      onClick={() => onClick?.(action)}
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[16px] p-4 text-left transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2684E8] md:p-5 ${
        isNavy
          ? 'border border-[#1D2939] bg-gradient-to-br from-[#101828] to-[#1D2939] text-white shadow-[0_4px_12px_rgba(16,24,40,0.18)] hover:border-[#2684E8] hover:shadow-[0_6px_16px_rgba(38,132,232,0.22)]'
          : 'border border-[#D0D5DD] bg-white text-[#101828] shadow-[0_2px_6px_rgba(16,24,40,0.06)] hover:border-[#2684E8] hover:bg-[#F8FAFC] hover:shadow-[0_4px_12px_rgba(38,132,232,0.12)]'
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-[12px] border transition-transform group-hover:scale-105 ${
            isNavy ? NAVY_ICON_ACCENTS[action.id] : LIGHT_ICON_ACCENTS[action.id]
          }`}
        >
          <Icon className="h-6 w-6" strokeWidth={1.9} />
        </span>

        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
            isNavy
              ? 'bg-white/10 text-white/85 group-hover:bg-[#2684E8] group-hover:text-white'
              : 'bg-[#F2F4F7] text-[#475467] group-hover:bg-[#2684E8] group-hover:text-white'
          }`}
        >
          <ArrowUpRight
            className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </span>
      </div>

      <div className="mt-4">
        <p
          className={`text-[15.5px] font-semibold leading-[21px] ${
            isNavy ? 'text-white' : 'text-[#101828]'
          }`}
        >
          {action.title}
        </p>
        <p
          className={`mt-0.5 text-[12.5px] font-medium leading-[17px] ${
            isNavy ? 'text-[#CBD5E1]' : 'text-[#667085]'
          }`}
        >
          {action.subtitle}
        </p>
      </div>
    </button>
  );
}
