interface StudyHallTabProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

/**
 * Pill-shaped study hall tab (Study Hall A, Study Hall B, Silent Cubicles).
 */
export function StudyHallTab({ label, selected, onClick }: StudyHallTabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
        selected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.16)]'
          : 'border-[#EAECF0] bg-white text-[#667085] hover:bg-[#F7F8FA] hover:text-[#101828]'
      }`}
    >
      {label}
    </button>
  );
}
