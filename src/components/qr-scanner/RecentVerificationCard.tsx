import { BadgeCheck, Lock, Undo2, User } from 'lucide-react';
import type { RecentQrVerification } from '../../types/dashboard';

export function VerificationStudentAvatar({ initials }: { initials: string }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#B2DDFF] bg-[#EFF8FF] text-[13px] font-bold text-[#175CD3]">
      {initials}
    </div>
  );
}

export function VerificationStatusBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-[#B2DDFF] bg-[#DCE6FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#175CD3]">
      {label}
    </span>
  );
}

export function MembershipInformationRow({
  plan,
  validUntil,
}: {
  plan: string;
  validUntil: string;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[11px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[11px]">
      <div className="flex items-center gap-1.5 font-semibold text-[#101828]">
        <BadgeCheck className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.9} />
        <span>{plan}</span>
      </div>

      <span className="font-semibold text-[#475467]">{validUntil}</span>
    </div>
  );
}

export function ViewProfileButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
    >
      <User className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.9} />
      <span>View Profile</span>
    </button>
  );
}

export function UndoButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#FECDCA] bg-[#FCEBEC] px-3 py-2 text-[12px] font-semibold text-[#F04438] transition-colors hover:bg-[#FEE4E2]"
    >
      <Undo2 className="h-3.5 w-3.5" strokeWidth={1.9} />
      <span>Undo</span>
    </button>
  );
}

interface RecentVerificationCardProps {
  verification: RecentQrVerification;
  onViewProfile: () => void;
  onUndo: () => void;
}

/**
 * Recent Verification card displaying student avatar, Verified status, desk assignment, membership strip, and Undo/Profile actions.
 */
export function RecentVerificationCard({
  verification,
  onViewProfile,
  onUndo,
}: RecentVerificationCardProps) {
  return (
    <section
      aria-label="Recent Verification"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#EAECF0] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#101828]" />
          <h2 className="text-[13.5px] font-semibold text-[#101828]">
            Recent Verification
          </h2>
        </div>

        <span className="text-[11px] font-medium text-[#667085]">
          {verification.timestamp}
        </span>
      </div>

      {/* Student Info */}
      <div className="mt-3 flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <VerificationStudentAvatar initials={verification.initials} />
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-semibold text-[#101828]">
              {verification.name}
            </h3>
            <p className="mt-0.5 text-[11px] font-medium text-[#667085]">
              {verification.studentId} • {verification.seatInfo}
            </p>
          </div>
        </div>

        <VerificationStatusBadge label={verification.statusLabel} />
      </div>

      {/* Membership Strip */}
      <MembershipInformationRow
        plan={verification.membershipPlan}
        validUntil={verification.validUntil}
      />

      {/* Actions */}
      <div className="mt-3.5 flex items-center gap-2.5">
        <ViewProfileButton onClick={onViewProfile} />
        <UndoButton onClick={onUndo} />
      </div>
    </section>
  );
}

/**
 * Security Information card displayed below Recent Verification.
 */
export function SecurityInformationCard() {
  return (
    <section
      aria-label="QR Handshake Security"
      className="rounded-[14px] border border-[#EAECF0] bg-[#F2F4F7] p-3.5"
    >
      <div className="flex items-start gap-2.5">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#475467]" strokeWidth={1.85} />
        <p className="text-[11px] leading-relaxed text-[#667085]">
          Encrypted QR handshake. Attendance entries are validated against active seat
          allocations, morning shift limits, and synchronized timestamps.
        </p>
      </div>
    </section>
  );
}
