import { AlertTriangle, Clock, MapPin, ScanLine } from 'lucide-react';
import type { AttendanceStatusType } from '../../types/dashboard';

interface AttendanceAvatarProps {
  initials: string;
  status: AttendanceStatusType;
}

const AVATAR_STYLE: Record<AttendanceStatusType, string> = {
  checkin: 'bg-[#101828] text-white ring-[#ECFDF3]',
  'override-checkin': 'bg-[#FFFAEB] text-[#B54708] ring-[#FEDF89]',
  checkout: 'bg-[#F2F4F7] text-[#344054] ring-[#EAECF0]',
  'auto-checkout': 'bg-[#EFF8FF] text-[#175CD3] ring-[#B2DDFF]',
};

/**
 * 48px circular student avatar used in Attendance Activity Cards.
 */
export function AttendanceAvatar({ initials, status }: AttendanceAvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold tracking-tight ring-2 ${AVATAR_STYLE[status]}`}
    >
      {initials}
    </div>
  );
}

/**
 * Reusable Check-in status pill (Green for standard QR check-in, Orange for Manual Override).
 */
export function CheckInBadge({ isOverride = false }: { isOverride?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold leading-[16px] ${
        isOverride
          ? 'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]'
          : 'border-[#A6F4C5] bg-[#ECFDF3] text-[#027A48]'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${isOverride ? 'bg-[#F79009]' : 'bg-[#12B76A]'}`}
      />
      <span>Check-in</span>
    </span>
  );
}

/**
 * Reusable Check-out status pill (Grey for standard gate exit, Blue/Grey for Auto Check-out).
 */
export function CheckOutBadge({ isAuto = false }: { isAuto?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold leading-[16px] ${
        isAuto
          ? 'border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]'
          : 'border-[#EAECF0] bg-[#F2F4F7] text-[#475467]'
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${isAuto ? 'bg-[#2684E8]' : 'bg-[#667085]'}`} />
      <span>{isAuto ? 'Auto Check-out' : 'Check-out'}</span>
    </span>
  );
}

interface ManualOverrideWarningProps {
  title: string;
  detail: string;
}

/**
 * Highlighted orange warning panel displayed when a staff manual override punch is logged.
 */
export function ManualOverrideWarning({ title, detail }: ManualOverrideWarningProps) {
  return (
    <div className="rounded-[12px] border border-[#FEDF89] bg-[#FFFAEB] p-3">
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]"
          strokeWidth={1.9}
        />
        <div className="min-w-0">
          <p className="text-[12.5px] font-semibold leading-[17px] text-[#7A2E0E]">{title}</p>
          <p className="mt-0.5 text-[12px] leading-[17px] text-[#93370D]">{detail}</p>
        </div>
      </div>
    </div>
  );
}

interface EntryMethodInfoProps {
  seat: string;
  zone: string;
  time: string;
  entryMethod: string;
  additionalInfo?: string;
}

/**
 * Compact seat, study zone, timestamp, and entry reader metadata block.
 */
export function EntryMethodInfo({
  seat,
  zone,
  time,
  entryMethod,
  additionalInfo,
}: EntryMethodInfoProps) {
  return (
    <div className="flex flex-col gap-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] px-3.5 py-2.5 text-[13px] md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-5 md:gap-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 md:justify-start md:gap-4">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#101828]">
          <MapPin className="h-4 w-4 shrink-0 text-[#2684E8]" strokeWidth={1.85} />
          <span>
            Seat {seat} • {zone}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 tabular-nums text-[12.5px] font-medium text-[#475467]">
          <Clock className="h-4 w-4 shrink-0 text-[#667085]" strokeWidth={1.85} />
          {time}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#667085] md:justify-end md:gap-3">
        <span className="inline-flex items-center gap-1.5">
          <ScanLine className="h-4 w-4 shrink-0 text-[#667085]" strokeWidth={1.85} />
          <span>{entryMethod}</span>
        </span>
        {additionalInfo && (
          <span className="rounded-full border border-[#EAECF0] bg-white px-2.5 py-0.5 text-[11.5px] font-semibold text-[#344054]">
            {additionalInfo}
          </span>
        )}
      </div>
    </div>
  );
}
