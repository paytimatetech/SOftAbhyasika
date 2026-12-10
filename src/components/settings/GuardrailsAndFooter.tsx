import { Info, LogOut } from 'lucide-react';

/**
 * Light-grey operational guardrails notice card warning about zero-occupancy and PIN verification.
 */
export function OperationalGuardrailsCard() {
  return (
    <section
      aria-label="Operational Guardrails"
      className="rounded-[14px] border border-[#EAECF0] bg-[#F2F4F7] p-3.5"
    >
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#475467]" strokeWidth={1.9} />
        <div className="min-w-0">
          <h4 className="text-[12.5px] font-semibold leading-[17px] text-[#101828]">
            Operational Guardrails
          </h4>
          <p className="mt-1 text-[11px] leading-[16px] text-[#475467]">
            <span className="font-semibold text-[#101828]">High-Impact Actions:</span>{' '}
            Deactivating active plans or retiring halls requires zero-occupancy verification and
            owner PIN authentication to prevent disruption to enrolled students.
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Full-width white logout button with red text and subtle border.
 */
export function LogoutButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#EAECF0] bg-white py-3 text-[13px] font-semibold text-[#F04438] shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:border-[#F8D0D3] hover:bg-[#FEF3F2] active:scale-[0.99]"
    >
      <LogOut className="h-4 w-4" strokeWidth={1.9} />
      <span>Log Out of Owner Portal</span>
    </button>
  );
}

/**
 * Centered POS build version & master terminal ID footer.
 */
export function ApplicationVersionInfo() {
  return (
    <footer className="pb-2 pt-1 text-center text-[10.5px] leading-[15px] text-[#667085]">
      <p className="font-medium">Abhyasika Operational POS • v2.4.8 (Enterprise)</p>
      <p className="mt-0.5 tabular-nums text-[#98A2B3]">Terminal ID: AMS-POS-PN01-MASTER</p>
    </footer>
  );
}
