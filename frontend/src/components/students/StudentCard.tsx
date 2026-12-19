import { MoreVertical, Pencil, Phone, QrCode } from 'lucide-react';
import type { StudentRecord } from '../../types/dashboard';
import { PrimaryActionButton, SecondaryActionButton } from './ActionButtons';
import { MembershipDetails } from './MembershipDetails';
import { SeatInformationPanel } from './SeatInformationPanel';
import { ShiftInformationPanel } from './ShiftInformationPanel';
import { StudentAvatar } from './StudentAvatar';
import { StudentStatusBadge } from './StudentStatusBadge';

interface StudentCardProps {
  student: StudentRecord;
  onPrimaryAction: (student: StudentRecord) => void;
  onSecondaryAction: (student: StudentRecord, kind: 'profile' | 'edit' | 'pass' | 'call' | 'menu') => void;
}

/**
 * Operational student directory card supporting Active, Paused, Enquiry, and Expired layouts.
 */
export function StudentCard({
  student,
  onPrimaryAction,
  onSecondaryAction,
}: StudentCardProps) {
  const isEnquiry = student.status === 'Enquiry';

  return (
    <article className="flex h-full flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.05)]">
      <div>
        {/* Student Header */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-start gap-3">
          <StudentAvatar initials={student.initials} status={student.status} />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate text-[15.5px] font-semibold leading-[21px] text-[#101828]">
                {student.name}
              </h3>
              <StudentStatusBadge status={student.status} />
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] leading-[16px] text-[#667085]">
              {student.studentId && (
                <>
                  <span className="font-medium text-[#475467]">{student.studentId}</span>
                  <span aria-hidden="true">•</span>
                </>
              )}
              <span className="tabular-nums">{student.phone}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSecondaryAction(student, 'menu')}
          aria-label={`More options for ${student.name}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-[#667085] hover:bg-[#F7F8FA] hover:text-[#101828]"
        >
          <MoreVertical className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Seat & Shift Light-Grey Information Panel OR Enquiry Details */}
      {isEnquiry ? (
        <div className="mt-3.5 space-y-2.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-[#667085]">
              Interested Plan
            </p>
            <p className="mt-0.5 text-[12.5px] font-semibold text-[#101828]">
              {student.interestedPlan}
            </p>
          </div>
          {student.enquiryNote && (
            <p className="rounded-[10px] border border-[#EAECF0] bg-white px-2.5 py-2 text-[11.5px] italic leading-[17px] text-[#475467]">
              &ldquo;{student.enquiryNote}&rdquo;
            </p>
          )}
        </div>
      ) : (
        <>
          {(student.seatAssignment || student.shiftWindow) && (
            <div
              className={`mt-3.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 ${
                student.seatAssignment && student.shiftWindow ? 'grid grid-cols-2 gap-3' : ''
              }`}
            >
              {student.seatAssignment && (
                <SeatInformationPanel
                  label={student.seatAssignment.label}
                  seatValue={student.seatAssignment.seatValue}
                  locationDetail={student.seatAssignment.locationDetail}
                />
              )}
              {student.shiftWindow && (
                <ShiftInformationPanel
                  shiftName={student.shiftWindow.shiftName}
                  hours={student.shiftWindow.hours}
                />
              )}
            </div>
          )}

          {/* Membership & Balance Details */}
          <div className="mt-3 border-t border-[#F2F4F7] pt-3">
            <MembershipDetails student={student} />
          </div>
        </>
      )}
      </div>

      {/* Card Actions */}
      <div className="mt-3.5 flex items-center gap-2 border-t border-[#EAECF0] pt-3">
        <PrimaryActionButton
          onClick={() => onPrimaryAction(student)}
          className="flex-1"
        >
          {student.primaryActionLabel}
        </PrimaryActionButton>

        {student.secondaryActionType === 'profile-with-icons' && (
          <>
            <SecondaryActionButton
              onClick={() => onSecondaryAction(student, 'pass')}
              ariaLabel={`Quick QR pass for ${student.name}`}
              className="px-2.5"
            >
              <QrCode className="h-4 w-4 text-[#344054]" strokeWidth={1.75} />
            </SecondaryActionButton>
            <SecondaryActionButton
              onClick={() => onSecondaryAction(student, 'edit')}
              ariaLabel={`Edit ${student.name}`}
              className="px-2.5"
            >
              <Pencil className="h-4 w-4 text-[#344054]" strokeWidth={1.75} />
            </SecondaryActionButton>
          </>
        )}

        {student.secondaryActionType === 'profile-button' && (
          <SecondaryActionButton onClick={() => onSecondaryAction(student, 'profile')}>
            Profile
          </SecondaryActionButton>
        )}

        {student.secondaryActionType === 'call-icon' && (
          <SecondaryActionButton
            onClick={() => onSecondaryAction(student, 'call')}
            ariaLabel={`Call ${student.name}`}
            className="px-3.5"
          >
            <Phone className="h-[18px] w-[18px] text-[#101828]" strokeWidth={1.85} />
          </SecondaryActionButton>
        )}
      </div>
    </article>
  );
}
