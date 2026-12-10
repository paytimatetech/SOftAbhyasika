import type { StudentRecord } from '../../types/dashboard';
import { OutstandingFeeBadge } from './OutstandingFeeBadge';

interface MembershipDetailsProps {
  student: StudentRecord;
}

/**
 * Compact aligned rows displaying membership plan, validity/return/termination, and fee status.
 */
export function MembershipDetails({ student }: MembershipDetailsProps) {
  return (
    <div className="space-y-2 text-[12px]">
      {student.membershipPlan && (
        <div className="flex items-start justify-between gap-3">
          <span className="shrink-0 text-[11px] font-medium text-[#667085]">Membership Plan</span>
          <span className="text-right font-semibold text-[#101828]">{student.membershipPlan}</span>
        </div>
      )}

      {student.validity && (
        <div className="flex items-start justify-between gap-3">
          <span className="shrink-0 text-[11px] font-medium text-[#667085]">
            {student.validity.label}
          </span>
          <div className="text-right">
            <p className="font-semibold text-[#101828]">{student.validity.primary}</p>
            {student.validity.secondary && (
              <p
                className={`text-[10.5px] font-medium ${
                  student.validity.isWarning ? 'text-[#F79009]' : 'text-[#667085]'
                }`}
              >
                {student.validity.secondary}
              </p>
            )}
          </div>
        </div>
      )}

      {student.fees && (
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <span className="shrink-0 text-[11px] font-medium text-[#667085]">
            {student.fees.label}
          </span>
          <OutstandingFeeBadge label={student.fees.badgeText} tone={student.fees.tone} />
        </div>
      )}
    </div>
  );
}
