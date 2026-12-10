import { Briefcase, Calendar, Clock } from 'lucide-react';
import type { StaffProfile } from '../types/dashboard';
import { StatusBadge } from './StatusBadge';

interface ProfileCardProps {
  profile: StaffProfile;
}

/**
 * Staff Information Card showing avatar initials, role, duty, date, shift timing, and live status.
 */
export function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <section
      aria-label="Staff Information"
      className="flex h-full flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.05)] md:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#101828] text-[17px] font-semibold tracking-tight text-white ring-4 ring-[#F2F4F7]">
            {profile.initials}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-[17px] font-semibold leading-[22px] text-[#101828]">
              {profile.name}
            </h3>
            <p className="mt-0.5 text-[13px] font-medium leading-[18px] text-[#667085]">
              {profile.role}
            </p>
          </div>
        </div>

        {profile.isLiveShift && (
          <StatusBadge label="Live Shift" variant="live" dot pulse className="shrink-0" />
        )}
      </div>

      <div className="mt-4 space-y-2.5 border-t border-[#EAECF0] pt-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <div className="flex items-center gap-2 font-medium text-[#475467]">
            <Calendar className="h-4 w-4 shrink-0 text-[#98A2B3]" strokeWidth={1.85} />
            <span>{profile.date}</span>
          </div>
          <div className="flex items-center gap-2 font-semibold text-[#101828]">
            <Briefcase className="h-4 w-4 shrink-0 text-[#2684E8]" strokeWidth={1.85} />
            <span>{profile.duty}</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-[12px] bg-[#F7F8FA] px-3 py-2 text-[12.5px]">
          <span className="flex items-center gap-2 font-medium text-[#667085]">
            <Clock className="h-4 w-4 shrink-0 text-[#667085]" strokeWidth={1.85} />
            Shift Timing
          </span>
          <span className="font-semibold tabular-nums text-[#101828]">{profile.shiftTiming}</span>
        </div>
      </div>
    </section>
  );
}
