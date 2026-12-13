import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  INITIAL_LOCKER_REQUESTS,
  INITIAL_LOCKERS,
} from '../../data/mockLockers';
import type {
  LockerRequestItem,
  LockerStatus,
  LockerTierId,
  LockerUnit,
} from '../../types/dashboard';
import {
  LockerInspectorCard,
  LockerVaultGrid,
} from './LockerGridAndInspector';
import { LockerRequestsPanel } from './LockerRequestsPanel';
import { LockersHeader } from './LockersHeader';

interface LockerManagementViewProps {
  selectedBranch: string;
  unreadNotifications: number;
  onBack: () => void;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onKeyDepositCollected?: (studentName: string, amount: number) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Staff Locker Management & Key Allocation dashboard.
 */
export function LockerManagementView({
  selectedBranch,
  unreadNotifications,
  onBack,
  onNotificationClick,
  onProfileClick,
  onKeyDepositCollected,
  onToast,
}: LockerManagementViewProps) {
  const [lockers, setLockers] = useState<LockerUnit[]>(INITIAL_LOCKERS);
  const [requests, setRequests] = useState<LockerRequestItem[]>(
    INITIAL_LOCKER_REQUESTS,
  );
  const [tierFilter, setTierFilter] = useState<'all' | LockerTierId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | LockerStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLockerId, setSelectedLockerId] = useState<string>('L-08');
  const [assignStudentName, setAssignStudentName] = useState('');
  const [assignSeatCode, setAssignSeatCode] = useState('');

  const counts = useMemo(() => {
    const occupied = lockers.filter((l) => l.status === 'occupied').length;
    const available = lockers.filter((l) => l.status === 'available').length;
    const pending = lockers.filter((l) => l.status === 'pending').length;
    return { total: lockers.length, occupied, available, pending };
  }, [lockers]);

  const filteredLockers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lockers.filter((l) => {
      if (tierFilter !== 'all' && l.tier !== tierFilter) return false;
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.code.toLowerCase().includes(q) ||
        l.keyTag.toLowerCase().includes(q) ||
        (l.studentName?.toLowerCase().includes(q) ?? false) ||
        (l.seatCode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [lockers, tierFilter, statusFilter, searchQuery]);

  const selectedLocker = useMemo(
    () => lockers.find((l) => l.id === selectedLockerId) ?? null,
    [lockers, selectedLockerId],
  );

  const handleSelectLocker = (locker: LockerUnit) => {
    setSelectedLockerId(locker.id);
    if (locker.status === 'pending') {
      setAssignStudentName(locker.studentName ?? '');
      setAssignSeatCode(locker.seatCode ?? '');
    } else {
      setAssignStudentName('');
      setAssignSeatCode('');
    }
  };

  const handleApproveRequest = (req: LockerRequestItem) => {
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setLockers((prev) =>
      prev.map((l) =>
        l.code === req.requestedLockerCode
          ? {
              ...l,
              status: 'occupied',
              studentName: req.studentName,
              studentId: req.studentId,
              seatCode: req.seatCode,
              validUntil: '24 Nov 2026',
              issueNote: undefined,
            }
          : l,
      ),
    );
    onKeyDepositCollected?.(req.studentName, 700);
    onToast(
      `Approved ${req.requestCode} • Key ${req.requestedLockerCode} issued to ${req.studentName}`,
    );
  };

  const handleDeclineRequest = (req: LockerRequestItem) => {
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setLockers((prev) =>
      prev.map((l) =>
        l.code === req.requestedLockerCode
          ? {
              ...l,
              status: 'available',
              studentName: undefined,
              studentId: undefined,
              seatCode: undefined,
              issueNote: undefined,
            }
          : l,
      ),
    );
    onToast(`Declined ${req.requestCode} • Locker ${req.requestedLockerCode} released`);
  };

  const handleAssignLocker = (locker: LockerUnit) => {
    const student = assignStudentName.trim();
    if (!student) {
      onToast('Enter student full name before issuing key');
      return;
    }
    const seat = assignSeatCode.trim() || 'A-12';
    setLockers((prev) =>
      prev.map((l) =>
        l.id === locker.id
          ? {
              ...l,
              status: 'occupied',
              studentName: student,
              seatCode: seat,
              validUntil: '24 Nov 2026',
              issueNote: undefined,
            }
          : l,
      ),
    );
    setRequests((prev) =>
      prev.filter((r) => r.requestedLockerCode !== locker.code),
    );
    const total = locker.depositAmount + locker.monthlyRent;
    onKeyDepositCollected?.(student, total);
    setAssignStudentName('');
    setAssignSeatCode('');
    onToast(`Issued ${locker.code} (${locker.keyTag}) to ${student}`);
  };

  const handleReleaseLocker = (locker: LockerUnit) => {
    setLockers((prev) =>
      prev.map((l) =>
        l.id === locker.id
          ? {
              ...l,
              status: 'available',
              studentName: undefined,
              studentId: undefined,
              seatCode: undefined,
              validUntil: undefined,
            }
          : l,
      ),
    );
    onToast(
      `Returned ${locker.keyTag} • Refunded ₹${locker.depositAmount} deposit`,
    );
  };

  const handleToggleMaintenance = (locker: LockerUnit) => {
    const becomingMaint = locker.status !== 'maintenance';
    setLockers((prev) =>
      prev.map((l) =>
        l.id === locker.id
          ? {
              ...l,
              status: becomingMaint ? 'maintenance' : 'available',
              studentName: becomingMaint ? l.studentName : undefined,
              seatCode: becomingMaint ? l.seatCode : undefined,
              issueNote: becomingMaint
                ? 'Flagged for latch / duplicate key servicing'
                : undefined,
            }
          : l,
      ),
    );
    onToast(
      becomingMaint
        ? `Locker ${locker.code} marked under maintenance`
        : `Locker ${locker.code} restored to Available`,
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <LockersHeader
        selectedBranch={selectedBranch}
        unreadNotifications={unreadNotifications}
        onBack={onBack}
        onNotificationClick={onNotificationClick}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        {/* 4 Equal Locker Statistics Cards */}
        <section
          aria-label="Locker Vault Metrics"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
        >
          <div className="rounded-[14px] border border-[#EAECF0] bg-[#F2F4F7] p-3.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
              TOTAL BAYS
            </span>
            <p className="mt-1 text-[24px] font-bold leading-tight text-[#101828]">
              {counts.total}
            </p>
            <p className="text-[11px] text-[#667085]">Upper &amp; Lower Tiers</p>
          </div>

          <div className="rounded-[14px] border border-[#A6F4C5] bg-[#EAF8F0] p-3.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#027A48]">
              AVAILABLE
            </span>
            <p className="mt-1 text-[24px] font-bold leading-tight text-[#027A48]">
              {String(counts.available).padStart(2, '0')}
            </p>
            <p className="text-[11px] text-[#027A48]">Keys ready at desk</p>
          </div>

          <div className="rounded-[14px] border border-[#101828] bg-[#101828] p-3.5 text-white">
            <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/75">
              OCCUPIED
            </span>
            <p className="mt-1 text-[24px] font-bold leading-tight">
              {counts.occupied}
            </p>
            <p className="text-[11px] text-white/75">Active key custody</p>
          </div>

          <div className="rounded-[14px] border border-[#FEC84B] bg-[#FFFAEB] p-3.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#B54708]">
              PENDING REQ
            </span>
            <p className="mt-1 text-[24px] font-bold leading-tight text-[#B54708]">
              {String(counts.pending).padStart(2, '0')}
            </p>
            <p className="text-[11px] text-[#B54708]">Awaiting key handoff</p>
          </div>
        </section>

        {/* Search + Tier & Status Filters */}
        <section className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search locker L-08, key tag, student or seat..."
                className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-white pl-10 pr-4 text-[13px] text-[#101828] placeholder:text-[#98A2B3] focus:border-[#2684E8] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-white p-1">
              {(
                [
                  { id: 'all', label: 'All Tiers' },
                  { id: 'upper', label: 'Upper (L01–12)' },
                  { id: 'lower', label: 'Lower (L13–24)' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTierFilter(t.id)}
                  className={`rounded-[9px] px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                    tierFilter === t.id
                      ? 'bg-[#101828] text-white'
                      : 'text-[#667085] hover:bg-[#F2F4F7]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'all', label: 'All Bays' },
                { id: 'available', label: 'Available' },
                { id: 'occupied', label: 'Occupied' },
                { id: 'pending', label: 'Pending Approval' },
                { id: 'maintenance', label: 'Maintenance' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`shrink-0 rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                  statusFilter === chip.id
                    ? 'border-[#101828] bg-[#101828] text-white'
                    : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F2F4F7]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </section>

        {/* Main 12-Col Grid: Vault Matrix + Pending Queue / Bay Inspector */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-7">
            <LockerVaultGrid
              lockers={filteredLockers}
              selectedLockerId={selectedLockerId}
              onSelectLocker={handleSelectLocker}
            />
          </div>

          <div className="space-y-4 lg:col-span-5">
            <LockerRequestsPanel
              requests={requests}
              onApprove={handleApproveRequest}
              onDecline={handleDeclineRequest}
            />

            <LockerInspectorCard
              locker={selectedLocker}
              assignStudentName={assignStudentName}
              assignSeatCode={assignSeatCode}
              onChangeStudentName={setAssignStudentName}
              onChangeSeatCode={setAssignSeatCode}
              onAssignLocker={handleAssignLocker}
              onReleaseLocker={handleReleaseLocker}
              onToggleMaintenance={handleToggleMaintenance}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
