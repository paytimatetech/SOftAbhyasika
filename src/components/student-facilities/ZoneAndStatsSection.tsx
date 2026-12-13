import { Building2, HelpCircle } from 'lucide-react';

export function CurrentZoneCard({ onHelpClick }: { onHelpClick: () => void }) {
  return (
    <section
      aria-label="Current Library Zone"
      className="flex items-center justify-between gap-3 rounded-[15px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCE6FF] text-[#101828]">
          <Building2 className="h-4.5 w-4.5" strokeWidth={1.85} />
        </span>

        <div className="min-w-0">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.07em] text-[#667085]">
            CURRENT ZONE
          </p>
          <p className="mt-0.5 truncate text-[12.5px] font-semibold text-[#101828]">
            Central Library Wing • 2nd Flr
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onHelpClick}
        aria-label="Zone maintenance help"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F7F8FA] text-[#667085] transition-colors hover:bg-[#EAECF0] hover:text-[#101828]"
      >
        <HelpCircle className="h-4 w-4" strokeWidth={1.9} />
      </button>
    </section>
  );
}

export function FacilityStatsRow({
  openCount,
  resolvedCount,
}: {
  openCount: number;
  resolvedCount: number;
}) {
  return (
    <section
      aria-label="Facility Statistics"
      className="grid grid-cols-2 gap-3"
    >
      {/* Open Issues */}
      <article className="flex flex-col justify-between rounded-[15px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-medium text-[#667085]">Open Issues</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF8F0] px-2 py-0.5 text-[9.5px] font-semibold text-[#12B76A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
            <span>Active</span>
          </span>
        </div>

        <p className="mt-2 text-[24px] font-bold leading-none tracking-[-0.02em] text-[#101828]">
          {openCount}
        </p>

        <p className="mt-1.5 text-[10.5px] font-medium text-[#667085]">In queue</p>
      </article>

      {/* Resolved */}
      <article className="flex flex-col justify-between rounded-[15px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11px] font-medium text-[#667085]">Resolved</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[9.5px] font-semibold text-[#667085]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#98A2B3]" />
            <span>Total</span>
          </span>
        </div>

        <p className="mt-2 text-[24px] font-bold leading-none tracking-[-0.02em] text-[#101828]">
          {resolvedCount}
        </p>

        <p className="mt-1.5 text-[10.5px] font-medium text-[#667085]">Closed</p>
      </article>
    </section>
  );
}
