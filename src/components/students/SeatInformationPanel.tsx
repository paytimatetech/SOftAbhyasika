interface SeatInformationPanelProps {
  label?: string;
  seatValue: string;
  locationDetail: string;
}

/**
 * Light-grey seat assignment column inside the student card info panel.
 */
export function SeatInformationPanel({
  label = 'Seat Assignment',
  seatValue,
  locationDetail,
}: SeatInformationPanelProps) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#667085]">{label}</p>
      <p className="mt-1 truncate text-[12.5px] font-semibold text-[#101828]">{seatValue}</p>
      <p className="mt-0.5 truncate text-[11px] text-[#667085]">{locationDetail}</p>
    </div>
  );
}
