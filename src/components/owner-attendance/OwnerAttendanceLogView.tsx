import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarX2,
  QrCode,
  SearchX,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  INITIAL_OWNER_ATTENDANCE_RECORDS,
  OWNER_ATTENDANCE_DATES,
  OWNER_ATTENDANCE_SHIFT_FILTERS,
  OWNER_ATTENDANCE_STATUS_FILTERS,
} from '../../data/mockOwnerAttendance';
import type {
  OwnerAttendanceConsoleState,
  OwnerAttendanceRecord,
  OwnerAttendanceShiftFilter,
  OwnerAttendanceStatusFilter,
} from '../../types/dashboard';
import { AttendanceFilterControls } from './AttendanceFilterControls';
import { AttendanceSummaryRow } from './AttendanceSummaryCards';
import { ConsoleStateSwitcher } from './ConsoleStateSwitcher';
import { OwnerAttendanceCard } from './OwnerAttendanceCard';
import {
  BranchLiveSyncBanner,
  OwnerAttendanceHeader,
} from './OwnerAttendanceHeader';

interface OwnerAttendanceLogViewProps {
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Attendance Log dashboard.
 */
export function OwnerAttendanceLogView({
  onProfileClick,
  onToast,
}: OwnerAttendanceLogViewProps) {
  const [selectedDate, setSelectedDate] = useState(OWNER_ATTENDANCE_DATES[0]);
  const [records, setRecords] = useState<OwnerAttendanceRecord[]>(
    INITIAL_OWNER_ATTENDANCE_RECORDS,
  );
  const [activeShift, setActiveShift] = useState<OwnerAttendanceShiftFilter>('all');
  const [activeStatus, setActiveStatus] = useState<OwnerAttendanceStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [consoleState, setConsoleState] =
    useState<OwnerAttendanceConsoleState>('active');

  const [detailsModalRecord, setDetailsModalRecord] =
    useState<OwnerAttendanceRecord | null>(null);
  const [correctModalRecord, setCorrectModalRecord] =
    useState<OwnerAttendanceRecord | null>(null);
  const [correctionReason, setCorrectionReason] = useState(
    'Verified student desk presence with biometric fallback.',
  );
  const [auditModalRecord, setAuditModalRecord] =
    useState<OwnerAttendanceRecord | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const summaryCounts = useMemo(() => {
    const absentDelta =
      records.filter((r) => r.status === 'absent').length -
      INITIAL_OWNER_ATTENDANCE_RECORDS.filter((r) => r.status === 'absent').length;
    const insideDelta =
      records.filter((r) => r.status === 'in-hall' || (r.status === 'late' && r.outValue === 'Inside')).length -
      INITIAL_OWNER_ATTENDANCE_RECORDS.filter(
        (r) => r.status === 'in-hall' || (r.status === 'late' && r.outValue === 'Inside'),
      ).length;

    const presentCount = Math.max(0, 186 - absentDelta);
    const absentCount = Math.max(0, 24 + absentDelta);
    const insideCount = Math.max(0, 64 + insideDelta);

    return { presentCount, absentCount, insideCount };
  }, [records]);

  const statusTabs = useMemo(
    () =>
      OWNER_ATTENDANCE_STATUS_FILTERS.map((tab) => {
        if (tab.id === 'present') return { ...tab, count: summaryCounts.presentCount };
        if (tab.id === 'absent') return { ...tab, count: summaryCounts.absentCount };
        return tab;
      }),
    [summaryCounts],
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return records.filter((rec) => {
      if (activeShift !== 'all' && rec.shiftCategory !== activeShift) return false;

      if (activeStatus === 'present' && rec.status === 'absent') return false;
      if (activeStatus === 'absent' && rec.status !== 'absent') return false;

      if (!q) return true;

      return (
        rec.name.toLowerCase().includes(q) ||
        rec.studentId.toLowerCase().includes(q) ||
        rec.desk.toLowerCase().includes(q)
      );
    });
  }, [records, activeShift, activeStatus, searchQuery]);

  const handleContextualAction = (rec: OwnerAttendanceRecord) => {
    if (rec.actionType === 'punch-out') {
      const updated: OwnerAttendanceRecord = {
        ...rec,
        status: 'present',
        statusBadgeText: 'Present',
        outValue: '12:00 PM',
        durationLabel: 'Duration',
        durationValue: '5h 46m',
        remarkTitle: 'Manual Punch Out (Owner)',
        remarkText: 'Turnstile exit logged manually by Owner Desk.',
        remarkTone: 'neutral',
        actionType: 'audit',
        actionButtonLabel: 'Audit Trail',
      };
      setRecords((prev) => prev.map((r) => (r.id === rec.id ? updated : r)));
      onToast(`Manual punch out recorded for ${rec.name} (12:00 PM)`);
      return;
    }

    if (rec.actionType === 'audit') {
      setAuditModalRecord(rec);
      return;
    }

    setCorrectionReason(
      rec.status === 'absent'
        ? 'Marked Present manually after verifying desk sign-in sheet.'
        : 'Attendance timestamp & grace threshold reviewed by Owner.',
    );
    setCorrectModalRecord(rec);
  };

  const applyAttendanceCorrection = () => {
    if (!correctModalRecord) return;

    const updated: OwnerAttendanceRecord = {
      ...correctModalRecord,
      status: 'manual',
      statusBadgeText: 'Present (Manual)',
      inLabel: 'Turnstile In',
      inValue: correctModalRecord.inValue === '—' ? '06:18 AM' : correctModalRecord.inValue,
      outLabel: 'Turnstile Out',
      outValue: correctModalRecord.outValue === '—' ? '12:00 PM' : correctModalRecord.outValue,
      durationLabel: 'Duration',
      durationValue:
        correctModalRecord.durationValue === 'No Swipes'
          ? '5h 42m'
          : correctModalRecord.durationValue,
      remarkTitle: 'Audit Record (Owner Override)',
      remarkText: correctionReason.trim() || 'Corrected by Owner Admin.',
      remarkTone: 'neutral',
      actionType: 'audit',
      actionButtonLabel: 'Audit Trail',
    };

    setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    onToast(`Attendance corrected for ${updated.name}`);
    setCorrectModalRecord(null);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      <OwnerAttendanceHeader
        onScanQrClick={() => setQrModalOpen(true)}
        onFilterSettingsClick={() =>
          onToast('Attendance grace threshold: 15 mins • Auto-SMS enabled')
        }
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        <BranchLiveSyncBanner
          selectedDate={selectedDate}
          onChangeDate={(dt) => {
            setSelectedDate(dt);
            onToast(`Loaded turnstile attendance log for ${dt}`);
          }}
        />

        <AttendanceSummaryRow
          presentCount={summaryCounts.presentCount}
          absentCount={summaryCounts.absentCount}
          insideCount={summaryCounts.insideCount}
        />

        <AttendanceFilterControls
          shiftTabs={OWNER_ATTENDANCE_SHIFT_FILTERS}
          activeShift={activeShift}
          onSelectShift={setActiveShift}
          statusTabs={statusTabs}
          activeStatus={activeStatus}
          onSelectStatus={setActiveStatus}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
        />

        {/* Edge-case QA states or live attendance cards */}
        {consoleState === 'empty' ? (
          <section className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
              <CalendarX2 className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-[#101828]">
              Empty Attendance Log
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">
              No turnstile events recorded for the selected shift slot yet.
            </p>
            <button
              type="button"
              onClick={() => setConsoleState('active')}
              className="mt-4 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white"
            >
              Restore Active Log
            </button>
          </section>
        ) : consoleState === 'sync-error' ? (
          <section className="rounded-[16px] border border-[#FECDCA] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCEBEC] text-[#F04438]">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-[#101828]">
              Turnstile Gate Sync Interrupted
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">
              Unable to reach Main Branch biometric reader #02. Retry hardware heartbeat or switch back.
            </p>
            <button
              type="button"
              onClick={() => {
                setConsoleState('active');
                onToast('Turnstile hardware connection restored');
              }}
              className="mt-4 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white"
            >
              Reconnect Turnstile Sync
            </button>
          </section>
        ) : consoleState === 'no-search' || filteredRecords.length === 0 ? (
          <section className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
              <SearchX className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-[#101828]">
              No Search Results Found
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">
              No students match the current shift, status, or search filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveShift('all');
                setActiveStatus('all');
                setConsoleState('active');
              }}
              className="mt-4 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-4 py-2 text-[12px] font-semibold text-[#101828]"
            >
              Reset Attendance Filters
            </button>
          </section>
        ) : (
          <section
            aria-label="Attendance Record Cards"
            className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3"
          >
            {filteredRecords.map((record) => (
              <OwnerAttendanceCard
                key={record.id}
                record={record}
                onViewDetails={setDetailsModalRecord}
                onContextualAction={handleContextualAction}
              />
            ))}
          </section>
        )}

        <ConsoleStateSwitcher
          activeState={consoleState}
          onSelectState={setConsoleState}
        />
      </main>

      {/* View Details Modal */}
      {detailsModalRecord && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setDetailsModalRecord(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  TURNSTILE MOVEMENT RECORD
                </p>
                <h3 className="mt-0.5 text-[16px] font-semibold text-[#101828]">
                  {detailsModalRecord.name}
                </h3>
                <p className="text-[11.5px] text-[#667085]">
                  {detailsModalRecord.studentId} • Desk {detailsModalRecord.desk}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsModalRecord(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">Shift Allocation</span>
                <span className="font-semibold text-[#101828]">
                  {detailsModalRecord.shiftName} ({detailsModalRecord.shiftTiming})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">{detailsModalRecord.inLabel}</span>
                <span className="font-semibold text-[#101828]">
                  {detailsModalRecord.inValue}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">{detailsModalRecord.outLabel}</span>
                <span className="font-semibold text-[#101828]">
                  {detailsModalRecord.outValue}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">{detailsModalRecord.durationLabel}</span>
                <span className="font-semibold text-[#101828]">
                  {detailsModalRecord.durationValue}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDetailsModalRecord(null)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* Correct / Mark Present Modal */}
      {correctModalRecord && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setCorrectModalRecord(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  OWNER ATTENDANCE OVERRIDE
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Correct Entry: {correctModalRecord.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCorrectModalRecord(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <label className="text-[11px] font-semibold text-[#344054]">
                Audit Override Reason
              </label>
              <textarea
                rows={3}
                value={correctionReason}
                onChange={(e) => setCorrectionReason(e.target.value)}
                className="mt-1.5 w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-[12px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
              />
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setCorrectModalRecord(null)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyAttendanceCorrection}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Manual Present
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Trail Modal */}
      {auditModalRecord && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setAuditModalRecord(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF5EF] text-[#12B76A]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#101828]">
                    Immutable Audit Trail
                  </h3>
                  <p className="text-[11px] text-[#667085]">
                    {auditModalRecord.name} • {auditModalRecord.studentId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuditModalRecord(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-[12px]">
              <div className="rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
                <p className="font-semibold text-[#101828]">
                  {auditModalRecord.remarkTitle ?? 'Audit Record (Admin-01)'}
                </p>
                <p className="mt-1 text-[#475467]">
                  {auditModalRecord.remarkText ?? 'Verified by Owner Portal.'}
                </p>
              </div>
              <p className="text-[11px] text-[#667085]">
                Hardware fallback timestamp signed at Main Branch Terminal • 08 Oct 2026.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAuditModalRecord(null)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* QR Turnstile Scan Modal */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 text-center shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[14px] border border-dashed border-[#2684E8] bg-[#EFF8FF] text-[#2684E8]">
              <QrCode className="h-8 w-8" strokeWidth={1.6} />
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-[#101828]">
              Turnstile QR Reader Ready
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">
              Scan student membership pass to record instant entry or exit for Main Branch.
            </p>
            <button
              type="button"
              onClick={() => {
                setQrModalOpen(false);
                onToast('Simulated pass scan synced to Attendance Log');
              }}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Close Scanner
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
