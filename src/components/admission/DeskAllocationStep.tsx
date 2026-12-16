import { CheckCircle2, Clock, Lock, MapPin } from 'lucide-react';
import { DropdownSelect, SectionHeader } from './FormElements';

export interface LiveAdmissionShift {
  id: string;
  name: string;
  timing: string;
  availabilityLabel: string;
}

export interface LiveAdmissionZone {
  id: 'hall-a' | 'hall-b' | 'silent';
  label: string;
  floorText: string;
  seats: {
    id: string;
    code: string;
    status: string;
    tag?: string;
  }[];
}

interface DeskAllocationStepProps {
  shifts: LiveAdmissionShift[];
  zones: LiveAdmissionZone[];
  lockerOptions: string[];
  selectedShiftId: string;
  onSelectShiftId: (id: string) => void;
  selectedZoneId: 'hall-a' | 'hall-b' | 'silent';
  onSelectZoneId: (id: 'hall-a' | 'hall-b' | 'silent') => void;
  selectedSeatCode: string;
  onSelectSeatCode: (code: string) => void;
  includeLocker: boolean;
  selectedLocker: string;
  onSelectLocker: (locker: string) => void;
  deskNotes: string;
}

/**
 * Step 3 of Student Admission: Interactive shift selection, zone filtering, and seat allocation matrix.
 */
export function DeskAllocationStep({
  shifts,
  zones,
  lockerOptions,
  selectedShiftId,
  onSelectShiftId,
  selectedZoneId,
  onSelectZoneId,
  selectedSeatCode,
  onSelectSeatCode,
  includeLocker,
  selectedLocker,
  onSelectLocker,
  deskNotes,
}: DeskAllocationStepProps) {
  const activeShift = shifts.find((s) => s.id === selectedShiftId) ?? shifts[0];
  const activeZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];

  const selectedSeatObj =
    activeZone?.seats.find((s) => s.code === selectedSeatCode) ??
    activeZone?.seats.find((s) => s.status === 'available');

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
      {/* Left: Shift Selector + Interactive Zone Seat Matrix */}
      <div className="space-y-4 lg:col-span-7">
        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader title="Select Study Shift" rightText="Morning Recommended" rightBadge />

          <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {shifts.map((shift) => {
              const isSelected = shift.id === selectedShiftId;
              return (
                <button
                  key={shift.id}
                  type="button"
                  onClick={() => onSelectShiftId(shift.id)}
                  className={`flex items-center justify-between gap-2 rounded-[12px] border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-[#101828] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.14)]'
                      : 'border-[#EAECF0] bg-[#F7F8FA] text-[#101828] hover:bg-white'
                  }`}
                >
                  <div>
                    <p className="text-[12.5px] font-semibold">{shift.name}</p>
                    <p
                      className={`mt-0.5 inline-flex items-center gap-1 text-[10.5px] ${
                        isSelected ? 'text-[#D0D5DD]' : 'text-[#667085]'
                      }`}
                    >
                      <Clock className="h-3 w-3" />
                      <span>{shift.timing}</span>
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isSelected
                        ? 'bg-[#12B76A] text-white'
                        : 'bg-[#EAF5EF] text-[#027A48]'
                    }`}
                  >
                    {shift.availabilityLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader title="Select Vacant Desk" rightText={activeZone?.floorText ?? ''} />

          {/* Study Hall Tabs */}
          <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {zones.map((zone) => {
              const isActive = zone.id === selectedZoneId;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    onSelectZoneId(zone.id);
                    const firstAvail = zone.seats.find((s) => s.status === 'available');
                    if (firstAvail) onSelectSeatCode(firstAvail.code);
                  }}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
                    isActive
                      ? 'border-[#101828] bg-[#101828] text-white'
                      : 'border-[#EAECF0] bg-[#F2F4F7] text-[#475467] hover:bg-white'
                  }`}
                >
                  {zone.label}
                </button>
              );
            })}
          </div>

          {/* Seat Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-3 text-[10.5px] font-medium text-[#667085]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2684E8]" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#101828]" />
              Occupied
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F04438]" />
              Maintenance
            </span>
          </div>

          {/* Seat Matrix Grid */}
          <div className="mt-3.5 grid grid-cols-4 gap-2 sm:gap-2.5">
            {(activeZone?.seats ?? []).map((seat) => {
              const isSelected = seat.code === selectedSeatCode;
              const isDisabled = seat.status !== 'available';

              const tileClass = isSelected
                ? 'border-[#2684E8] bg-[#EFF8FF] text-[#175CD3] ring-2 ring-[#2684E8]'
                : seat.status === 'available'
                  ? 'border-[#A6F4C5] bg-[#EAF5EF] text-[#027A48] hover:border-[#12B76A]'
                  : seat.status === 'occupied'
                    ? 'border-[#101828] bg-[#101828] text-white/80 opacity-85 cursor-not-allowed'
                    : 'border-[#FECDCA] bg-[#FCEBEC] text-[#B42318] opacity-80 cursor-not-allowed';

              return (
                <button
                  key={seat.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onSelectSeatCode(seat.code)}
                  className={`flex flex-col items-center justify-center rounded-[11px] border px-2 py-2.5 transition-all ${tileClass}`}
                >
                  <span className="text-[12.5px] font-bold">{seat.code}</span>
                  <span className="mt-0.5 truncate text-[9.5px] font-medium">
                    {isSelected
                      ? 'Selected'
                      : seat.status === 'available'
                        ? 'Vacant'
                        : seat.status === 'occupied'
                          ? 'Booked'
                          : 'Maint.'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right: Selected Desk Summary + Locker Allocation */}
      <div className="space-y-4 lg:col-span-5">
        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader title="Allocation Preview" rightText="Ready to Lock" />

          <div className="mt-3.5 rounded-[12px] border border-[#B2DDFF] bg-[#EFF8FF] p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#175CD3]">
                  SELECTED SEAT &amp; ZONE
                </p>
                <p className="mt-1 text-[17px] font-bold text-[#101828]">
                  Seat {selectedSeatObj?.code ?? selectedSeatCode}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#344054]">
                  <MapPin className="h-3.5 w-3.5 text-[#2684E8]" />
                  <span>
                    {activeZone?.label ?? ''} • {activeZone?.floorText ?? ''}
                  </span>
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#12B76A]" />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#B2DDFF]/70 pt-2.5 text-[11px] font-semibold text-[#101828]">
              <span className="rounded-full bg-white px-2.5 py-0.5">
                {activeShift?.name ?? 'Shift'} ({activeShift?.timing ?? ''})
              </span>
              {selectedSeatObj?.tag && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[#175CD3]">
                  {selectedSeatObj.tag}
                </span>
              )}
            </div>
          </div>

          {deskNotes && (
            <div className="mt-3 rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[11.5px] text-[#475467]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
                Reader Preference Note (Step 1)
              </p>
              <p className="mt-1">{deskNotes}</p>
            </div>
          )}
        </section>

        <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
          <SectionHeader
            title="Locker Assignment"
            rightText={includeLocker ? 'Included in Plan' : 'Not Selected'}
          />

          <div className="mt-3.5">
            {includeLocker ? (
              <DropdownSelect
                label="Choose Vacant Locker"
                value={selectedLocker}
                options={lockerOptions}
                onChange={onSelectLocker}
                helperText="Master locker key issued at front desk upon payment."
              />
            ) : (
              <div className="flex items-start gap-2.5 rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[11.5px] text-[#667085]">
                <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Personal Locker add-on is not enabled in Step 2. Student can request a locker
                  later from desk #01.
                </span>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
