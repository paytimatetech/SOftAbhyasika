import { ChevronDown, MapPin, User } from 'lucide-react';

interface OwnerBranchSelectorProps {
  value: string;
  options: string[];
  onChange: (branch: string) => void;
}

/**
 * Reusable branch selector pill for Owner Administration.
 */
export function OwnerBranchSelector({ value, options, onChange }: OwnerBranchSelectorProps) {
  return (
    <label className="relative flex w-full items-center rounded-[12px] border border-[#EAECF0] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:w-auto sm:min-w-[215px]">
      <MapPin className="mr-2 h-4 w-4 shrink-0 text-[#2684E8]" strokeWidth={1.85} />
      <select
        aria-label="Owner branch selector"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none truncate bg-transparent pr-5 text-[12.5px] font-semibold text-[#101828] focus:outline-none"
      >
        {options.map((branch) => (
          <option key={branch} value={branch}>
            {branch}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#667085]"
        strokeWidth={1.85}
      />
    </label>
  );
}

interface OwnerApplicationHeaderProps {
  selectedBranch: string;
  branchOptions: string[];
  onBranchChange: (branch: string) => void;
  onProfileClick: () => void;
}

/**
 * Sticky Owner Application Header with green Settings indicator, OWNER badge, profile icon,
 * plus the Settings page heading and Branch selector block below.
 */
export function OwnerApplicationHeader({
  selectedBranch,
  branchOptions,
  onBranchChange,
  onProfileClick,
}: OwnerApplicationHeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#12B76A] opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-[#101828]">
              Settings
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-[6px] border border-[#101828] bg-[#101828] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-white">
              OWNER
            </span>

            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Owner profile"
              className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Heading + Description + Branch Selector */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 pt-4 md:flex-row md:items-end md:justify-between md:px-6 md:pt-5 lg:px-8">
        <div>
          <h1 className="text-[20px] font-semibold leading-[26px] tracking-[-0.02em] text-[#101828] md:text-[24px]">
            Settings
          </h1>
          <p className="mt-0.5 text-[12px] leading-[17px] text-[#667085] md:text-[13px]">
            Study hall controls, operational rules &amp; access permissions.
          </p>
        </div>

        <OwnerBranchSelector
          value={selectedBranch}
          options={branchOptions}
          onChange={onBranchChange}
        />
      </div>
    </>
  );
}
