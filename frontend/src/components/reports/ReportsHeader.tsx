import { Building2, User } from 'lucide-react';

/**
 * Slim audited banner shown below the Owner Reports header.
 */
export function AuditedModeBanner() {
  return (
    <div className="border-b border-[#EAECF0] bg-[#F2F4F7]/90">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 px-4 py-2 md:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#101828]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A] ring-2 ring-[#EAF5EF]" />
          <span className="font-semibold">Audited Mode • Owner Clearance</span>
        </div>

        <span className="rounded-[6px] border border-[#EAECF0] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#475467]">
          POS Terminal #04
        </span>
      </div>
    </div>
  );
}

interface OwnerReportsHeaderProps {
  onProfileClick: () => void;
}

/**
 * Compact Owner Reports & Audits application header.
 */
export function OwnerReportsHeader({ onProfileClick }: OwnerReportsHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md">
      <div className="border-b border-[#EAECF0]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
          {/* Left: Building Icon + Abhyasika Reports + Branch subtitle */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
              <Building2 className="h-4.5 w-4.5" strokeWidth={1.85} />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-[16px] font-semibold leading-tight text-[#101828] sm:text-[17px]">
                Abhyasika Reports
              </h1>
              <p className="truncate text-[11px] font-medium text-[#667085]">
                Main Branch • POS Hub
              </p>
            </div>
          </div>

          {/* Right: Owner Profile Icon */}
          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open Owner Profile"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] text-[#101828] transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      <AuditedModeBanner />
    </header>
  );
}
