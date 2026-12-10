import { ChevronDown, ChevronRight, Lock } from 'lucide-react';
import type { ReactNode } from 'react';

interface AccordionSectionProps {
  stepNumber: number;
  title: string;
  subtitle: string;
  isUnlocked?: boolean;
  isExpanded?: boolean;
  onToggle?: () => void;
  children?: ReactNode;
}

/**
 * Collapsible accordion container for upcoming admission steps (Steps 2, 3, and 4).
 */
export function AccordionSection({
  stepNumber,
  title,
  subtitle,
  isUnlocked = false,
  isExpanded = false,
  onToggle,
  children,
}: AccordionSectionProps) {
  return (
    <section
      className={`rounded-[14px] border transition-colors ${
        isUnlocked
          ? 'border-[#D0D5DD] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]'
          : 'border-[#EAECF0] bg-[#FFFFFF]/80 opacity-75'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11.5px] font-semibold ${
              isUnlocked
                ? 'border-[#101828] bg-[#101828] text-white'
                : 'border-[#EAECF0] bg-[#F2F4F7] text-[#98A2B3]'
            }`}
          >
            {isUnlocked ? stepNumber : <Lock className="h-3.5 w-3.5" strokeWidth={1.85} />}
          </span>

          <div className="min-w-0">
            <h4
              className={`truncate text-[13.5px] font-semibold leading-[18px] ${
                isUnlocked ? 'text-[#101828]' : 'text-[#475467]'
              }`}
            >
              {title}
            </h4>
            <p className="truncate text-[11.5px] leading-[15px] text-[#667085]">{subtitle}</p>
          </div>
        </div>

        {isExpanded ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#667085]" strokeWidth={1.85} />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-[#98A2B3]" strokeWidth={1.85} />
        )}
      </button>

      {isExpanded && children && (
        <div className="border-t border-[#EAECF0] px-4 pb-4 pt-3">{children}</div>
      )}
    </section>
  );
}
