import { ScanLine } from 'lucide-react';

interface GateReaderStatusProps {
  onClick?: () => void;
}

/**
 * Floating dark navy pill indicator above the bottom bar showing live gate scanner status.
 */
export function GateReaderStatus({ onClick }: GateReaderStatusProps) {
  return (
    <div className="pointer-events-none fixed bottom-[86px] left-0 right-0 z-20 flex justify-center px-4 md:bottom-6 md:left-[228px] md:justify-end md:px-6 lg:left-[256px] lg:px-8">
      <button
        type="button"
        onClick={onClick}
        className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#1D2939] bg-[#101828] px-4.5 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(16,24,40,0.22)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#12B76A] opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
        </span>
        <ScanLine className="h-4 w-4 text-[#93C5FD]" strokeWidth={1.9} />
        <span>Gate Reader Active</span>
      </button>
    </div>
  );
}
