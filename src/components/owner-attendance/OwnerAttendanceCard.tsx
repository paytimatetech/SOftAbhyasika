import {
  AlertTriangle,
  Clock,
  Edit3,
  Eye,
  FileCheck2,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import type {
  OwnerAttendanceRecord,
  OwnerAttendanceStatus,
} from '../../types/dashboard';

export function OwnerStudentAvatar({
  initials,
  status,
}: {
  initials: string;
  status: OwnerAttendanceStatus;
}) {
  const palette: Record<OwnerAttendanceStatus, string> = {
    present: 'bg-[#EAF5EF] text-[#027A48] border-[#A6F4C5]',
    'in-hall': 'bg-[#EAF5EF] text-[#12B76A] border-[#A6F4C5]',
    absent: 'bg-[#FCEBEC] text-[#F04438] border-[#FECDCA]',
    late: 'bg-[#FFF4DE] text-[#B54708] border-[#FEDF89]',
    manual: 'bg-[#F2F4F7] text-[#344054] border-[#EAECF0]',
  };

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-[12.5px] font-bold ${palette[status]}`}
    >
      {initials}
    </div>
  );
}

export function OwnerAttendanceStatusBadge({
  status,
  text,
}: {
  status: OwnerAttendanceStatus;
  text: string;
}) {
  const styles: Record<OwnerAttendanceStatus, string> = {
    present: 'border-[#A6F4C5] bg-[#EAF5EF] text-[#027A48]',
    'in-hall': 'border-[#A6F4C5] bg-[#EAF5EF] text-[#12B76A]',
    absent: 'border-[#FECDCA] bg-[#FCEBEC] text-[#F04438]',
    late: 'border-[#FEDF89] bg-[#FFF4DE] text-[#B54708]',
    manual: 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]',
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${styles[status]}`}
    >
      {status === 'in-hall' && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
      )}
      <span>{text}</span>
    </span>
  );
}

export function ShiftInformationRow({
  shiftName,
  shiftTiming,
}: {
  shiftName: string;
  shiftTiming: string;
}) {
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#475467]">
      <Clock className="h-3.5 w-3.5 shrink-0 text-[#667085]" strokeWidth={1.85} />
      <span className="font-semibold text-[#101828]">{shiftName}</span>
      <span className="text-[#98A2B3]">•</span>
      <span>{shiftTiming}</span>
    </div>
  );
}

export function TurnstileInformationPanel({
  record,
}: {
  record: OwnerAttendanceRecord;
}) {
  return (
    <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-[11px]">
      <div>
        <p className="text-[9.5px] font-medium uppercase tracking-[0.04em] text-[#667085]">
          {record.inLabel}
        </p>
        <p className="mt-0.5 font-semibold text-[#101828]">{record.inValue}</p>
      </div>

      <div>
        <p className="text-[9.5px] font-medium uppercase tracking-[0.04em] text-[#667085]">
          {record.outLabel}
        </p>
        <p
          className={`mt-0.5 font-semibold ${
            record.outValue === 'Active' || record.outValue === 'Inside'
              ? 'text-[#12B76A]'
              : 'text-[#101828]'
          }`}
        >
          {record.outValue}
        </p>
      </div>

      <div>
        <p className="text-[9.5px] font-medium uppercase tracking-[0.04em] text-[#667085]">
          {record.durationLabel}
        </p>
        <p
          className={`mt-0.5 font-semibold ${
            record.status === 'late'
              ? 'text-[#B54708]'
              : record.status === 'absent'
                ? 'text-[#F04438]'
                : 'text-[#101828]'
          }`}
        >
          {record.durationValue}
        </p>
      </div>
    </div>
  );
}

export function AttendanceRemarkPanel({
  title,
  text,
  tone = 'neutral',
}: {
  title: string;
  text: string;
  tone?: 'danger' | 'amber' | 'neutral';
}) {
  const toneStyles = {
    danger: 'border-[#FECDCA] bg-[#FCEBEC]/80 text-[#B42318]',
    amber: 'border-[#FEDF89] bg-[#FFF4DE]/85 text-[#B54708]',
    neutral: 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]',
  };

  const Icon =
    tone === 'danger' ? ShieldAlert : tone === 'amber' ? AlertTriangle : FileCheck2;

  return (
    <div className={`mt-2.5 rounded-[10px] border p-2.5 text-[11px] ${toneStyles[tone]}`}>
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
        <div className="min-w-0">
          <p className="font-semibold">{title}</p>
          <p className="mt-0.5 leading-snug opacity-90">{text}</p>
        </div>
      </div>
    </div>
  );
}

export function ViewDetailsButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[11.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
    >
      <Eye className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.9} />
      <span>View Details</span>
    </button>
  );
}

export function CorrectAttendanceButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
    >
      <Edit3 className="h-3.5 w-3.5" strokeWidth={1.9} />
      <span>{label}</span>
    </button>
  );
}

export function ManualPunchOutButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#12B76A] px-3 py-2 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#027A48]"
    >
      <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
      <span>Manual Punch Out</span>
    </button>
  );
}

export function AuditTrailButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
    >
      <FileCheck2 className="h-3.5 w-3.5" strokeWidth={1.9} />
      <span>Audit Trail</span>
    </button>
  );
}

interface OwnerAttendanceCardProps {
  record: OwnerAttendanceRecord;
  onViewDetails: (record: OwnerAttendanceRecord) => void;
  onContextualAction: (record: OwnerAttendanceRecord) => void;
}

/**
 * Compact Owner Attendance record card structured into Top Row, Shift Row, Turnstile Panel, Remarks, and Actions.
 */
export function OwnerAttendanceCard({
  record,
  onViewDetails,
  onContextualAction,
}: OwnerAttendanceCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
      <div>
        {/* TOP ROW */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <OwnerStudentAvatar initials={record.initials} status={record.status} />
            <div className="min-w-0">
              <h3 className="truncate text-[13.5px] font-semibold text-[#101828]">
                {record.name}
              </h3>
              <p className="mt-0.5 text-[10.5px] font-medium text-[#667085]">
                {record.studentId} • Desk {record.desk}
              </p>
            </div>
          </div>

          <OwnerAttendanceStatusBadge
            status={record.status}
            text={record.statusBadgeText}
          />
        </div>

        {/* SHIFT ROW */}
        <ShiftInformationRow
          shiftName={record.shiftName}
          shiftTiming={record.shiftTiming}
        />

        {/* ATTENDANCE DETAILS */}
        <TurnstileInformationPanel record={record} />

        {/* REMARKS */}
        {record.remarkTitle && record.remarkText && (
          <AttendanceRemarkPanel
            title={record.remarkTitle}
            text={record.remarkText}
            tone={record.remarkTone}
          />
        )}
      </div>

      {/* BOTTOM ACTIONS */}
      <div className="mt-3.5 flex items-center gap-2 border-t border-[#EAECF0] pt-3">
        <ViewDetailsButton onClick={() => onViewDetails(record)} />

        {record.actionType === 'punch-out' ? (
          <ManualPunchOutButton onClick={() => onContextualAction(record)} />
        ) : record.actionType === 'audit' ? (
          <AuditTrailButton onClick={() => onContextualAction(record)} />
        ) : (
          <CorrectAttendanceButton
            label={record.actionButtonLabel}
            onClick={() => onContextualAction(record)}
          />
        )}
      </div>
    </article>
  );
}
