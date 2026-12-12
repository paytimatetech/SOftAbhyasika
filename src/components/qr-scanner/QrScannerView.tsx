import { useState } from 'react';
import { X } from 'lucide-react';
import {
  INITIAL_RECENT_VERIFICATION,
  MANUAL_LOOKUP_DIRECTORY,
  QR_SHIFT_OPTIONS,
} from '../../data/mockQrScanner';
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
  const [checkedInCount, setCheckedInCount] = useState(84);
  const totalStudents = 128;

  const [flashEnabled, setFlashEnabled] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'Rear' | 'Front'>('Rear');
  const [zoomLevel, setZoomLevel] = useState<'1x' | '1.5x' | '2x'>('1x');

  const [lookupQuery, setLookupQuery] = useState('');
  const [feedbackState, setFeedbackState] =
    useState<ScanFeedbackStateId>('success-checkin');
  const [recentVerification, setRecentVerification] = useState<RecentQrVerification>(
    INITIAL_RECENT_VERIFICATION,
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const cycleZoom = () => {
    setZoomLevel((z) => (z === '1x' ? '1.5x' : z === '1.5x' ? '2x' : '1x'));
  };

  const handleSimulateScan = () => {
    const nextCandidate =
      MANUAL_LOOKUP_DIRECTORY[
        (MANUAL_LOOKUP_DIRECTORY.findIndex((s) => s.studentId === recentVerification.studentId) +
          1) %
          MANUAL_LOOKUP_DIRECTORY.length
      ];

    setRecentVerification({
      ...nextCandidate,
      timestamp: 'Just now',
    });
    setFeedbackState('success-checkin');
    setCheckedInCount((c) => Math.min(totalStudents, c + 1));
    onScanVerified?.(nextCandidate.name, nextCandidate.seatInfo, 'in');
    onToast(`QR verified: ${nextCandidate.name} (${nextCandidate.studentId})`);
  };

  const handleManualLookup = () => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) {
      onToast('Enter phone number or STU-ID to look up student');
      return;
    }

    const match =
      MANUAL_LOOKUP_DIRECTORY.find(
        (s) =>
          s.studentId.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q),
      ) ?? INITIAL_RECENT_VERIFICATION;

    setRecentVerification({
      ...match,
      timestamp: 'Manual Lookup',
    });
    setFeedbackState('success-checkin');
    setLookupQuery('');
    onToast(`Manual lookup verified for ${match.name} (${match.studentId})`);
  };

  const handleUndoVerification = () => {
    setCheckedInCount((c) => Math.max(0, c - 1));
    setFeedbackState('checkout');
    onToast(`Reverted check-in entry for ${recentVerification.name}`);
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
