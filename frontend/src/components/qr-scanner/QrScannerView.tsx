import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { QR_SHIFT_OPTIONS } from '../../data/mockQrScanner';
import {
  fetchStaffAttendance,
  revertAttendanceScanApi,
  submitQrScanApi,
} from '../../services/staffApi';
import type {
  RecentQrVerification,
  ScanFeedbackStateId,
} from '../../types/dashboard';
import { BranchShiftInfoCard } from './BranchShiftInfoCard';
import { ManualStudentLookupCard } from './ManualStudentLookupCard';
import { QrScannerPanel } from './QrScannerPanel';
import {
  RecentVerificationCard,
  SecurityInformationCard,
} from './RecentVerificationCard';
import { ScanFeedbackSimulator } from './ScanFeedbackSimulator';
import { StaffAttendanceHeader } from './StaffAttendanceHeader';

interface QrScannerViewProps {
  selectedBranch: string;
  onBranchChange: (branch: string) => void;
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onBack: () => void;
  onNotificationClick: () => void;
  onProfileClick: () => void;
  onLogoutShift: () => void;
  onScanVerified?: (studentName: string, seatInfo: string, mode: 'in' | 'out') => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Staff Attendance QR Scanner screen.
 */
export function QrScannerView({
  selectedBranch,
  onBranchChange,
  unreadNotifications,
  notificationsOpen = false,
  onBack,
  onNotificationClick,
  onProfileClick,
  onLogoutShift,
  onScanVerified,
  onToast,
}: QrScannerViewProps) {
  const [selectedShift, setSelectedShift] = useState(QR_SHIFT_OPTIONS[0]);
  const [checkedInCount, setCheckedInCount] = useState(0);
  const [totalStudents, setTotalStudents] = useState(1);
  const [quickCandidates, setQuickCandidates] = useState<
    { studentCode: string; name: string; seatInfo: string }[]
  >([]);
  const [scanCursor, setScanCursor] = useState(0);
  const [lastLogId, setLastLogId] = useState('');

  const [flashEnabled, setFlashEnabled] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'Rear' | 'Front'>('Rear');
  const [zoomLevel, setZoomLevel] = useState<'1x' | '1.5x' | '2x'>('1x');

  const [lookupQuery, setLookupQuery] = useState('');
  const [feedbackState, setFeedbackState] =
    useState<ScanFeedbackStateId>('success-checkin');
  const [recentVerification, setRecentVerification] = useState<RecentQrVerification>({
    id: 'standby',
    name: 'Ready for Scan',
    initials: 'QR',
    statusLabel: 'Standby',
    studentId: '—',
    seatInfo: 'Select QR or lookup student',
    timestamp: 'Standby',
    membershipPlan: '—',
    validUntil: '—',
  });
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const loadScannerState = useCallback(async () => {
    try {
      const data = await fetchStaffAttendance(selectedBranch);
      setCheckedInCount(data.stats.present);
      setTotalStudents(data.stats.totalStudents);
      setQuickCandidates(data.studentDirectoryQuickList);
      if (data.recentVerification) {
        setRecentVerification(data.recentVerification);
        setLastLogId(data.recentVerification.logId);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load scanner terminal');
    }
  }, [selectedBranch, onToast]);

  useEffect(() => {
    void loadScannerState();
  }, [loadScannerState]);

  const cycleZoom = () => {
    setZoomLevel((z) => (z === '1x' ? '1.5x' : z === '1.5x' ? '2x' : '1x'));
  };

  const handleSimulateScan = async () => {
    const candidate = quickCandidates[scanCursor % Math.max(quickCandidates.length, 1)];
    if (!candidate) {
      onToast('No active students found in this branch yet — admit a student first or scan a signed AMSQR1 token');
      return;
    }
    const query = candidate.studentCode;
    try {
      const res = await submitQrScanApi({
        studentQuery: query,
        shiftLabel: selectedShift,
        gateLabel: 'QR Scanner #01 (Front Gate)',
      });
      setScanCursor((i) => i + 1);
      setRecentVerification(res.verification);
      setLastLogId(res.logId);
      setFeedbackState(res.eventType === 'CHECK_OUT' ? 'checkout' : 'success-checkin');
      await loadScannerState();
      onScanVerified?.(
        res.verification.name,
        res.verification.seatInfo,
        res.eventType === 'CHECK_OUT' ? 'out' : 'in',
      );
      onToast(
        `${res.eventType === 'CHECK_OUT' ? 'Checked out' : 'QR verified'}: ${res.verification.name} (${res.verification.studentId})`,
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'QR scan verification failed');
    }
  };

  const handleManualLookup = async () => {
    const q = lookupQuery.trim();
    if (!q) {
      onToast('Enter phone number, name, or STU-ID to look up student');
      return;
    }

    try {
      const isSignedToken = q.startsWith('AMSQR1.');
      const res = await submitQrScanApi({
        studentQuery: q,
        ...(isSignedToken ? {} : { eventType: 'CHECK_IN' as const }),
        shiftLabel: selectedShift,
        gateLabel: isSignedToken
          ? 'QR Scanner #01 (Signed Pass)'
          : 'Manual Desk Lookup #01',
      });
      setRecentVerification(res.verification);
      setLastLogId(res.logId);
      setFeedbackState(res.eventType === 'CHECK_OUT' ? 'checkout' : 'success-checkin');
      setLookupQuery('');
      await loadScannerState();
      onScanVerified?.(
        res.verification.name,
        res.verification.seatInfo,
        res.eventType === 'CHECK_OUT' ? 'out' : 'in',
      );
      onToast(
        isSignedToken
          ? `Signed QR verified (${res.eventType === 'CHECK_OUT' ? 'Checked Out' : 'Checked In'}): ${res.verification.name}`
          : `Manual lookup verified for ${res.verification.name} (${res.verification.studentId})`,
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'No matching student found');
    }
  };

  const handleUndoVerification = async () => {
    if (!lastLogId) {
      onToast('No recent scan entry to revert');
      return;
    }
    try {
      await revertAttendanceScanApi(lastLogId);
      setLastLogId('');
      setFeedbackState('checkout');
      await loadScannerState();
      onToast(`Reverted check-in entry for ${recentVerification.name}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to revert scan');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      <StaffAttendanceHeader
        selectedBranch={selectedBranch}
        onBack={onBack}
        unreadNotifications={unreadNotifications}
        notificationsOpen={notificationsOpen}
        onNotificationClick={onNotificationClick}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Column (Mobile Top): Branch/Shift + Dark QR Scanner + Manual Lookup */}
          <div className="space-y-4 lg:col-span-6">
            <BranchShiftInfoCard
              selectedBranch={selectedBranch}
              onBranchChange={(branch) => {
                onBranchChange(branch);
                onToast(`Scanner linked to ${branch}`);
              }}
              selectedShift={selectedShift}
              onShiftChange={(shift) => {
                setSelectedShift(shift);
                onToast(`Switched scanner shift: ${shift}`);
              }}
              checkedInCount={checkedInCount}
              totalCount={totalStudents}
              onLogoutClick={onLogoutShift}
            />

            <QrScannerPanel
              flashEnabled={flashEnabled}
              onToggleFlash={() => {
                setFlashEnabled((f) => !f);
                onToast(!flashEnabled ? 'Scanner torch enabled' : 'Scanner torch off');
              }}
              cameraFacing={cameraFacing}
              onFlipCamera={() =>
                setCameraFacing((c) => (c === 'Rear' ? 'Front' : 'Rear'))
              }
              zoomLevel={zoomLevel}
              onCycleZoom={cycleZoom}
              onSimulateScan={handleSimulateScan}
            />

            <ManualStudentLookupCard
              query={lookupQuery}
              onChangeQuery={setLookupQuery}
              onSubmitLookup={handleManualLookup}
            />
          </div>

          {/* Right Column (Mobile Bottom): Feedback Simulator + Recent Verification + Security */}
          <div className="space-y-4 lg:col-span-6">
            <ScanFeedbackSimulator
              selectedState={feedbackState}
              onSelectState={(id) => {
                setFeedbackState(id);
              }}
            />

            <RecentVerificationCard
              verification={recentVerification}
              onViewProfile={() => setProfileModalOpen(true)}
              onUndo={handleUndoVerification}
            />

            <SecurityInformationCard />
          </div>
        </div>
      </main>

      {/* Student Verification Profile Sheet */}
      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  VERIFIED STUDENT PASS
                </p>
                <h3 className="mt-0.5 text-[16px] font-semibold text-[#101828]">
                  {recentVerification.name}
                </h3>
                <p className="text-[11.5px] text-[#667085]">
                  {recentVerification.studentId} • {recentVerification.seatInfo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">Membership Plan</span>
                <span className="font-semibold text-[#101828]">
                  {recentVerification.membershipPlan}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Plan Validity</span>
                <span className="font-semibold text-[#12B76A]">
                  {recentVerification.validUntil}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Last Scan</span>
                <span className="font-semibold text-[#101828]">
                  {recentVerification.timestamp}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
