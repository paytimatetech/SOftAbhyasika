import { Search, X } from 'lucide-react';

interface AttendanceSearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Full-width rounded search bar for finding students by name, ID, or seat.
 */
export function AttendanceSearchBar({ value, onChange }: AttendanceSearchBarProps) {
  return (
    <div className="relative flex items-center">
      <Search
        className="pointer-events-none absolute left-4 h-[18px] w-[18px] text-[#667085]"
        strokeWidth={1.85}
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search student, ID (STU-1024), or seat (A-12)..."
        aria-label="Search attendance records"
        className="w-full rounded-[12px] border border-[#EAECF0] bg-white py-3 pl-11 pr-10 text-[13.5px] text-[#101828] placeholder:text-[#98A2B3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 flex h-6 w-6 items-center justify-center rounded-full text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]"
        >
          <X className="h-4 w-4" strokeWidth={1.85} />
        </button>
      )}
    </div>
  );
}

interface AttendanceFilterChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

/**
 * Filter pill tab for All Events, Check-in Only, and Check-out Only.
 */
export function AttendanceFilterChip({ label, selected, onClick }: AttendanceFilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors ${
        selected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.14)]'
          : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F7F8FA] hover:text-[#101828]'
      }`}
    >
      {label}
    </button>
  );
}
