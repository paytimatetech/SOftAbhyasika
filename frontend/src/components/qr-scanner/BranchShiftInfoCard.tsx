import { ChevronDown, LogOut } from 'lucide-react';
import { QR_BRANCH_OPTIONS, QR_SHIFT_OPTIONS } from '../../data/mockQrScanner';

interface CapacityProgressBarProps {
  percent: number;
}

/**
 * Horizontal capacity bar using dark navy fill against light grey background.
 */
export function CapacityProgressBar({ percent }: CapacityProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 w-full overflow-hidden rounded-full bg-[#DCE0E8]"
    >
      <div
        style={{ width: `${clamped}%` }}
        className="h-full rounded-full bg-[#101828] transition-all duration-300"
      />
    </div>
  );
}

interface BranchShiftInfoCardProps {
  selectedBranch: string;
  onBranchChange: (branch: string) => void;
  selectedShift: string;
  onShiftChange: (shift: string) => void;
  checkedInCount: number;
  totalCount: number;
  onLogoutClick: () => void;
}

/**
 * Light-grey Branch & Shift Information card displaying active session selectors, logout action, and 65% capacity progress.
 */
export function BranchShiftInfoCard({
  selectedBranch,
  onBranchChange,
  selectedShift,
  onShiftChange,
  checkedInCount,
  totalCount,
  onLogoutClick,
}: BranchShiftInfoCardProps) {
  const capacityPct = Math.round((checkedInCount / totalCount) * 100);

  return (
    <section
      aria-label="Branch and Shift Information"
      className="rounded-[16px] border border-[#EAECF0] bg-[#F2F4F7] p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4"
    >
      {/* Top Row: Branch & Shift Selectors + Log out */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative inline-flex items-center">
            <select
              aria-label="Select Branch"
              value={selectedBranch}
              onChange={(e) => onBranchChange(e.target.value)}
              className="appearance-none rounded-[9px] border border-[#EAECF0] bg-white py-1.5 pl-2.5 pr-7 text-[11.5px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
            >
              {QR_BRANCH_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#667085]"
              strokeWidth={2}
            />
          </div>

          <div className="relative inline-flex items-center">
            <select
              aria-label="Select Shift"
              value={selectedShift}
              onChange={(e) => onShiftChange(e.target.value)}
              className="appearance-none rounded-[9px] border border-[#EAECF0] bg-white py-1.5 pl-2.5 pr-7 text-[11.5px] font-medium text-[#344054] focus:border-[#2684E8] focus:outline-none"
            >
              {QR_SHIFT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#667085]"
              strokeWidth={2}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onLogoutClick}
          className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-[11px] font-semibold text-[#475467] transition-colors hover:bg-white hover:text-[#101828]"
        >
          <span>Log out</span>
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.9} />
        </button>
      </div>

      {/* Counter & Capacity */}
      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between text-[11.5px]">
          <span className="font-semibold text-[#101828]">
            {checkedInCount} / {totalCount} Checked In Today
          </span>
          <span className="font-semibold text-[#475467]">{capacityPct}% Capacity</span>
        </div>

        <CapacityProgressBar percent={capacityPct} />
      </div>
    </section>
  );
}
