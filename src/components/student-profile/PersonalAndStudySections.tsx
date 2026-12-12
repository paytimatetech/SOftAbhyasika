import {
  Armchair,
  BadgeCheck,
  Building2,
  Calendar,
  GraduationCap,
  MapPin,
  Sun,
  User,
} from 'lucide-react';
import type { StudentPortalProfileData } from '../../types/dashboard';

export function PersonalInformationCard({
  profile,
}: {
  profile: StudentPortalProfileData;
}) {
  return (
    <section aria-label="Personal Information" className="space-y-2">
      <div className="flex items-center justify-between px-0.5">
        <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#667085]">
          PERSONAL INFORMATION
        </h3>
        <span className="text-[10.5px] font-medium text-[#667085]">Confidential</span>
      </div>

      <div className="divide-y divide-[#EAECF0] rounded-[16px] border border-[#EAECF0] bg-white px-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        {/* Row 1: Date of Birth */}
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
              <Calendar className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[12.5px] font-medium text-[#667085]">Date of Birth</span>
          </div>
          <span className="text-right text-[12.5px] font-semibold text-[#101828]">
            {profile.dob}
          </span>
        </div>

        {/* Row 2: Gender */}
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
              <User className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[12.5px] font-medium text-[#667085]">Gender</span>
          </div>
          <span className="text-right text-[12.5px] font-semibold text-[#101828]">
            {profile.gender}
          </span>
        </div>

        {/* Row 3: Address */}
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
              <MapPin className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[12.5px] font-medium text-[#667085]">Address</span>
          </div>
          <span className="text-right text-[12.5px] font-semibold text-[#101828]">
            {profile.address}
          </span>
        </div>

        {/* Row 4: Exam Preparation */}
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
              <GraduationCap className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[12.5px] font-medium text-[#667085]">
              Exam Preparation
            </span>
          </div>
          <span className="rounded-full bg-[#DCE6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#101828]">
            {profile.examPrep}
          </span>
        </div>
      </div>
    </section>
  );
}

export function StudyDetailsCard({
  profile,
  onViewMembership,
}: {
  profile: StudentPortalProfileData;
  onViewMembership?: () => void;
}) {
  return (
    <section aria-label="Study Details" className="space-y-2">
      <div className="flex items-center justify-between px-0.5">
        <h3 className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#667085]">
          STUDY DETAILS
        </h3>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#12B76A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
          <span>Allocated</span>
        </span>
      </div>

      <div className="divide-y divide-[#EAECF0] rounded-[16px] border border-[#EAECF0] bg-white px-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        {/* Row 1: Branch */}
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
              <Building2 className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[12.5px] font-medium text-[#667085]">Branch</span>
          </div>
          <span className="text-right text-[12.5px] font-semibold text-[#101828]">
            {profile.branch}
          </span>
        </div>

        {/* Row 2: Seat Number */}
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
              <Armchair className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[12.5px] font-medium text-[#667085]">Seat Number</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-bold text-[#101828]">
              {profile.seatNumber}
            </span>
            <span className="rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-semibold text-[#344054]">
              {profile.hallBadge}
            </span>
          </div>
        </div>

        {/* Row 3: Shift */}
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
              <Sun className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <span className="text-[12.5px] font-medium text-[#667085]">Shift</span>
          </div>
          <div className="text-right">
            <p className="text-[12.5px] font-semibold text-[#101828]">
              {profile.shiftName}
            </p>
            <p className="text-[10.5px] text-[#667085]">{profile.shiftTiming}</p>
          </div>
        </div>

        {/* Row 4: Membership */}
        <button
          type="button"
          onClick={onViewMembership}
          className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-[#F9FAFB]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
              <BadgeCheck className="h-4 w-4" strokeWidth={1.85} />
            </span>
            <div>
              <span className="text-[12.5px] font-medium text-[#667085]">Membership</span>
              {onViewMembership && (
                <p className="text-[10px] font-semibold text-[#2684E8]">View plan details →</p>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="inline-block rounded-full bg-[#101828] px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
              {profile.membershipBadge}
            </span>
            <p className="mt-1 text-[10.5px] text-[#667085]">
              {profile.membershipValidity}
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
