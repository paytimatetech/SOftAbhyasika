import type { ReminderCategoryTabId } from '../../types/dashboard';

interface ReminderCategorySelectorProps {
  value: ReminderCategoryTabId;
  onChange: (value: ReminderCategoryTabId) => void;
  renewalsCount: number;
  feeDuesCount: number;
}

/**
 * Two-option segmented control toggling between Renewals and Fee Dues with elevated white pill.
 */
export function ReminderCategorySelector({
  value,
  onChange,
  renewalsCount,
  feeDuesCount,
}: ReminderCategorySelectorProps) {
  const options: { id: ReminderCategoryTabId; label: string }[] = [
    { id: 'renewals', label: `Renewals (${renewalsCount})` },
    { id: 'fee-dues', label: `Fee Dues (${feeDuesCount})` },
  ];

  return (
    <div
      role="tablist"
      aria-label="Reminder Category"
      className="grid grid-cols-2 gap-1 rounded-[12px] border border-[#EAECF0] bg-[#F2F4F7] p-1"
    >
      {options.map((opt) => {
        const isSelected = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(opt.id)}
            className={`rounded-[9px] px-3 py-2 text-[12.5px] font-semibold transition-all ${
              isSelected
                ? 'bg-white text-[#101828] shadow-[0_1px_3px_rgba(16,24,40,0.12)]'
                : 'bg-transparent text-[#667085] hover:text-[#101828]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
