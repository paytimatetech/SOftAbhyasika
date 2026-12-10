import {
  ArrowLeftRight,
  IdCard,
  Lock,
  Phone,
  PlusCircle,
  Wrench,
} from 'lucide-react';
import { SEAT_SHIFT_OPTIONS } from '../../data/mockSeats';
import type { BadgeVariant, SeatShiftId, SeatStatus, SeatTileData } from '../../types/dashboard';
import { StatusBadge } from '../StatusBadge';

/**
 * Reusable Maintenance/Allocation Status Badge for selected seat header.
 */
export function MaintenanceStatusBadge({ status }: { status: SeatStatus }) {
  const map: Record<SeatStatus, { label: string; variant: BadgeVariant }> = {
    occupied: { label: 'Occupied', variant: 'neutral' },
    available: { label: 'Available', variant: 'success' },
    reserved: { label: 'Reserved', variant: 'warning' },
    maintenance: { label: 'Maintenance', variant: 'danger' },
  };
  const cfg = map[status];

  return (
    <StatusBadge
      label={cfg.label}
      variant={cfg.variant}
      dot
      className={status === 'occupied' ? 'bg-[#101828] text-white border-[#101828]' : ''}
    />
  );
}

interface ShiftAllocationPanelProps {
  seat: SeatTileData;
  activeShift: SeatShiftId;
  onAllocateSlot: (shift: SeatShiftId) => void;
}

/**
 * Light-grey 3-column Shift Allocation Breakdown panel (Morning, Evening, Night).
 */
export function ShiftAllocationPanel({
  seat,
  activeShift,
  onAllocateSlot,
}: ShiftAllocationPanelProps) {
  return (
    <div className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
      <p className="mb-2.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#667085]">
        SHIFT ALLOCATION BREAKDOWN
      </p>

      <div className="grid grid-cols-3 gap-2">
        {SEAT_SHIFT_OPTIONS.map((shift) => {
          const slot = seat.shiftSlots[shift.id];
          const isCurrentShift = shift.id === activeShift;
          const isVacant = slot.tone === 'vacant';

          return (
            <div
              key={shift.id}
              className={`rounded-[10px] border p-2 transition-colors ${
                isCurrentShift
                  ? 'border-[#2684E8] bg-white shadow-[0_1px_2px_rgba(38,132,232,0.12)]'
                  : 'border-[#EAECF0] bg-white/80'
              }`}
            >
              <p className="truncate text-[10px] font-semibold text-[#667085]">
                {shift.windowLabel}
              </p>
              <p className="mt-1 truncate text-[12px] font-semibold text-[#101828]">
                {slot.assignee}
              </p>

              {isVacant ? (
                <button
                  type="button"
                  onClick={() => onAllocateSlot(shift.id)}
                  className="mt-1 inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#2684E8] hover:underline"
                >
                  {slot.subStatus}
                </button>
              ) : (
                <p
                  className={`mt-1 truncate text-[10.5px] font-semibold ${
                    slot.tone === 'active'
                      ? 'text-[#12B76A]'
                      : slot.tone === 'reserved'
                        ? 'text-[#B7791F]'
                        : 'text-[#D05C65]'
                  }`}
                >
                  {slot.subStatus}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface StudentAssignmentRowProps {
  student: NonNullable<SeatTileData['assignedStudent']>;
  onCall: () => void;
}

/**
 * Assigned student summary row with initials avatar, ID, membership, and call button.
 */
export function StudentAssignmentRow({ student, onCall }: StudentAssignmentRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#EAECF0] bg-white p-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#101828] text-[13px] font-semibold text-white ring-2 ring-[#F2F4F7]">
          {student.initials}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h4 className="truncate text-[13.5px] font-semibold text-[#101828]">{student.name}</h4>
            <span className="text-[11px] font-medium text-[#667085]">{student.studentId}</span>
          </div>
          <p className="truncate text-[11.5px] text-[#667085]">{student.membership}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onCall}
        aria-label={`Call ${student.name}`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
      >
        <Phone className="h-4 w-4" strokeWidth={1.85} />
      </button>
    </div>
  );
}

export function TransferSeatButton({
  label = 'Transfer Seat',
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2.5 text-[12.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0] active:scale-[0.99]"
    >
      <ArrowLeftRight className="h-4 w-4 text-[#344054]" strokeWidth={1.85} />
      <span>{label}</span>
    </button>
  );
}

export function ViewProfileButton({
  label = 'View Profile',
  onClick,
}: {
  label?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)] transition-colors hover:bg-[#1D2939] active:scale-[0.99]"
    >
      <IdCard className="h-4 w-4" strokeWidth={1.85} />
      <span>{label}</span>
    </button>
  );
}

interface SelectedSeatDetailCardProps {
  seat: SeatTileData;
  activeShift: SeatShiftId;
  onTransferSeat: (seat: SeatTileData) => void;
  onViewProfile: (seat: SeatTileData) => void;
  onAllocateSeat: (seat: SeatTileData, shift: SeatShiftId) => void;
  onCallStudent: (seat: SeatTileData) => void;
  onMarkIssue: (seat: SeatTileData) => void;
}

/**
 * Detailed white inspection card below the matrix reflecting Occupied, Available, Reserved,
 * or Maintenance states for the currently selected desk pod.
 */
export function SelectedSeatDetailCard({
  seat,
  activeShift,
  onTransferSeat,
  onViewProfile,
  onAllocateSeat,
  onCallStudent,
  onMarkIssue,
}: SelectedSeatDetailCardProps) {
  const shiftName =
    activeShift === 'morning'
      ? 'Morning Shift'
      : activeShift === 'evening'
        ? 'Evening Shift'
        : 'Night Shift';

  const indicatorDot =
    seat.status === 'available'
      ? 'bg-[#27845C]'
      : seat.status === 'reserved'
        ? 'bg-[#F79009]'
        : seat.status === 'maintenance'
          ? 'bg-[#D05C65]'
          : 'bg-[#12B76A]';

  return (
    <section
      aria-label="Selected Seat Details"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.05)]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${indicatorDot}`} />
            <h3 className="text-[16px] font-semibold leading-[22px] text-[#101828]">
              {seat.displayCode}
            </h3>
          </div>
          <p className="mt-0.5 text-[12px] text-[#667085]">{seat.zoneLabel}</p>
        </div>

        <MaintenanceStatusBadge status={seat.status} />
      </div>

      {/* Shift Allocation Breakdown */}
      <div className="mt-3.5">
        <ShiftAllocationPanel
          seat={seat}
          activeShift={activeShift}
          onAllocateSlot={(shiftId) => onAllocateSeat(seat, shiftId)}
        />
      </div>

      {/* Conditional Assignment / State Details */}
      <div className="mt-3.5">
        {seat.status === 'occupied' && seat.assignedStudent && (
          <StudentAssignmentRow
            student={seat.assignedStudent}
            onCall={() => onCallStudent(seat)}
          />
        )}

        {seat.status === 'available' && (
          <div className="rounded-[12px] border border-[#C6EBD8] bg-[#EAF5EF] p-3 text-[12px] text-[#27845C]">
            <p className="font-semibold">Desk ready for immediate allocation</p>
            <p className="mt-0.5 text-[11.5px]">
              No active conflicts in {shiftName}. Tap Allocate Seat to assign a member.
            </p>
          </div>
        )}

        {seat.status === 'reserved' && (
          <div className="rounded-[12px] border border-[#FCE1AE] bg-[#FFF4DE] p-3 text-[12px] text-[#B7791F]">
            <p className="font-semibold">Hold Active</p>
            <p className="mt-0.5 text-[11.5px]">{seat.reservedNote}</p>
          </div>
        )}

        {seat.status === 'maintenance' && (
          <div className="flex items-start gap-2.5 rounded-[12px] border border-[#F8D0D3] bg-[#FCEBEC] p-3 text-[12px] text-[#D05C65]">
            <Wrench className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.85} />
            <div>
              <p className="font-semibold">Maintenance Lock</p>
              <p className="mt-0.5 text-[11.5px]">{seat.maintenanceNote}</p>
            </div>
          </div>
        )}
      </div>

      {/* Seat Actions */}
      <div className="mt-3.5 flex items-center gap-2.5">
        {seat.status === 'occupied' ? (
          <>
            <TransferSeatButton onClick={() => onTransferSeat(seat)} />
            <ViewProfileButton onClick={() => onViewProfile(seat)} />
          </>
        ) : seat.status === 'available' ? (
          <button
            type="button"
            onClick={() => onAllocateSeat(seat, activeShift)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#101828] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D2939]"
          >
            <PlusCircle className="h-4 w-4" strokeWidth={1.9} />
            <span>Allocate {seat.displayCode} ({shiftName})</span>
          </button>
        ) : seat.status === 'reserved' ? (
          <>
            <TransferSeatButton label="Release Hold" onClick={() => onTransferSeat(seat)} />
            <ViewProfileButton label="Assign Member" onClick={() => onAllocateSeat(seat, activeShift)} />
          </>
        ) : (
          <button
            type="button"
            onClick={() => onMarkIssue(seat)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#101828] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D2939]"
          >
            <Wrench className="h-4 w-4" strokeWidth={1.9} />
            <span>Restore Seat to Available</span>
          </button>
        )}
      </div>

      {/* Footer Lock & Mark Issue row */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F2F4F7] pt-3 text-[11.5px]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#667085]">
          <Lock className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.85} />
          <span>
            {seat.status === 'maintenance'
              ? 'Desk disabled until maintenance clears.'
              : `Slot locked for ${shiftName}.`}
          </span>
        </span>

        <button
          type="button"
          onClick={() => onMarkIssue(seat)}
          className="shrink-0 font-semibold text-[#F04438] hover:underline"
        >
          {seat.status === 'maintenance' ? 'Clear Issue' : 'Mark Issue'}
        </button>
      </div>
    </section>
  );
}
