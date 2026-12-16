import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronDown, MapPin, User } from 'lucide-react';
import {
  SEAT_SHIFT_OPTIONS,
  STUDY_HALL_TABS,
} from '../../data/mockSeats';
import {
  allocateSeatApi,
  fetchStaffSeats,
  toggleSeatMaintenanceApi,
} from '../../services/staffApi';
import type { SeatShiftId, SeatTileData, StudyHallId } from '../../types/dashboard';
import { NotificationIcon } from '../NotificationIcon';
import {
  DateSelector,
  SeatStatusLegend,
  ShiftSegmentedControl,
} from './DateShiftControl';
import { OccupancyStatisticCard } from './OccupancyStatisticCard';
import { SeatMatrixCard } from './SeatMatrixCard';
import { SelectedSeatDetailCard } from './SelectedSeatDetailCard';
import { StudyHallTab } from './StudyHallTab';

interface SeatManagementViewProps {
  selectedBranch: string;
  branchOptions: string[];
  onBranchChange: (branch: string) => void;
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onTransferSeat: (seat: SeatTileData) => void;
  onViewProfile: (seat: SeatTileData) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Seat Management & Zone Occupancy dashboard (Screen 06).
 */
export function SeatManagementView({
  selectedBranch,
  branchOptions,
  onBranchChange,
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onProfileClick,
  onTransferSeat,
  onViewProfile,
  onToast,
}: SeatManagementViewProps) {
  const [matrices, setMatrices] = useState<Record<StudyHallId, SeatTileData[]>>({
    'hall-a': [],
    'hall-b': [],
    'silent-cubicles': [],
  });
  const [liveBranchOptions, setLiveBranchOptions] = useState<string[]>(branchOptions);
  const [activeHall, setActiveHall] = useState<StudyHallId>('hall-a');
  const [activeShift, setActiveShift] = useState<SeatShiftId>('morning');
  const [selectedSeatByHall, setSelectedSeatByHall] = useState<Record<StudyHallId, string>>({
    'hall-a': '',
    'hall-b': '',
    'silent-cubicles': '',
  });

  const loadSeats = useCallback(async () => {
    try {
      const data = await fetchStaffSeats(selectedBranch);
      setMatrices(data.matrices);
      if (data.branchOptions.length > 0) {
        setLiveBranchOptions(data.branchOptions);
      }
      setSelectedSeatByHall((prev) => ({
        'hall-a':
          prev['hall-a'] && data.matrices['hall-a'].some((s) => s.id === prev['hall-a'])
            ? prev['hall-a']
            : data.matrices['hall-a'][0]?.id ?? '',
        'hall-b':
          prev['hall-b'] && data.matrices['hall-b'].some((s) => s.id === prev['hall-b'])
            ? prev['hall-b']
            : data.matrices['hall-b'][0]?.id ?? '',
        'silent-cubicles':
          prev['silent-cubicles'] &&
          data.matrices['silent-cubicles'].some((s) => s.id === prev['silent-cubicles'])
            ? prev['silent-cubicles']
            : data.matrices['silent-cubicles'][0]?.id ?? '',
      }));
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load seat matrix');
    }
  }, [selectedBranch, onToast]);

  useEffect(() => {
    void loadSeats();
  }, [loadSeats]);

  const currentHallMeta = STUDY_HALL_TABS.find((h) => h.id === activeHall) ?? STUDY_HALL_TABS[0];

  // Dynamically map seat tiles when Evening or Night shift is selected
  const currentSeats = useMemo(() => {
    const baseSeats = matrices[activeHall];
    if (activeShift === 'morning') return baseSeats;

    return baseSeats.map((seat) => {
      if (seat.status === 'maintenance') return seat;

      const slot = seat.shiftSlots[activeShift];
      if (slot.tone === 'vacant') {
        return { ...seat, status: 'available' as const, shortLabel: 'Free' };
      }
      if (slot.tone === 'reserved') {
        return {
          ...seat,
          status: 'reserved' as const,
          shortLabel: activeShift === 'night' ? 'STU-711' : 'Hold',
          reservedNote: `Reserved for ${activeShift} shift (${slot.assignee}).`,
        };
      }
      return seat;
    });
  }, [matrices, activeHall, activeShift]);

  const selectedSeatId = selectedSeatByHall[activeHall];
  const selectedSeat =
    currentSeats.find((s) => s.id === selectedSeatId) ?? currentSeats[0];

  const statValues = useMemo(() => {
    const allSeats = [
      ...matrices['hall-a'],
      ...matrices['hall-b'],
      ...matrices['silent-cubicles'],
    ];
    const source = activeHall === 'hall-a' && allSeats.length > 0 ? allSeats : currentSeats;
    const total = Math.max(source.length, 1);
    const avail = source.filter((s) => s.status === 'available').length;
    const occ = source.filter((s) => s.status === 'occupied').length;
    const maint = source.filter((s) => s.status === 'maintenance').length;
    return {
      total: String(source.length).padStart(2, '0'),
      available: String(avail).padStart(2, '0'),
      availableDesc: `${Math.round((avail / total) * 100)}% Free`,
      occupied: String(occ).padStart(2, '0'),
      occupiedDesc: `${Math.round((occ / total) * 100)}% Full`,
      maint: String(maint).padStart(2, '0'),
    };
  }, [matrices, currentSeats, activeHall]);

  const handleToggleIssue = async (seat: SeatTileData) => {
    const nextIsMaintenance = seat.status !== 'maintenance';
    try {
      await toggleSeatMaintenanceApi(seat.id, nextIsMaintenance);
      await loadSeats();
      onToast(
        nextIsMaintenance
          ? `${seat.displayCode} marked for Maintenance`
          : `${seat.displayCode} restored to Available`,
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to update seat status');
    }
  };

  const handleAllocateSeat = async (seat: SeatTileData, shift: SeatShiftId) => {
    const query = window.prompt(
      `Enter Student Code (e.g. STU-1089) or full name to assign Seat ${seat.displayCode}:`,
    );
    if (!query || !query.trim()) {
      onTransferSeat(seat);
      return;
    }
    try {
      const res = await allocateSeatApi(seat.id, query.trim(), shift);
      await loadSeats();
      onToast(`Assigned Seat ${res.seatCode} to ${res.assignedTo} (${res.studentCode})`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to allocate seat');
    }
  };

  return (
    <div className="flex w-full flex-col">
      {/* 2. White Application Header */}
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
              <BookOpen className="h-5 w-5" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase leading-[12px] tracking-[0.06em] text-[#2684E8]">
                AMS STAFF
              </p>
              <h1 className="truncate text-[17px] font-semibold leading-[22px] tracking-[-0.015em] text-[#101828] md:text-[19px]">
                Seats
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <NotificationIcon
              unreadCount={unreadNotifications}
              hasUnread={unreadNotifications > 0}
              onClick={onNotificationClick}
              isActive={notificationsOpen}
            />
            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Staff profile"
              className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <User className="h-[19px] w-[19px]" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:space-y-5 md:px-6 md:pt-5 lg:px-8">
        {/* 3. Page Heading + Branch Selector */}
        <section
          aria-label="Seat Management Heading"
          className="flex flex-wrap items-start justify-between gap-3"
        >
          <div>
            <h2 className="text-[20px] font-semibold leading-[26px] tracking-[-0.02em] text-[#101828] md:text-[24px]">
              Seat Management
            </h2>
            <p className="mt-0.5 text-[12.5px] leading-[18px] text-[#667085] md:text-[13.5px]">
              Monitor desk allocations &amp; real-time occupancy.
            </p>
          </div>

          <label className="relative flex shrink-0 items-center rounded-[11px] border border-[#EAECF0] bg-white px-3 py-2 text-[12.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <MapPin className="mr-1.5 h-3.5 w-3.5 shrink-0 text-[#2684E8]" strokeWidth={1.9} />
            <select
              aria-label="Branch selector"
              value={selectedBranch}
              onChange={(e) => onBranchChange(e.target.value)}
              className="appearance-none bg-transparent pr-5 text-[12.5px] font-semibold text-[#101828] focus:outline-none"
            >
              {liveBranchOptions.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#667085]"
              strokeWidth={1.85}
            />
          </label>
        </section>

        {/* 4. Seat Statistics (4 equal cards in one horizontal row) */}
        <section
          aria-label="Seat Occupancy Statistics"
          className="grid grid-cols-4 gap-2 sm:gap-3"
        >
          <OccupancyStatisticCard
            label="TOTAL"
            value={statValues.total}
            description="Capacity"
            variant="total"
          />
          <OccupancyStatisticCard
            label="AVAILABLE"
            value={statValues.available}
            description={statValues.availableDesc}
            variant="available"
          />
          <OccupancyStatisticCard
            label="OCCUPIED"
            value={statValues.occupied}
            description={statValues.occupiedDesc}
            variant="occupied"
          />
          <OccupancyStatisticCard
            label="MAINT."
            value={statValues.maint}
            description="Inactive"
            variant="maintenance"
          />
        </section>

        {/* 5. Study Hall Selection Tabs */}
        <section aria-label="Study Hall Selection">
          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {STUDY_HALL_TABS.map((hall) => (
              <StudyHallTab
                key={hall.id}
                label={hall.label}
                selected={activeHall === hall.id}
                onClick={() => setActiveHall(hall.id)}
              />
            ))}
          </div>
        </section>

        {/* 6. Date & Shift Selector + 7. Seat Status Legend */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
          <section
            aria-label="Date and Shift Selection"
            className="space-y-3 rounded-[16px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] lg:col-span-7"
          >
            <DateSelector dateLabel="Today, Oct 24" badgeText="Live Shift" />
            <ShiftSegmentedControl
              value={activeShift}
              options={SEAT_SHIFT_OPTIONS}
              onChange={(shift) => setActiveShift(shift)}
            />
          </section>

          <section aria-label="Seat Status Legend" className="lg:col-span-5">
            <SeatStatusLegend />
          </section>
        </div>

        {/* 8. Hall Seat Matrix & 9. Selected Seat Details (Stacked on Mobile/Tablet, 2-col on Laptop) */}
        <div className="grid grid-cols-1 items-start gap-4 pb-4 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <SeatMatrixCard
              hallTitle={currentHallMeta.label.replace('Study ', '')}
              subtitle={currentHallMeta.subtitle}
              seats={currentSeats}
              selectedSeatId={selectedSeat?.id ?? ''}
              onSelectSeat={(seat) =>
                setSelectedSeatByHall((prev) => ({ ...prev, [activeHall]: seat.id }))
              }
            />
          </div>

          <div className="lg:col-span-5">
            {selectedSeat ? (
              <SelectedSeatDetailCard
                seat={selectedSeat}
                activeShift={activeShift}
                onTransferSeat={onTransferSeat}
                onViewProfile={onViewProfile}
                onAllocateSeat={handleAllocateSeat}
                onCallStudent={(seat) =>
                  onToast(
                    `Calling ${seat.assignedStudent?.name ?? 'member'} (${seat.assignedStudent?.phone ?? ''})`,
                  )
                }
                onMarkIssue={handleToggleIssue}
              />
            ) : (
              <div className="rounded-[16px] border border-[#EAECF0] bg-white p-6 text-center text-[13px] text-[#667085]">
                Loading desk layout from PostgreSQL...
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
