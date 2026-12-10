import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface ActionSheetProps {
  title: string;
  subtitle?: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Responsive dialog: slides up as a bottom sheet on mobile and centers cleanly on tablet/laptop.
 */
export function ActionSheet({ title, subtitle, isOpen, onClose, children }: ActionSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-[20px] border-t border-[#EAECF0] bg-white px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_32px_rgba(16,24,40,0.16)] sm:max-w-[460px] sm:rounded-[20px] sm:border sm:p-5 sm:shadow-[0_20px_48px_rgba(16,24,40,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D0D5DD] sm:hidden" />

        <div className="flex items-start justify-between gap-3 border-b border-[#EAECF0] pb-3">
          <div>
            <h3 className="text-[15px] font-semibold leading-[20px] text-[#101828]">{title}</h3>
            {subtitle && <p className="mt-0.5 text-[12px] text-[#667085]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#EAECF0] text-[#667085] hover:bg-[#F7F8FA] hover:text-[#101828]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-3.5">{children}</div>
      </div>
    </div>
  );
}
