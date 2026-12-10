interface ShiftInformationPanelProps {
  shiftName: string;
  hours: string;
}

/**
 * Light-grey shift window column inside the student card info panel.
 */
export function ShiftInformationPanel({ shiftName, hours }: ShiftInformationPanelProps) {
  return (
    <div className="min-w-0 border-l border-[#EAECF0] pl-3">
      <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#667085]">
        Shift Window
      </p>
      <p className="mt-1 truncate text-[12.5px] font-semibold text-[#101828]">{shiftName}</p>
      <p className="mt-0.5 truncate text-[11px] tabular-nums text-[#667085]">{hours}</p>
    </div>
  );
}
