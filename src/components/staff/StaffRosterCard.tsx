import { CalendarClock, Clock, Phone, Shield } from 'lucide-react';
import type { StaffDutyStatus, StaffRosterMember } from '../../types/dashboard';

interface StaffRosterCardProps {
  member: StaffRosterMember;
  onAssignShift: (member: StaffRosterMember) => void;
  onManagePermissions: (member: StaffRosterMember) => void;
}

const STATUS_STYLES: Record<StaffDutyStatus, string> = {
  'On Duty': 'border-[#A6F4C5] bg-[#EAF5EF] text-[#027A48]',
  Scheduled: 'border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]',
  Break: 'border-[#FEDF89] bg-[#FFF4DE] text-[#B54708]',
  'Off Duty': 'border-[#EAECF0] bg-[#F2F4F7] text-[#475467]',
};

/**
 * Reusable Staff & Shift Roster Card displaying terminal, shift window, attendance & permission actions.
 */
export function StaffRosterCard({
  member,
  onAssignShift,
  onManagePermissions,
}: StaffRosterCardProps) {
  const isLive = member.status === 'On Duty';

  return (
    <article className="flex flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
      <div>
        {/* Top Row: Avatar, Name, Role, Status Badge */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#101828] text-[12.5px] font-bold text-white">
              {member.initials}
              {isLive && (
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#12B76A]" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="truncate text-[13.5px] font-semibold text-[#101828]">
                  {member.name}
                </h3>
                <span className="rounded-[5px] bg-[#F2F4F7] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#667085]">
                  {member.empCode}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] font-medium text-[#475467]">
                {member.roleTitle}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLES[member.status]}`}
          >
            {isLive && <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />}
            <span>{member.status}</span>
          </span>
        </div>

        {/* Light-grey Shift & Assignment Details Panel */}
        <div className="mt-3 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[11px]">
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            <div>
              <p className="text-[9.5px] font-medium uppercase tracking-[0.04em] text-[#667085]">
                Assigned Shift
              </p>
              <p className="mt-0.5 font-semibold text-[#101828]">{member.shiftLabel}</p>
            </div>

            <div>
              <p className="text-[9.5px] font-medium uppercase tracking-[0.04em] text-[#667085]">
                Shift Timing
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-[#344054]">
                <Clock className="h-3 w-3 text-[#667085]" />
                <span>{member.shiftTiming}</span>
              </p>
            </div>

            <div className="border-t border-[#EAECF0] pt-2">
              <p className="text-[9.5px] font-medium uppercase tracking-[0.04em] text-[#667085]">
                Branch &amp; Terminal
              </p>
              <p className="mt-0.5 truncate font-semibold text-[#101828]">
                {member.terminal}
              </p>
              <p className="truncate text-[10px] text-[#667085]">{member.branch}</p>
            </div>

            <div className="border-t border-[#EAECF0] pt-2">
              <p className="text-[9.5px] font-medium uppercase tracking-[0.04em] text-[#667085]">
                Payroll &amp; Presence
              </p>
              <p className="mt-0.5 font-semibold text-[#101828]">
                ₹{member.monthlySalary.toLocaleString('en-IN')}/mo
              </p>
              <p className="text-[10px] font-medium text-[#027A48]">
                {member.attendanceDays}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-2 inline-flex items-center gap-1.5 text-[10.5px] text-[#667085]">
          <Phone className="h-3 w-3" />
          <span>{member.phone}</span>
        </p>
      </div>

      {/* Actions */}
      <div className="mt-3 flex items-center gap-2 border-t border-[#EAECF0] pt-3">
        <button
          type="button"
          onClick={() => onAssignShift(member)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
        >
          <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span>Assign Shift</span>
        </button>

        <button
          type="button"
          onClick={() => onManagePermissions(member)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[11.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <Shield className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.9} />
          <span>Permissions &amp; Pay</span>
        </button>
      </div>
    </article>
  );
}
