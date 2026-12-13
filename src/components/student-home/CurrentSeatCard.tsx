import { Armchair, Building2, Clock, MapPin, QrCode, Users } from 'lucide-react';

interface CurrentSeatCardProps {
  onViewSeat: () => void;
  onRequestChange: () => void;
  onOpenDeskQr: () => void;
}

/**
 * Prominent My Seat / Current Allocation card displaying Desk A-24, Quiet Pod, shift/room/branch details, and action buttons.
 */
export function CurrentSeatCard({
  onViewSeat,
  onRequestChange,
  onOpenDeskQr,
}: CurrentSeatCardProps) {
  return (
    <section
      aria-label="My Seat Allocation"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_2px_8px_rgba(16,24,40,0.04)] sm:p-5"
    >
      {/* Card Header */}
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
        <span className="text-[#101828]">MY SEAT</span>
        <span>•</span>
        <span>Floor 1 • Desk A-24</span>
      </div>

      {/* Assigned Desk Row */}
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-medium text-[#667085]">Assigned Desk</p>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="text-[24px] font-bold leading-none tracking-[-0.02em] text-[#101828]">
              A-24
            </span>
            <span className="rounded-full bg-[#DCE6FF] px-2 py-0.5 text-[10px] font-semibold text-[#101828]">
              Quiet Pod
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
            <span className="font-semibold text-[#101828]">Morning Shift</span>
            <span className="ml-1.5 text-[10px] text-[#667085]">
              6:00 AM – 12:00 PM
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-2 text-[#667085]">
            <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
            <span className="font-medium">Room</span>
          </div>
          <div className="text-right">
            <span className="font-semibold text-[#101828]">Room A</span>
            <span className="ml-1.5 text-[10px] text-[#667085]">Quiet Study Hall</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-2 text-[#667085]">
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
            <span className="font-medium">Branch</span>
          </div>
          <span className="truncate text-right font-semibold text-[#101828]">
            Main Branch (FC Road, Pune)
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
          <span>View Seat</span>
        </button>

        <button
          type="button"
          onClick={onRequestChange}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-4 py-2.5 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <Users className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.9} />
          <span>Request Change</span>
        </button>
      </div>
    </section>
  );
}
