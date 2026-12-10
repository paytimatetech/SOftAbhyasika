import { X } from 'lucide-react';

interface FilterChipProps {
  label: string;
  selected?: boolean;
  removable?: boolean;
  variant?: 'tab' | 'active-filter' | 'secondary';
  onClick?: () => void;
  onRemove?: () => void;
}

/**
 * Reusable filter chip supporting status tabs, removable filter tags, and secondary state pills.
 */
export function FilterChip({
  label,
  selected = false,
  removable = false,
  variant = 'tab',
  onClick,
  onRemove,
}: FilterChipProps) {
  if (variant === 'active-filter') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#D0D5DD] bg-white px-2.5 py-1 text-[11px] font-medium text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <span>{label}</span>
        {removable && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${label} filter`}
            className="ml-0.5 rounded-full p-0.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]"
          >
            <X className="h-3 w-3" strokeWidth={2} />
          </button>
        )}
      </span>
    );
  }

  if (variant === 'secondary') {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
          selected
            ? 'border-[#101828] bg-[#101828] text-white'
            : 'border-[#EAECF0] bg-white text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]'
        }`}
      >
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
        selected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.14)]'
          : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F2F4F7] hover:text-[#101828]'
      }`}
    >
      {label}
    </button>
  );
}
