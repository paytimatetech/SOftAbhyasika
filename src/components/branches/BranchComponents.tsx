import {
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  KeyRound,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import type { BranchDirectoryRecord } from '../../types/dashboard';

interface NetworkKpiGridProps {
  branches: BranchDirectoryRecord[];
}

/**
 * 4-card aggregate multi-branch network metrics bar.
 */
export function NetworkKpiGrid({ branches }: NetworkKpiGridProps) {
  const totalSeats = branches.reduce((s, b) => s + b.totalSeats, 0);
  const occupiedSeats = branches.reduce((s, b) => s + b.occupiedSeats, 0);
  const totalRevenue = branches.reduce((s, b) => s + b.monthlyCollectionInr, 0);
  const occPct =
    totalSeats > 0 ? ((occupiedSeats / totalSeats) * 100).toFixed(1) : '0.0';

  return (
    <section
      aria-label="Multi-Branch Network Metrics"
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      <div className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          STUDY CENTERS
        </span>
        <p className="mt-1 text-[22px] font-bold leading-tight text-[#101828]">
          {branches.length}
        </p>
        <p className="text-[11px] text-[#027A48]">
          {branches.filter((b) => b.status === 'active').length} Operational Live
        </p>
      </div>

      <div className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          TOTAL DESK CAP
        </span>
        <p className="mt-1 text-[22px] font-bold leading-tight text-[#101828]">
          {totalSeats}
        </p>
        <p className="text-[11px] text-[#667085]">{occupiedSeats} Seated Now</p>
      </div>

      <div className="rounded-[14px] border border-[#A6F4C5] bg-[#EAF8F0] p-3.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#027A48]">
          NETWORK OCC.
        </span>
        <p className="mt-1 text-[22px] font-bold leading-tight text-[#027A48]">
          {occPct}%
        </p>
        <p className="text-[11px] text-[#027A48]">Cross-branch utilization</p>
      </div>

      <div className="rounded-[14px] border border-[#101828] bg-[#101828] p-3.5 text-white">
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/75">
          COMBINED REV
        </span>
        <p className="mt-1 text-[22px] font-bold leading-tight">
          ₹{totalRevenue.toLocaleString('en-IN')}
        </p>
        <p className="text-[11px] text-white/75">Oct 2026 POS Total</p>
      </div>
    </section>
  );
}

interface BranchDirectoryCardProps {
  branch: BranchDirectoryRecord;
  isCurrentWorkspace: boolean;
  onEdit: (branch: BranchDirectoryRecord) => void;
  onSwitchWorkspace: (branch: BranchDirectoryRecord) => void;
}

/**
 * Individual Branch management card with capacity bar, hours, lead, and quick actions.
 */
export function BranchDirectoryCard({
  branch,
  isCurrentWorkspace,
  onEdit,
  onSwitchWorkspace,
}: BranchDirectoryCardProps) {
  const occ =
    branch.totalSeats > 0
      ? Math.round((branch.occupiedSeats / branch.totalSeats) * 100)
      : 0;

  return (
    <article
      className={`rounded-[16px] border bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${
        isCurrentWorkspace ? 'border-[#2684E8]' : 'border-[#EAECF0]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#101828] text-white">
            <Building2 className="h-4.5 w-4.5" strokeWidth={1.9} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-[#F2F4F7] px-1.5 py-0.5 text-[10px] font-bold text-[#344054]">
                {branch.code}
              </span>
              {branch.isPrimaryHq && (
                <span className="rounded-full bg-[#EFF8FF] px-2 py-0.5 text-[10px] font-semibold text-[#175CD3]">
                  HQ Primary
                </span>
              )}
              {isCurrentWorkspace && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF8F0] px-2 py-0.5 text-[10px] font-semibold text-[#027A48]">
                  <CheckCircle2 className="h-3 w-3" strokeWidth={2.2} />
                  Active Console
                </span>
              )}
            </div>
            <h2 className="mt-1 text-[15px] font-semibold text-[#101828]">
              {branch.name}
            </h2>
          </div>
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
            branch.status === 'active'
              ? 'bg-[#EAF8F0] text-[#027A48]'
              : branch.status === 'expanding'
                ? 'bg-[#EFF8FF] text-[#175CD3]'
                : 'bg-[#FFF4E5] text-[#B54708]'
          }`}
        >
          {branch.status === 'active'
            ? 'Live'
            : branch.status === 'expanding'
              ? 'Expanding'
              : 'Maint.'}
        </span>
      </div>

      <div className="mt-3 space-y-1.5 text-[11.5px] text-[#475467]">
        <p className="flex items-start gap-1.5">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#667085]" />
          <span>{branch.address}</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#667085]" />
            {branch.openingHours}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-[#667085]" />
            {branch.phone}
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-[11px]">
        <div>
          <span className="text-[10px] text-[#667085]">Branch Lead</span>
          <p className="truncate font-semibold text-[#101828]">
            {branch.managerName}
          </p>
        </div>
        <div>
          <span className="text-[10px] text-[#667085]">Desks / Lockers</span>
          <p className="inline-flex items-center gap-1 font-semibold text-[#101828]">
            <Users className="h-3 w-3 text-[#667085]" />
            {branch.totalSeats} • <KeyRound className="h-3 w-3 text-[#667085]" />
            {branch.lockerCount}
          </p>
        </div>
        <div>
          <span className="text-[10px] text-[#667085]">Oct Intake</span>
          <p className="font-semibold text-[#027A48]">
            ₹{branch.monthlyCollectionInr.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#667085]">Seat Utilization</span>
          <span className="font-semibold text-[#101828]">
            {branch.occupiedSeats} / {branch.totalSeats} ({occ}%)
          </span>
        </div>
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F2F4F7]">
          <div
            className="h-full rounded-full bg-[#101828]"
            style={{ width: `${occ}%` }}
          />
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#F2F4F7] pt-3">
        <button
          type="button"
          onClick={() => onEdit(branch)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] py-2 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          <Edit3 className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span>Edit Branch Info</span>
        </button>

        {!isCurrentWorkspace && (
          <button
            type="button"
            onClick={() => onSwitchWorkspace(branch)}
            className="inline-flex flex-1 items-center justify-center rounded-[10px] bg-[#101828] py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
          >
            Set Active Branch
          </button>
        )}
      </div>
    </article>
  );
}
