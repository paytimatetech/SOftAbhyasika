import {
  Camera,
  CheckCircle2,
  IdCard,
  Mail,
  Phone,
  QrCode,
  Share2,
} from 'lucide-react';
import type { StudentPortalProfileData } from '../../types/dashboard';

interface StudentProfileInfoCardProps {
  profile: StudentPortalProfileData;
  onOpenQr: () => void;
  onEditPhoto: () => void;
  onViewDigitalId: () => void;
  onShareProfile: () => void;
}

/**
 * Hero Student Profile Card with centered avatar, QR trigger, verification contact strip, and Digital ID / Share buttons.
 */
export function StudentProfileInfoCard({
  profile,
  onOpenQr,
  onEditPhoto,
  onViewDigitalId,
  onShareProfile,
}: StudentProfileInfoCardProps) {
  return (
    <section
      aria-label="Student Profile Information"
      className="relative rounded-[18px] border border-[#EAECF0] bg-white p-5 shadow-[0_1px_3px_rgba(16,24,40,0.04)]"
    >
      {/* Top-Right QR Button */}
      <button
        type="button"
        onClick={onOpenQr}
        aria-label="Open Student QR Pass"
        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
      >
        <QrCode className="h-4.5 w-4.5" strokeWidth={1.9} />
      </button>

      {/* Centered Avatar & Identity */}
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          {/* Crisp student portrait avatar */}
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#EAECF0] bg-gradient-to-br from-[#DCE6FF] via-[#EFF8FF] to-[#E0EAFF] shadow-[0_4px_12px_rgba(16,24,40,0.08)]">
            <svg
              viewBox="0 0 80 80"
              className="h-full w-full"
              role="img"
              aria-label={`${profile.name} portrait`}
            >
              <circle cx="40" cy="40" r="40" fill="#DCE6FF" />
              <circle cx="40" cy="31" r="13" fill="#101828" opacity="0.88" />
              <path
                d="M17 69c3-13 13-19 23-19s20 6 23 19"
                fill="#101828"
                opacity="0.92"
              />
            </svg>
          </div>

          <button
            type="button"
            onClick={onEditPhoto}
            aria-label="Update profile photo"
            className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#101828] text-white shadow-sm transition-colors hover:bg-[#1D2939]"
          >
            <Camera className="h-3.5 w-3.5" strokeWidth={1.9} />
          </button>
        </div>

        <h2 className="mt-3 text-[18px] font-semibold tracking-[-0.015em] text-[#101828]">
          {profile.name}
        </h2>

        {/* Role & Active Badges */}
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
          <span className="rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#344054]">
            {profile.roleLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#A6F4C5] bg-[#EAF5EF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#12B76A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
            <span>{profile.statusLabel}</span>
          </span>
        </div>

        <p className="mt-1.5 text-[11px] font-medium text-[#667085]">
          ID: {profile.studentId}
        </p>
      </div>

      {/* Contact Information Light-Grey Panel */}
      <div className="mt-4 divide-y divide-[#EAECF0] rounded-[14px] border border-[#EAECF0] bg-[#F2F4F7] px-3.5 py-1">
        <div className="flex items-center justify-between gap-2 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <Phone className="h-3.5 w-3.5" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-[#667085]">Phone</p>
              <p className="truncate text-[12.5px] font-semibold text-[#101828]">
                {profile.phone}
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#A6F4C5] bg-[#EAF5EF] px-2 py-0.5 text-[10px] font-semibold text-[#12B76A]">
            <CheckCircle2 className="h-3 w-3" strokeWidth={2.2} />
            <span>{profile.phoneBadge}</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <Mail className="h-3.5 w-3.5" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-[#667085]">Email</p>
              <p className="truncate text-[12.5px] font-semibold text-[#101828]">
                {profile.email}
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-full border border-[#B2DDFF] bg-[#DCE6FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#101828]">
            {profile.emailBadge}
          </span>
        </div>
      </div>

      {/* Action Buttons: View Digital ID + Share */}
      <div className="mt-4 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onViewDigitalId}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#EAECF0] bg-[#F2F4F7] px-4 py-2.5 text-[12.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <IdCard className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
          <span>View Digital ID</span>
        </button>

        <button
          type="button"
          onClick={onShareProfile}
          aria-label="Share Student Profile"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <Share2 className="h-4 w-4" strokeWidth={1.9} />
        </button>
      </div>
    </section>
  );
}
