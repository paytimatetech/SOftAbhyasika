import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardEdit, QrCode, Radio } from 'lucide-react';
import { ATTENDANCE_DATES } from '../../data/mockAttendance';
import { fetchStaffAttendance } from '../../services/staffApi';
import type {
  AttendanceActivityRecord,
  AttendanceEventAction,
  AttendanceFilterTabId,
} from '../../types/dashboard';
import { AttendanceActivityCard } from './AttendanceActivityCard';
import { AttendanceFilterChip, AttendanceSearchBar } from './AttendanceFilters';
import { AttendanceHeader } from './AttendanceHeader';
import { AttendanceStatCard } from './AttendanceStatCard';
import { DateNavigator, ShiftSelectorChips } from './DateNavigator';
import { GateReaderStatus } from './GateReaderStatus';

interface AttendanceDashboardViewProps {
  selectedBranch: string;
  branchOptions: string[];
  refreshKey?: number;
  onBranchChange: (branch: string) => void;
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onScanQrClick: () => void;
  onManualPunchClick: () => void;
  onGateStatusClick: () => void;
  onEventAction: (record: AttendanceActivityRecord, action: AttendanceEventAction) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Staff Attendance Dashboard with systematic vertical hierarchy
 * and zero-gap activity cards across iPhone, Android, Tablet, and Laptop.
 */
export function AttendanceDashboardView({
  selectedBranch,
  branchOptions,
  refreshKey = 0,
  onBranchChange,
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
  onScanQrClick,
  onManualPunchClick,
  onGateStatusClick,
  onEventAction,
  onToast,
}: AttendanceDashboardViewProps) {
  const [dateIndex, setDateIndex] = useState(ATTENDANCE_DATES.length - 1);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<AttendanceFilterTabId>('all');
  const [events, setEvents] = useState<AttendanceActivityRecord[]>([]);
  const [stats, setStats] = useState({ present: 0, inCount: 0, outCount: 0 });
  const [liveBranches, setLiveBranches] = useState<string[]>(branchOptions);
  const [branchLabel, setBranchLabel] = useState(selectedBranch);

  const loadAttendance = useCallback(async () => {
    try {
      const data = await fetchStaffAttendance(selectedBranch);
      setEvents(data.events);
      setStats({
        present: data.stats.present,
        inCount: data.stats.inCount,
        outCount: data.stats.outCount,
      });
      setBranchLabel(data.branch);
      if (data.branchOptions.length > 0) {
        setLiveBranches(data.branchOptions);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load attendance logs');
    }
  }, [selectedBranch, onToast]);

  useEffect(() => {
    void loadAttendance();
  }, [loadAttendance, refreshKey]);

  const currentDate = ATTENDANCE_DATES[dateIndex];

  const filterTabs = useMemo(
    () => [
      { id: 'all' as const, label: `All Events (${events.length})` },
      { id: 'checkin' as const, label: `Check-in Only (${events.filter((e) => e.status === 'checkin' || e.status === 'override-checkin').length})` },
      { id: 'checkout' as const, label: `Check-out Only (${events.filter((e) => e.status === 'checkout' || e.status === 'auto-checkout').length})` },
    ],
    [events],
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return events.filter((item) => {
      if (
        activeTab === 'checkin' &&
        item.status !== 'checkin' &&
        item.status !== 'override-checkin'
      ) {
        return false;
      }
      if (
        activeTab === 'checkout' &&
        item.status !== 'checkout' &&
        item.status !== 'auto-checkout'
      ) {
        return false;
      }

      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.studentId.toLowerCase().includes(q) ||
        item.seat.toLowerCase().includes(q) ||
        item.zone.toLowerCase().includes(q)
      );
    });
  }, [events, activeTab, searchQuery]);

  return (
    <div className="flex w-full flex-col pb-20 md:pb-24">
      {/* AMS Application Header */}
      <AttendanceHeader
        selectedBranch={branchLabel}
        branchOptions={liveBranches}
        onBranchChange={onBranchChange}
        unreadNotifications={unreadNotifications}
        notificationsOpen={notificationsOpen}
        onNotificationClick={onNotificationClick}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-5 md:space-y-6 md:px-6 md:pt-6 lg:px-8">
        {/* Page Heading + Live Sync Status */}
        <section aria-label="Attendance Header" className="border-b border-[#EAECF0] pb-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[24px] font-semibold leading-[30px] tracking-[-0.02em] text-[#101828] md:text-[28px] md:leading-[34px]">
                Attendance
              </h2>
              <p className="mt-0.5 text-[13.5px] leading-[19px] text-[#667085] md:text-[14.5px]">
                Daily check-ins &amp; check-outs
              </p>
            </div>

            <button
              type="button"
              onClick={onScanQrClick}
              className="inline-flex shrink-0 items-center gap-2 rounded-[12px] bg-[#101828] px-4.5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_3px_8px_rgba(16,24,40,0.18)] transition-colors hover:bg-[#1D2939] active:scale-[0.98] md:px-5 md:py-3 md:text-[14px]"
            >
              <QrCode className="h-5 w-5" strokeWidth={1.9} />
              <span>Scan QR</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12.5px] md:text-[13px]">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#027A48]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
                Live Sync
              </span>
              <span className="text-[#D0D5DD]">•</span>
              <span className="text-[#667085]">Updated 2m ago</span>
            </div>

            <div className="inline-flex items-center gap-1.5 font-semibold text-[#101828]">
              <Radio className="h-4 w-4 text-[#12B76A]" strokeWidth={2} />
              <span>2 Gates Active</span>
            </div>
          </div>
        </section>

        {/* Systematic Date & Shift Controls */}
        <section
          aria-label="Date and Shift Selector"
          className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="w-full lg:max-w-[420px]">
            <DateNavigator
              dateLabel={currentDate.label}
              isCurrent={currentDate.isCurrent}
              disablePrev={dateIndex === 0}
              disableNext={dateIndex === ATTENDANCE_DATES.length - 1}
              onPrev={() => setDateIndex((i) => Math.max(0, i - 1))}
              onNext={() => setDateIndex((i) => Math.min(ATTENDANCE_DATES.length - 1, i + 1))}
            />
          </div>

          <ShiftSelectorChips
            branchLabel="Main (Pune Central)"
            shiftLabel="Morning (06:00 – 14:00)"
            onBranchChipClick={() => onToast('Branch filter: Main (Pune Central)')}
            onShiftChipClick={() => onToast('Shift window: Morning (06:00 – 14:00)')}
          />
        </section>

        {/* Equal-Width Attendance Statistics Row */}
        <section
          aria-label="Attendance Statistics"
          className="grid grid-cols-3 gap-2.5 sm:gap-3.5 md:gap-4"
        >
          <AttendanceStatCard
            label="Present"
            value={stats.present}
            description="on desks"
            indicator="present"
          />
          <AttendanceStatCard
            label="In"
            value={stats.inCount}
            description="entries total"
            indicator="in"
          />
          <AttendanceStatCard
            label="Out"
            value={stats.outCount}
            description="exits total"
            indicator="out"
          />
        </section>

        {/* Student Search & Filter Tabs */}
        <section
          aria-label="Search and Filter Attendance"
          className="space-y-3 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:space-y-0"
        >
          <div className="w-full lg:max-w-[440px]">
            <AttendanceSearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:px-0 md:pb-0">
            {filterTabs.map((tab) => (
              <AttendanceFilterChip
                key={tab.id}
                label={tab.label}
                selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              />
            ))}
          </div>
        </section>

        {/* Systematic Live Activity Stream (Zero-gap uniform rows) */}
        <section aria-label="Live Activity Stream" className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#475467]">
              LIVE ACTIVITY STREAM
            </h3>

            <button
              type="button"
              onClick={onManualPunchClick}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#EAECF0] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:bg-[#F7F8FA]"
            >
              <ClipboardEdit className="h-4 w-4 text-[#2684E8]" strokeWidth={1.85} />
              <span>Manual Punch</span>
            </button>
          </div>

          {filteredEvents.length > 0 ? (
            <div className="space-y-3.5">
              {filteredEvents.map((record) => (
                <AttendanceActivityCard
                  key={record.id}
                  record={record}
                  onAction={onEventAction}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <p className="text-[15px] font-semibold text-[#101828]">
                No attendance events match your filter
              </p>
              <p className="mt-1 text-[13px] text-[#667085]">
                Clear search or switch back to All Events (54).
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveTab('all');
                }}
                className="mt-4 rounded-[10px] bg-[#101828] px-4 py-2 text-[13px] font-semibold text-white"
              >
                Reset Filters
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Floating Gate Reader Status */}
      <GateReaderStatus onClick={onGateStatusClick} />
    </div>
  );
}
