interface ReminderFilterChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

/**
 * Horizontally scrollable reminder status filter pill.
 */
export function ReminderFilterChip({ label, selected, onClick }: ReminderFilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
        selected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.14)]'
          : 'border-[#EAECF0] bg-white text-[#667085] hover:bg-[#F7F8FA] hover:text-[#101828]'
      }`}
    >
      {label}
    </button>
  );
}
