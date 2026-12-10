import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/**
 * Full-width rounded search field with left search icon and optional clear trigger.
 */
export function SearchBar({
  value,
  onChange,
  placeholder = 'Search name, phone or student ID...',
}: SearchBarProps) {
  return (
    <div className="relative flex items-center">
      <Search
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667085]"
        strokeWidth={1.75}
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search students"
        className="w-full rounded-[12px] border border-[#EAECF0] bg-white py-2.5 pl-10 pr-9 text-[13px] text-[#101828] placeholder:text-[#98A2B3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}
