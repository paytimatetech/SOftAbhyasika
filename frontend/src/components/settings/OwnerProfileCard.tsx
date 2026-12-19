import { BadgeCheck, BookOpen } from 'lucide-react';

/**
 * Reusable licensing tier pill for enterprise owner profile metadata.
 */
export function LicensingTierBadge({ tier }: { tier: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#B2DDFF] bg-[#EFF8FF] px-2 py-0.5 text-[10px] font-semibold text-[#175CD3]">
      {tier}
    </span>
  );
}

interface OwnerProfileCardProps {
  branchName?: string;
  branchCode?: string;
  adminName?: string;
  statusLabel?: string;
}

/**
 * Prominent white Owner Profile Card connected to live PostgreSQL HQ metadata.
 */
export function OwnerProfileCard({
  branchName = 'Abhyasika Study',
  branchCode = 'AMS-HQ',
  adminName = 'Administrator',
  statusLabel = 'HQ ACTIVE',
}: OwnerProfileCardProps) {
  return (
    <section
      aria-label="Owner Profile"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.05)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#101828] text-white ring-4 ring-[#F2F4F7]">
            <BookOpen className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate text-[15px] font-semibold leading-[20px] text-[#101828]">
                {branchName}
              </h2>
              <BadgeCheck
                aria-label="Verified entity"
                className="h-4 w-4 shrink-0 text-[#12B76A]"
                strokeWidth={2.1}
              />
            </div>

            <p className="mt-0.5 text-[11px] font-medium text-[#667085]">
              Branch ID: <span className="font-semibold text-[#344054]">{branchCode}</span>
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#A6F4C5] bg-[#ECFDF3] px-2.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.05em] text-[#027A48]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
          {statusLabel}
        </span>
      </div>

      {/* Light-grey two-column admin & licensing panel */}
      <div className="mt-3.5 grid grid-cols-2 gap-3 rounded-[12px] border border-[#EAECF0] bg-[#F2F4F7] p-3">
        <div className="min-w-0">
          <p className="text-[10px] font-medium text-[#667085]">Lead Administrator</p>
          <p className="mt-0.5 truncate text-[12.5px] font-semibold text-[#101828]">
            {adminName}
          </p>
        </div>

        <div className="min-w-0 border-l border-[#EAECF0] pl-3">
          <p className="text-[10px] font-medium text-[#667085]">Licensing Tier</p>
          <div className="mt-0.5">
            <LicensingTierBadge tier="Enterprise Multi-Desk" />
          </div>
        </div>
      </div>
    </section>
  );
}
