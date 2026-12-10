import type { StudentStatus } from '../../types/dashboard';

interface StudentAvatarProps {
  initials: string;
  status: StudentStatus;
}

const AVATAR_TONES: Record<StudentStatus, string> = {
  Active: 'bg-[#101828] text-white ring-[#F2F4F7]',
  Paused: 'bg-[#F2F4F7] text-[#344054] ring-[#EAECF0]',
  Enquiry: 'bg-[#EFF8FF] text-[#175CD3] ring-[#E0F2FE]',
  Expired: 'bg-[#FEF3F2] text-[#B42318] ring-[#FEE4E2]',
};

/**
 * 40px circular student avatar displaying initials.
 */
export function StudentAvatar({ initials, status }: StudentAvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold tracking-tight ring-2 ${AVATAR_TONES[status]}`}
    >
      {initials}
    </div>
  );
}
