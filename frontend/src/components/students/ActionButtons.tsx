import type { ReactNode } from 'react';

interface ActionButtonProps {
  children: ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Dark navy primary CTA button for student card and header actions.
 */
export function PrimaryActionButton({
  children,
  onClick,
  ariaLabel,
  className = '',
}: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939] active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Light-grey secondary button or icon button for secondary card actions.
 */
export function SecondaryActionButton({
  children,
  onClick,
  ariaLabel,
  className = '',
}: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0] active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}
