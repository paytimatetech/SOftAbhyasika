import { Lock } from 'lucide-react';

/**
 * Shift Status Bar displaying Front-Desk & Shift dark navy chip plus Live Sync and Auto-lock status.
 */
export function ShiftStatusBar() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#EAECF0] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#101828] px-3 py-1 text-[11.5px] font-semibold text-white">
        <span>Front-Desk #01</span>
        <span className="text-white/40">•</span>
        <span className="text-[#93C5FD]">Shift #102</span>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-medium">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#027A48]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#12B76A] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#12B76A]" />
          </span>
          Live Sync Active
        </span>

        <span className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#344054]">
          <Lock className="h-3 w-3 text-[#667085]" strokeWidth={1.9} />
          Auto-lock: On
        </span>
      </div>
    </div>
  );
}
