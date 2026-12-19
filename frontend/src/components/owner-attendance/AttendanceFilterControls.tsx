import { Search, X } from 'lucide-react';
import type {
  OwnerAttendanceShiftFilter,
  OwnerAttendanceStatusFilter,
} from '../../types/dashboard';

interface ShiftFilterChipProps {
  label: string;
  count: number;
  isSelected: boolean;
  onClick: () => void;
}

export function ShiftFilterChip({
  label,
  count,
  isSelected,
  onClick,
}: ShiftFilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
        isSelected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.12)]'
          : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F2F4F7]'
      }`}
    >
      {label} ({count})
    </button>
  );
}

interface AttendanceStatusFilterProps {
  label: string;
  count?: number;
  dotColor?: 'green' | 'red';
  isSelected: boolean;
  onClick: () => void;
}

export function AttendanceStatusFilter({
  label,
  count,
  dotColor,
  isSelected,
  onClick,
}: AttendanceStatusFilterProps) {
  const dotClass =
    dotColor === 'green'
      ? isSelected
        ? 'bg-[#6CE9A6]'
        : 'bg-[#12B76A]'
      : dotColor === 'red'
        ? isSelected
          ? 'bg-[#FDA29B]'
          : 'bg-[#F04438]'
        : '';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
        isSelected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.12)]'
          : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F2F4F7]'
      }`}
    >
      {dotColor && <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />}
      <span>{count !== undefined ? `${label} (${count})` : label}</span>
    </button>
  );
}

interface StudentSearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function StudentSearchInput({ value, onChange }: StudentSearchInputProps) {
  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
        strokeWidth={1.8}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Student name, ID or seat number..."
        aria-label="Search student name, ID or seat number"
        className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-white pl-9 pr-9 text-[12.5px] text-[#101828] placeholder:text-[#98A2B3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus:border-[#2684E8] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search query"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      )}
    </div>
  );
}

interface AttendanceFilterControlsProps {
  shiftTabs: { id: OwnerAttendanceShiftFilter; label: string; count: number }[];
  activeShift: OwnerAttendanceShiftFilter;
  onSelectShift: (id: OwnerAttendanceShiftFilter) => void;
  statusTabs: {
    id: OwnerAttendanceStatusFilter;
    label: string;
    count?: number;
    dotColor?: 'green' | 'red';
  }[];
  activeStatus: OwnerAttendanceStatusFilter;
  onSelectStatus: (id: OwnerAttendanceStatusFilter) => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
}

export function AttendanceFilterControls({
  shiftTabs,
  activeShift,
  onSelectShift,
  statusTabs,
  activeStatus,
  onSelectStatus,
  searchQuery,
  onChangeSearch,
}: AttendanceFilterControlsProps) {
  return (
    <section aria-label="Attendance Filters and Search" className="space-y-2.5">
      {/* Shift Filters */}
      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {shiftTabs.map((tab) => (
          <ShiftFilterChip
            key={tab.id}
            label={tab.label}
            count={tab.count}
            isSelected={activeShift === tab.id}
            onClick={() => onSelectShift(tab.id)}
          />
        ))}
      </div>

      {/* Attendance Status Filters */}
      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {statusTabs.map((tab) => (
          <AttendanceStatusFilter
            key={tab.id}
            label={tab.label}
            count={tab.count}
            dotColor={tab.dotColor}
            isSelected={activeStatus === tab.id}
            onClick={() => onSelectStatus(tab.id)}
          />
        ))}
      </div>

      {/* Full-width Search Bar */}
      <StudentSearchInput value={searchQuery} onChange={onChangeSearch} />
    </section>
  );
}
