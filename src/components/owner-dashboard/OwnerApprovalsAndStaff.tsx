import { CheckCircle2, Clock } from 'lucide-react';
import type { OwnerApprovalItem, StaffOnDutyItem } from '../../types/dashboard';

interface OwnerApprovalsAndStaffProps {
  approvals: OwnerApprovalItem[];
  onApprove: (item: OwnerApprovalItem) => void;
  onReject: (item: OwnerApprovalItem) => void;
  staffList: StaffOnDutyItem[];
  onManageStaff?: () => void;
}

const APPROVAL_BADGES = {
  green: 'border-[#A6F4C5] bg-[#EAF5EF] text-[#12B76A]',
  blue: 'border-[#B2DDFF] bg-[#EFF8FF] text-[#2684E8]',
  amber: 'border-[#FEDF89] bg-[#FFF4DE] text-[#B54708]',
};

/**
 * Owner Approvals & High-Impact Clearances paired with Active Front-Desk Staff On Duty.
 */
export function OwnerApprovalsAndStaff({
  approvals,
  onApprove,
  onReject,
  staffList,
  onManageStaff,
}: OwnerApprovalsAndStaffProps) {
  return (
    <div className="space-y-5">
      {/* Owner Approvals Queue */}
      <section aria-label="Owner Approvals and Clearances" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
              OWNER APPROVALS
            </h3>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#101828] px-1.5 text-[10px] font-bold text-white">
              {approvals.length}
            </span>
          </div>
          <span className="text-[11px] font-medium text-[#667085]">PIN Cleared</span>
        </div>

        {approvals.length === 0 ? (
          <div className="rounded-[16px] border border-[#A6F4C5] bg-white p-5 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-[#12B76A]" />
            <p className="mt-2 text-[13px] font-semibold text-[#101828]">
              All Owner Clearances Settled
            </p>
            <p className="mt-0.5 text-[11px] text-[#667085]">
              No pending cash drawer locks or fee waivers right now.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {approvals.map((item) => (
              <article
                key={item.id}
                className="rounded-[15px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-[#667085]">
                        {item.code}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${APPROVAL_BADGES[item.tone]}`}
                      >
                        {item.badgeText}
                      </span>
                    </div>
                    <h4 className="mt-1 text-[13px] font-semibold text-[#101828]">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 text-[11px] text-[#667085]">{item.subtitle}</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-[#EAECF0] pt-2.5">
                  <button
                    type="button"
                    onClick={() => onApprove(item)}
                    className="flex-1 rounded-[9px] bg-[#101828] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
                  >
                    {item.primaryActionLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => onReject(item)}
                    className="rounded-[9px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-1.5 text-[11.5px] font-semibold text-[#475467] transition-colors hover:bg-[#EAECF0]"
                  >
                    Decline
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Active Staff On Duty */}
      <section aria-label="Active Staff On Duty" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
            STAFF ON DUTY
          </h3>
          {onManageStaff ? (
            <button
              type="button"
              onClick={onManageStaff}
              className="text-[11px] font-semibold text-[#2684E8] hover:underline"
            >
              Manage Roster →
            </button>
          ) : (
            <span className="text-[11px] font-semibold text-[#12B76A]">3 Terminals</span>
          )}
        </div>

        <div className="divide-y divide-[#EAECF0] overflow-hidden rounded-[16px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          {staffList.map((staff) => (
            <div key={staff.id} className="flex items-center justify-between gap-3 p-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#101828] text-[11.5px] font-bold text-white">
                  {staff.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[#101828]">
                    {staff.name}
                  </p>
                  <p className="truncate text-[10.5px] text-[#667085]">
                    {staff.roleTerminal}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                    staff.status === 'Live'
                      ? 'bg-[#EAF5EF] text-[#12B76A]'
                      : 'bg-[#FFF4DE] text-[#B54708]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      staff.status === 'Live' ? 'bg-[#12B76A]' : 'bg-[#F79009]'
                    }`}
                  />
                  <span>{staff.status}</span>
                </span>
                <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-[#667085]">
                  <Clock className="h-3 w-3" />
                  <span>{staff.shiftWindow}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
