import { Calendar } from 'lucide-react';
import type { SeatShiftId } from '../../types/dashboard';

interface DateSelectorProps {
  dateLabel: string;
  badgeText?: string;
}

/**
 * Compact date row with calendar icon and Live Shift green pill.
 */
export function DateSelector({ dateLabel, badgeText = 'Live Shift' }: DateSelectorProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-[#101828]">
        <Calendar className="h-4 w-4 text-[#2684E8]" strokeWidth={1.85} />
        <span>{dateLabel}</span>
      </div>

      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A6F4C5] bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#027A48]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
        {badgeText}
      </span>
    </div>
  );
}

interface ShiftSegmentedControlProps {
  value: SeatShiftId;
  options: { id: SeatShiftId; label: string }[];
  onChange: (shift: SeatShiftId) => void;
}

/**
 * Three-segment shift selector control (Morning, Evening, Night).
 */
export function ShiftSegmentedControl({
  value,
  options,
  onChange,
}: ShiftSegmentedControlProps) {
  return (
    <div>
      <div className="grid grid-cols-3 gap-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] p-1">
        {options.map((opt) => {
          const isSelected = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`rounded-[8px] py-1.5 text-[12px] font-semibold transition-all ${
                isSelected
                  ? 'bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.16)]'
                  : 'text-[#667085] hover:bg-white/70 hover:text-[#101828]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-[11px] text-[#667085]">
        Occupancy matrix dynamically mapped to selected shift slot.
      </p>
    </div>
  );
}

/**
 * Compact 4-category horizontal legend for seat matrix availability states.
 */
export function SeatStatusLegend() {
  const items = [
    { label: 'Available', dotClass: 'bg-[#27845C]' },
    { label: 'Occupied', dotClass: 'bg-[#101828]' },
    { label: 'Reserved', dotClass: 'bg-[#F79009]' },
    { label: 'Maintenance', dotClass: 'bg-[#D05C65]' },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-[12px] border border-[#EAECF0] bg-white px-3.5 py-2.5 text-[11.5px] font-medium text-[#344054]">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${item.dotClass}`} />
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  );
}
