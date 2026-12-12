import { Building2, Calendar, ChevronDown, QrCode, SlidersHorizontal, User } from 'lucide-react';
import { OWNER_ATTENDANCE_DATES } from '../../data/mockOwnerAttendance';

interface AttendanceDateSelectorProps {
  selectedDate: string;
  onChangeDate: (date: string) => void;
}

/**
 * Compact date selector for the Owner Attendance Log live sync banner.
 */
export function AttendanceDateSelector({
  selectedDate,
  onChangeDate,
}: AttendanceDateSelectorProps) {
  return (
    <div className="relative inline-flex items-center">
      <Calendar
        className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#475467]"
        strokeWidth={1.9}
      />
      <select
        aria-label="Select attendance date"
        value={selectedDate}
        onChange={(e) => onChangeDate(e.target.value)}
        className="appearance-none rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] py-1.5 pl-8 pr-7 text-[11px] font-semibold text-[#101828] transition-colors hover:bg-white focus:border-[#2684E8] focus:outline-none"
      >
        {OWNER_ATTENDANCE_DATES.map((dt) => (
          <option key={dt} value={dt}>
            {dt}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#667085]"
        strokeWidth={2}
      />
    </div>
  );
}

interface BranchLiveSyncBannerProps {
  selectedDate: string;
  onChangeDate: (date: string) => void;
}

/**
 * Horizontal Branch & Live Turnstile Sync card with calendar date selector.
 */
export function BranchLiveSyncBanner({
  selectedDate,
  onChangeDate,
}: BranchLiveSyncBannerProps) {
  return (
    <section
      aria-label="Branch Live Turnstile Sync"
      className="flex flex-wrap items-center justify-between gap-2.5 rounded-[14px] border border-[#EAECF0] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex items-center gap-2 text-[11.5px] font-semibold text-[#101828]">
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A] ring-2 ring-[#EAF5EF]" />
        <span>Main Branch • Live Turnstile Sync</span>
      </div>

      <AttendanceDateSelector selectedDate={selectedDate} onChangeDate={onChangeDate} />
    </section>
  );
}

interface OwnerAttendanceHeaderProps {
  onScanQrClick: () => void;
  onFilterSettingsClick: () => void;
  onProfileClick: () => void;
}

/**
 * Compact Owner Attendance Log application header.
 */
export function OwnerAttendanceHeader({
  onScanQrClick,
  onFilterSettingsClick,
  onProfileClick,
}: OwnerAttendanceHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#EAECF0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
        {/* Left: Label + Branch + Page Title */}
        <div className="min-w-0">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#2684E8]">
            ATTENDANCE LOG — ABHYASIKA OWNER
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <h1 className="text-[18px] font-semibold leading-tight text-[#101828] sm:text-[19px]">
              Attendance Log
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2 py-0.5 text-[10.5px] font-medium text-[#475467]">
              <Building2 className="h-3 w-3 text-[#667085]" strokeWidth={1.9} />
              <span>Main Branch</span>
            </span>
          </div>
        </div>

        {/* Right Actions: QR/scan, Filter/settings, Owner profile */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onScanQrClick}
            aria-label="Open QR Turnstile Scanner"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <QrCode className="h-4 w-4" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={onFilterSettingsClick}
            aria-label="Attendance Filter Rules"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open Owner Profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.1)] transition-colors hover:bg-[#1D2939]"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </header>
  );
}
