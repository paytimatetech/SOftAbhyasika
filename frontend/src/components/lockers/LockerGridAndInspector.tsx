import { KeyRound, Lock, RotateCcw, Wrench } from 'lucide-react';
import type { LockerStatus, LockerUnit } from '../../types/dashboard';

const STATUS_STYLE: Record<
  LockerStatus,
  {
    card: string;
    badge: string;
    label: string;
  }
> = {
  available: {
    card: 'border-[#A6F4C5] bg-[#F6FEF9] hover:border-[#12B76A]',
    badge: 'bg-[#EAF8F0] text-[#027A48]',
    label: 'Free',
  },
  occupied: {
    card: 'border-[#1D2939] bg-[#101828] text-white hover:border-[#2684E8]',
    badge: 'bg-white/15 text-white',
    label: 'Issued',
  },
  pending: {
    card: 'border-[#FEC84B] bg-[#FFFAEB] hover:border-[#F79009]',
    badge: 'bg-[#FEF0C7] text-[#B54708]',
    label: 'Hold',
  },
  maintenance: {
    card: 'border-[#FDA29B] bg-[#FEF3F2] hover:border-[#F04438]',
    badge: 'bg-[#FEE4E2] text-[#B42318]',
    label: 'Maint.',
  },
};

interface LockerVaultGridProps {
  lockers: LockerUnit[];
  selectedLockerId: string | null;
  onSelectLocker: (locker: LockerUnit) => void;
}

/**
 * Interactive Locker Vault Grid showing upper and lower locker bays.
 */
export function LockerVaultGrid({
  lockers,
  selectedLockerId,
  onSelectLocker,
}: LockerVaultGridProps) {
  return (
    <section
      aria-label="Locker Vault Matrix"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2F4F7] pb-3">
        <div>
          <h2 className="text-[14.5px] font-semibold text-[#101828]">
            Locker Bank Matrix
          </h2>
          <p className="text-[11px] text-[#667085]">
            Tap any locker bay to issue key, return deposit, or inspect maintenance
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[10.5px] font-medium text-[#475467]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#12B76A]" /> Available
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#101828]" /> Occupied
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#F79009]" /> Requested
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#F04438]" /> Maint.
          </span>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
        {lockers.map((locker) => {
          const style = STATUS_STYLE[locker.status];
          const selected = selectedLockerId === locker.id;
          const isOccupied = locker.status === 'occupied';

          return (
            <button
              key={locker.id}
              type="button"
              onClick={() => onSelectLocker(locker)}
              className={`flex flex-col justify-between rounded-[12px] border p-2.5 text-left transition-all ${
                style.card
              } ${selected ? 'ring-2 ring-[#2684E8] ring-offset-1' : ''}`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`text-[12.5px] font-bold ${
                    isOccupied ? 'text-white' : 'text-[#101828]'
                  }`}
                >
                  {locker.code}
                </span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${style.badge}`}
                >
                  {style.label}
                </span>
              </div>

              <div className="mt-2">
                <p
                  className={`truncate text-[11px] font-semibold ${
                    isOccupied ? 'text-white/95' : 'text-[#344054]'
                  }`}
                >
                  {locker.studentName ??
                    (locker.status === 'maintenance' ? 'Repair' : 'Vacant')}
                </p>
                <p
                  className={`truncate text-[9.5px] ${
                    isOccupied ? 'text-white/70' : 'text-[#667085]'
                  }`}
                >
                  {locker.seatCode
                    ? `Seat ${locker.seatCode}`
                    : `${locker.tierLabel} • ₹${locker.monthlyRent}`}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface LockerInspectorCardProps {
  locker: LockerUnit | null;
  assignStudentName: string;
  assignSeatCode: string;
  onChangeStudentName: (val: string) => void;
  onChangeSeatCode: (val: string) => void;
  onAssignLocker: (locker: LockerUnit) => void;
  onReleaseLocker: (locker: LockerUnit) => void;
  onToggleMaintenance: (locker: LockerUnit) => void;
}

/**
 * Right-column Inspector card for managing the selected locker bay.
 */
export function LockerInspectorCard({
  locker,
  assignStudentName,
  assignSeatCode,
  onChangeStudentName,
  onChangeSeatCode,
  onAssignLocker,
  onReleaseLocker,
  onToggleMaintenance,
}: LockerInspectorCardProps) {
  if (!locker) {
    return (
      <div className="rounded-[16px] border border-[#EAECF0] bg-white p-4 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <Lock className="mx-auto h-6 w-6 text-[#98A2B3]" strokeWidth={1.75} />
        <p className="mt-2 text-[13px] font-semibold text-[#101828]">
          Select a Locker Bay
        </p>
        <p className="mt-0.5 text-[11.5px] text-[#667085]">
          Tap any locker from the matrix to view key custody or allocate it.
        </p>
      </div>
    );
  }

  return (
    <section
      aria-label="Selected Locker Inspector"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      <div className="flex items-start justify-between gap-2 border-b border-[#F2F4F7] pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#101828] text-white">
            <KeyRound className="h-4.5 w-4.5" strokeWidth={1.9} />
          </span>
          <div>
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Locker {locker.code}
            </h3>
            <p className="text-[11px] text-[#667085]">
              {locker.tierLabel} • Tag {locker.keyTag}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
            STATUS_STYLE[locker.status].badge
          }`}
        >
          {STATUS_STYLE[locker.status].label}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[11.5px]">
        <div>
          <span className="text-[10px] font-medium text-[#667085]">Key Deposit</span>
          <p className="font-semibold text-[#101828]">
            ₹{locker.depositAmount} (Refundable)
          </p>
        </div>
        <div>
          <span className="text-[10px] font-medium text-[#667085]">Monthly Add-on</span>
          <p className="font-semibold text-[#101828]">₹{locker.monthlyRent} / mo</p>
        </div>
      </div>

      {locker.status === 'available' || locker.status === 'pending' ? (
        <div className="mt-3 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#667085]">
            QUICK KEY ALLOCATION
          </p>
          <input
            type="text"
            value={assignStudentName}
            onChange={(e) => onChangeStudentName(e.target.value)}
            placeholder="Student Full Name (e.g. Rohit Verma)"
            className="h-[38px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
          />
          <input
            type="text"
            value={assignSeatCode}
            onChange={(e) => onChangeSeatCode(e.target.value)}
            placeholder="Assigned Desk (e.g. B-06)"
            className="h-[38px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onAssignLocker(locker)}
            className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
          >
            Issue Key &amp; Collect ₹{locker.depositAmount + locker.monthlyRent}
          </button>
        </div>
      ) : locker.status === 'occupied' ? (
        <div className="mt-3 space-y-3">
          <div className="space-y-1.5 rounded-[12px] border border-[#EAECF0] bg-white p-3 text-[12px]">
            <div className="flex justify-between">
              <span className="text-[#667085]">Assigned Member</span>
              <span className="font-semibold text-[#101828]">{locker.studentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Desk Allocation</span>
              <span className="font-semibold text-[#101828]">{locker.seatCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Valid Until</span>
              <span className="font-semibold text-[#027A48]">
                {locker.validUntil ?? '15 Nov 2026'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onReleaseLocker(locker)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#FDA29B] bg-[#FEF3F2] py-2.5 text-[12.5px] font-semibold text-[#B42318] transition-colors hover:bg-[#FEE4E2]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Return Key &amp; Refund ₹{locker.depositAmount}</span>
          </button>
        </div>
      ) : (
        <div className="mt-3 rounded-[12px] border border-[#FDA29B] bg-[#FEF3F2] p-3 text-[12px] text-[#B42318]">
          {locker.issueNote ?? 'Locker locked for latch / hinge maintenance.'}
        </div>
      )}

      <button
        type="button"
        onClick={() => onToggleMaintenance(locker)}
        className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] py-2 text-[11.5px] font-semibold text-[#344054] transition-colors hover:bg-[#EAECF0]"
      >
        <Wrench className="h-3.5 w-3.5" strokeWidth={1.9} />
        <span>
          {locker.status === 'maintenance'
            ? 'Mark Locker Repaired & Ready'
            : 'Flag for Key / Latch Maintenance'}
        </span>
      </button>
    </section>
  );
}
