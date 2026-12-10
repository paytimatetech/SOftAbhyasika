import { MousePointerClick } from 'lucide-react';
import { SEAT_MATRIX_COLUMNS } from '../../data/mockSeats';
import type { SeatStatus, SeatTileData } from '../../types/dashboard';

interface SeatTileProps {
  seat: SeatTileData;
  isSelected: boolean;
  onSelect: (seat: SeatTileData) => void;
}

const SEAT_TILE_CLASSES: Record<SeatStatus, string> = {
  available: 'border-[#C6EBD8] bg-[#EAF5EF] text-[#27845C] hover:bg-[#DCF0E5]',
  occupied: 'border-[#101828] bg-[#101828] text-white hover:bg-[#1D2939]',
  reserved: 'border-[#FCE1AE] bg-[#FFF4DE] text-[#B7791F] hover:bg-[#FEEBC8]',
  maintenance: 'border-[#F8D0D3] bg-[#FCEBEC] text-[#D05C65] hover:bg-[#FADADC]',
};

/**
 * Compact rounded rectangular seat pod showing seat number and short occupant/status label.
 */
export function SeatTile({ seat, isSelected, onSelect }: SeatTileProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(seat)}
      aria-pressed={isSelected}
      aria-label={`${seat.displayCode} — ${seat.shortLabel} (${seat.status})`}
      className={`flex min-h-[48px] flex-col items-center justify-center rounded-[9px] border px-1 py-1.5 text-center transition-all active:scale-[0.97] ${
        seat.colSpan === 2 ? 'col-span-2' : ''
      } ${SEAT_TILE_CLASSES[seat.status]} ${
        isSelected
          ? 'ring-2 ring-[#2684E8] ring-offset-2 ring-offset-white shadow-[0_4px_10px_rgba(38,132,232,0.28)]'
          : ''
      }`}
    >
      <span className="text-[11.5px] font-bold leading-[14px] tracking-tight">{seat.code}</span>
      <span
        className={`mt-0.5 max-w-full truncate px-0.5 text-[9.5px] font-medium leading-[12px] ${
          seat.status === 'occupied' ? 'text-[#D0D5DD]' : 'opacity-90'
        }`}
      >
        {seat.shortLabel}
      </span>
    </button>
  );
}

interface SeatMatrixCardProps {
  hallTitle: string;
  subtitle: string;
  seats: SeatTileData[];
  selectedSeatId: string;
  onSelectSeat: (seat: SeatTileData) => void;
}

/**
 * Large white card rendering the 6-column interactive desk pods seating matrix.
 */
export function SeatMatrixCard({
  hallTitle,
  subtitle,
  seats,
  selectedSeatId,
  onSelectSeat,
}: SeatMatrixCardProps) {
  return (
    <section
      aria-label={`${hallTitle} Matrix`}
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.05)]"
    >
      {/* Matrix Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#F2F4F7] pb-3">
        <div>
          <h3 className="text-[14.5px] font-semibold leading-[20px] text-[#101828]">
            {hallTitle} Matrix
          </h3>
          <p className="text-[11.5px] text-[#667085]">{subtitle}</p>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-medium text-[#475467]">
          <MousePointerClick className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.85} />
          <span>Tap to inspect</span>
        </span>
      </div>

      {/* 6 Column Headers */}
      <div className="mt-3 grid grid-cols-6 gap-1.5 text-center sm:gap-2">
        {SEAT_MATRIX_COLUMNS.map((col) => (
          <span
            key={col}
            className="text-[10px] font-bold tracking-[0.06em] text-[#98A2B3] tabular-nums"
          >
            {col}
          </span>
        ))}
      </div>

      {/* 6-Column Seat Grid */}
      <div className="mt-2 grid grid-cols-6 gap-1.5 sm:gap-2">
        {seats.map((seat) => (
          <SeatTile
            key={seat.id}
            seat={seat}
            isSelected={seat.id === selectedSeatId}
            onSelect={onSelectSeat}
          />
        ))}
      </div>
    </section>
  );
}
