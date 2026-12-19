import { Armchair, Building2, Clock, MapPin, QrCode, Users } from 'lucide-react';

interface CurrentSeatCardProps {
  seatCode?: string | null;
  hallName?: string | null;
  zoneTag?: string | null;
  shiftName?: string | null;
  shiftTiming?: string | null;
  branchName?: string | null;
  onViewSeat: () => void;
  onRequestChange: () => void;
  onOpenDeskQr: () => void;
}

/**
 * Displays the authenticated student's real assigned desk/shift/branch (or pending assignment state).
 */
export function CurrentSeatCard({
  seatCode,
  hallName,
  zoneTag,
  shiftName,
  shiftTiming,
  branchName,
  onViewSeat,
  onRequestChange,
  onOpenDeskQr,
}: CurrentSeatCardProps) {
  const hasSeat = Boolean(seatCode);

  return (
    <section
      aria-label="My Seat Allocation"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_2px_8px_rgba(16,24,40,0.04)] sm:p-5"
    >
      {/* Card Header */}
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
        <span className="text-[#101828]">MY SEAT</span>
        <span>•</span>
        <span>{hasSeat ? `Desk ${seatCode}` : 'Pending Desk Allocation'}</span>
      </div>

      {/* Assigned Desk Row */}
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-medium text-[#667085]">Assigned Desk</p>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="text-[24px] font-bold leading-none tracking-[-0.02em] text-[#101828]">
              {hasSeat ? seatCode : 'Unassigned'}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                hasSeat
                  ? 'bg-[#DCE6FF] text-[#101828]'
                  : 'bg-[#FFF4DE] text-[#B54708]'
              }`}
            >
              {hasSeat ? zoneTag || 'Study Zone' : 'Enquiry'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenDeskQr}
          aria-label="Desk pass preview"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-[#EAECF0] bg-[#F2F4F7] text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <QrCode className="h-4.5 w-4.5" strokeWidth={1.85} />
        </button>
      </div>

      {/* Allocation Details Light-Grey Box */}
      <div className="mt-3.5 divide-y divide-[#EAECF0] rounded-[12px] bg-[#F2F4F7] px-3 py-1 text-[11px]">
        <div className="flex items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-2 text-[#667085]">
            <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
            <span className="font-medium">Shift</span>
          </div>
          <div className="text-right">
            <span className="font-semibold text-[#101828]">
              {shiftName || 'Not Selected'}
            </span>
            {shiftTiming && (
              <span className="ml-1.5 text-[10px] text-[#667085]">
                {shiftTiming}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-2 text-[#667085]">
            <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
            <span className="font-medium">Hall</span>
          </div>
          <div className="text-right">
            <span className="font-semibold text-[#101828]">
              {hallName || 'Visit Front Desk'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-2 text-[#667085]">
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
            <span className="font-medium">Branch</span>
          </div>
          <span className="truncate text-right font-semibold text-[#101828]">
            {branchName || 'Main Branch'}
          </span>
        </div>
      </div>

      {/* Card Action Buttons */}
      <div className="mt-3.5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onViewSeat}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#101828] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
        >
          <Armchair className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span>{hasSeat ? 'View Seat' : 'View Membership'}</span>
        </button>

        <button
          type="button"
          onClick={onRequestChange}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-4 py-2.5 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <Users className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.9} />
          <span>{hasSeat ? 'Request Change' : 'Request Seat'}</span>
        </button>
      </div>
    </section>
  );
}
