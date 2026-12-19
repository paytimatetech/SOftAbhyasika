import { QrCode, Search, X } from 'lucide-react';

interface ManualStudentLookupCardProps {
  query: string;
  onChangeQuery: (value: string) => void;
  onSubmitLookup: () => void;
}

/**
 * Compact white card immediately below the QR scanner for manual Phone or STU-ID lookup.
 */
export function ManualStudentLookupCard({
  query,
  onChangeQuery,
  onSubmitLookup,
}: ManualStudentLookupCardProps) {
  return (
    <section
      aria-label="Manual Student Lookup"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#F2F4F7] text-[#101828]">
            <QrCode className="h-3.5 w-3.5" strokeWidth={1.9} />
          </div>
          <h2 className="text-[13.5px] font-semibold text-[#101828]">
            Can&apos;t scan student QR?
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#12B76A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
          <span>Synced (0 pending)</span>
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitLookup();
        }}
        className="relative mt-3"
      >
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
          strokeWidth={1.85}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => onChangeQuery(e.target.value)}
          placeholder="Paste QR token (AMSQR1...) or Phone / STU-ID"
          aria-label="Scan signed QR token or lookup by Phone or STU-ID"
          className="h-[42px] w-full rounded-full border border-[#EAECF0] bg-[#F2F4F7] pl-10 pr-9 text-[12px] font-medium text-[#101828] placeholder:text-[#667085] focus:border-[#2684E8] focus:bg-white focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => onChangeQuery('')}
            aria-label="Clear manual lookup"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#667085] hover:bg-[#EAECF0]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        )}
      </form>
    </section>
  );
}
