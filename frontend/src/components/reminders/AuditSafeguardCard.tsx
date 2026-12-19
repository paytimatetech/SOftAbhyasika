import { ShieldCheck } from 'lucide-react';

/**
 * Subtle bottom safeguard notice card explaining manual owner authorization rules.
 */
export function AuditSafeguardCard() {
  return (
    <section
      aria-label="Audit and Safeguard Note"
      className="rounded-[14px] border border-[#EAECF0] bg-[#F2F4F7] p-4"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#C6EBD8] bg-[#EAF5EF] text-[#12B76A]">
          <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </span>

        <div className="min-w-0">
          <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-[#101828]">
            AUDIT &amp; SAFEGUARD NOTE
          </h3>
          <p className="mt-1 text-[11.5px] leading-[17px] text-[#475467]">
            <span className="font-semibold text-[#101828]">Audit Rule:</span> Automated background
            messaging is disabled. All dispatched reminders require manual owner authorization to
            avoid spam and maintain student relationship dignity.
          </p>
        </div>
      </div>
    </section>
  );
}
