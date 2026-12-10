import type { ReactNode } from 'react';
import type { BadgeVariant } from '../types/dashboard';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  dot?: boolean;
  pulse?: boolean;
  icon?: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  live: 'bg-[#ECFDF3] text-[#027A48] border-[#A6F4C5]',
  success: 'bg-[#ECFDF3] text-[#027A48] border-[#D1FADF]',
  warning: 'bg-[#FFFAEB] text-[#B54708] border-[#FEDF89]',
  danger: 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]',
  blue: 'bg-[#EFF8FF] text-[#175CD3] border-[#B2DDFF]',
  neutral: 'bg-[#F2F4F7] text-[#344054] border-[#EAECF0]',
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  live: 'bg-[#12B76A]',
  success: 'bg-[#12B76A]',
  warning: 'bg-[#F79009]',
  danger: 'bg-[#F04438]',
  blue: 'bg-[#2684E8]',
  neutral: 'bg-[#667085]',
};

/**
 * Reusable status badge pill used across profile live status, stat indicators, and task tags.
 */
export function StatusBadge({
  label,
  variant = 'neutral',
  dot = false,
  pulse = false,
  icon,
  className = '',
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium leading-[16px] ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {dot && (
        <span className="relative flex h-2 w-2 shrink-0">
          {pulse && (
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${DOT_CLASSES[variant]}`}
            />
          )}
          <span className={`relative inline-flex h-2 w-2 rounded-full ${DOT_CLASSES[variant]}`} />
        </span>
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{label}</span>
    </span>
  );
}
