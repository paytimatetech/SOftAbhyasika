import { Lock } from 'lucide-react';
import type { AttendanceActivityRecord, AttendanceEventAction } from '../../types/dashboard';
import {
  AttendanceAvatar,
  CheckInBadge,
  CheckOutBadge,
  EntryMethodInfo,
  ManualOverrideWarning,
} from './AttendanceBadges';

interface AttendanceActivityCardProps {
  record: AttendanceActivityRecord;
  onAction: (record: AttendanceActivityRecord, action: AttendanceEventAction) => void;
}

/**
 * Systematic, zero-gap attendance activity card that scales cleanly from phone stack
 * to wide tablet/laptop rows.
 */
export function AttendanceActivityCard({ record, onAction }: AttendanceActivityCardProps) {
  return (
    <article className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Avatar + Student Name + ID + Status */}
        <div className="flex items-center justify-between gap-3 lg:min-w-[260px]">
          <div className="flex min-w-0 items-center gap-3">
            <AttendanceAvatar initials={record.initials} status={record.status} />
            <div className="min-w-0">
              <h4 className="truncate text-[15.5px] font-semibold leading-[21px] text-[#101828]">
                {record.name}
              </h4>
              <p className="mt-0.5 text-[12px] font-medium text-[#667085]">{record.studentId}</p>
            </div>
          </div>

          <div className="shrink-0">
            {record.status === 'checkin' && <CheckInBadge />}
            {record.status === 'override-checkin' && <CheckInBadge isOverride />}
            {record.status === 'checkout' && <CheckOutBadge />}
            {record.status === 'auto-checkout' && <CheckOutBadge isAuto />}
          </div>
        </div>

        {/* Center: Seat, Zone, Time & Entry Method */}
        <div className="min-w-0 flex-1">
          <EntryMethodInfo
            seat={record.seat}
            zone={record.zone}
            time={record.time}
            entryMethod={record.entryMethod}
            additionalInfo={record.additionalInfo}
          />
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#F2F4F7] pt-3 lg:border-t-0 lg:pt-0">
          {record.actions.map((action) => {
            const isAudit = action.id === 'audit';
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => onAction(record, action)}
                className={`inline-flex items-center gap-1.5 rounded-[10px] border px-4 py-2 text-[13px] font-semibold transition-colors active:scale-[0.98] ${
                  isAudit
                    ? 'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708] hover:bg-[#FEF0C7]'
                    : action.id === 'edit'
                      ? 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054] hover:bg-[#EAECF0]'
                      : 'border-[#EAECF0] bg-white text-[#101828] hover:bg-[#F7F8FA]'
                }`}
              >
                {action.locked && <Lock className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.9} />}
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Highlighted Warning Panel for Manual Overrides */}
      {record.overrideWarning && (
        <div className="mt-3">
          <ManualOverrideWarning
            title={record.overrideWarning.title}
            detail={record.overrideWarning.detail}
          />
        </div>
      )}
    </article>
  );
}
