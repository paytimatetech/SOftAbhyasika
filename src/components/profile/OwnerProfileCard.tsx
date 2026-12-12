import { MapPin } from 'lucide-react';
import {
  AccountStatusBadge,
  AvatarWithStatusIndicator,
  BranchContextPanel,
  RoleBadge,
} from './ProfileParts';

interface OwnerProfileCardProps {
  initials: string;
  name: string;
  location: string;
  branchContext: string;
}

/**
 * Prominent white Owner Profile Card with Active/Owner badges, avatar indicator,
 * and Branch Context Panel.
 */
export function OwnerProfileCard({
  initials,
  name,
  location,
  branchContext,
}: OwnerProfileCardProps) {
  return (
    <section
      aria-label="Owner Profile"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.05)]"
    >
      <div className="flex items-center justify-between gap-2">
        <AccountStatusBadge label="Active" />
        <RoleBadge label="Owner" />
      </div>

      <div className="mt-3.5 flex items-center gap-3.5">
        <AvatarWithStatusIndicator initials={initials} />

        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold leading-[20px] text-[#101828]">
            {name}
          </h2>
          <p className="mt-0.5 flex items-center gap-1 text-[12px] font-medium text-[#667085]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2684E8]" strokeWidth={1.85} />
            <span className="truncate">{location}</span>
          </p>
        </div>
      </div>

      <div className="mt-4">
        <BranchContextPanel contextValue={branchContext} />
      </div>
    </section>
  );
}
