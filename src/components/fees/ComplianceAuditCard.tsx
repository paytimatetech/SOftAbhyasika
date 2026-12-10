import { ShieldCheck } from 'lucide-react';

/**
 * Distinct compliance & immutable audit notice card below payment records.
 */
export function ComplianceAuditCard() {
  return (
    <section
      aria-label="Compliance and Immutable Audit Trail"
      className="rounded-[14px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#C6EBD8] bg-[#EAF5EF] text-[#12B76A]">
          <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </span>

        <div className="min-w-0">
          <h3 className="text-[13px] font-semibold leading-[18px] text-[#101828]">
            Compliance &amp; Immutable Audit Trail
          </h3>
          <p className="mt-1 text-[11.5px] leading-[17px] text-[#667085]">
            Financial entries lock automatically upon shift closure. Immediate corrections require
            manager authorization and are cross-verified with physical drawer tally.
          </p>
        </div>
      </div>
    </section>
  );
}
