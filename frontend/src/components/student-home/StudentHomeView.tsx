import { useCallback, useEffect, useState } from 'react';
import { Copy, QrCode, RefreshCw, X } from 'lucide-react';
import type { BackendUserDto } from '../../services/authApi';
import {
  fetchMyPassQr,
  fetchMyStudentSnapshot,
  type LiveStudentPassQr,
  type LiveStudentSnapshot,
} from '../../services/studentApi';
import type { NavTabId, StudentHomeRequestItem } from '../../types/dashboard';
import { CurrentSeatCard } from './CurrentSeatCard';
import { FeesAndAttendanceSection } from './FeesAndAttendanceSection';
import { MembershipOverviewCard } from './MembershipOverviewCard';
import {
  RecentRequestCard,
  StudentHomeBottomNav,
  StudentQuickActionsGrid,
} from './QuickActionsAndRequests';
import {
  StudentHomeHeader,
  WelcomeGreetingSection,
} from './StudentHomeHeader';

interface StudentHomeViewProps {
  authUser?: BackendUserDto | null;
  onNavigate: (tab: NavTabId) => void;
  onToast?: (message: string) => void;
}

/**
 * Full-screen responsive Student Home Dashboard connected to the authenticated user's live PostgreSQL record.
 */
export function StudentHomeView({
  authUser,
  onNavigate,
  onToast,
}: StudentHomeViewProps) {
  const [snapshot, setSnapshot] = useState<LiveStudentSnapshot | null>(null);
  const [bottomTab, setBottomTab] = useState<
    'home' | 'attendance' | 'fees' | 'requests' | 'more'
  >('home');
  const [seatQrOpen, setSeatQrOpen] = useState(false);
  const [passQr, setPassQr] = useState<LiveStudentPassQr | null>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);

  const loadPassQr = useCallback(async () => {
    setQrLoading(true);
    setQrError(null);
    try {
      const res = await fetchMyPassQr();
      setPassQr(res.qr);
    } catch (err) {
      setQrError(err instanceof Error ? err.message : 'Unable to generate QR pass');
    } finally {
      setQrLoading(false);
    }
  }, []);

  useEffect(() => {
    if (seatQrOpen) {
      void loadPassQr();
    }
  }, [seatQrOpen, loadPassQr]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await fetchMyStudentSnapshot();
        if (!cancelled) setSnapshot(data);
      } catch (err) {
        if (!cancelled && onToast && authUser) {
          onToast(err instanceof Error ? err.message : 'Unable to load student space');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authUser, onToast]);

  const studentName =
    snapshot?.user.fullName ?? authUser?.fullName ?? 'Student';
  const studentCode =
    snapshot?.student?.studentCode ?? authUser?.studentProfile?.studentCode;
  const branchName =
    snapshot?.user.branch.name ?? authUser?.branch?.name ?? 'Main Branch';
  const seat = snapshot?.student?.seat ?? null;
  const membership = snapshot?.student?.membership ?? null;
  const fees = snapshot?.student?.fees;
  const attendance = snapshot?.student?.attendance;

  const recentRequest: StudentHomeRequestItem = snapshot?.student?.recentRequest ?? {
    id: 'no-request',
    title: 'No Requests Yet',
    statusLabel: 'Clear',
    description: 'Need a seat, shift change, or locker? Submit a new request anytime.',
    submittedAt: 'Active',
  };

  const handleBottomNav = (
    tab: 'home' | 'attendance' | 'fees' | 'requests' | 'more',
  ) => {
    setBottomTab(tab);
    if (tab === 'attendance') {
      onNavigate('student-attendance');
      return;
    }
    if (tab === 'fees') {
      onNavigate('student-fees');
      return;
    }
    if (tab === 'requests') {
      onNavigate('request-details');
      return;
    }
    if (tab === 'more') {
      onNavigate('student-profile');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      <StudentHomeHeader
        hasUnread={(snapshot?.student?.unreadNotifications ?? 0) > 0}
        onNotificationClick={() => onNavigate('student-notifications')}
        onProfileClick={() => onNavigate('student-profile')}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <WelcomeGreetingSection
          studentName={studentName}
          studentCode={studentCode}
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Column: Current Seat + Membership Overview */}
          <div className="space-y-4 lg:col-span-6">
            <CurrentSeatCard
              seatCode={seat?.code}
              hallName={seat?.hallName}
              zoneTag={seat?.zoneTag}
              shiftName={membership?.shiftName}
              shiftTiming={membership?.shiftTiming}
              branchName={branchName}
              onViewSeat={() => onNavigate('my-membership')}
              onRequestChange={() => onNavigate('create-request')}
              onOpenDeskQr={() => setSeatQrOpen(true)}
            />

            <MembershipOverviewCard
              planName={membership?.planName}
              validUntil={membership?.validUntil}
              daysRemaining={membership?.daysRemaining}
              validityPct={membership?.validityPct}
              onOpenMembership={() => onNavigate('my-membership')}
            />
          </div>

          {/* Right Column: Fees & Attendance + Quick Actions + Recent Request */}
          <div className="space-y-4 lg:col-span-6">
            <FeesAndAttendanceSection
              pendingInr={fees?.pendingInr}
              dueLabel={fees?.dueLabel}
              feeStatusLabel={fees?.statusLabel}
              attendanceRatePct={attendance?.ratePct}
              presentDays={attendance?.presentDays}
              absentDays={attendance?.absentDays}
              lateDays={attendance?.lateDays}
              onViewFees={() => onNavigate('student-fees')}
              onViewAttendanceLogs={() => onNavigate('student-attendance')}
            />

            <StudentQuickActionsGrid
              onSelectAction={(id, targetNav) => {
                if (id === 'fees-ledger') {
                  onNavigate('student-fees');
                  return;
                }
                if (id === 'attendance') {
                  onNavigate('student-attendance');
                  return;
                }
                if (id === 'new-requests') {
                  onNavigate('create-request');
                  return;
                }
                if (targetNav) onNavigate(targetNav);
              }}
            />

            <RecentRequestCard
              request={recentRequest}
              onCreateRequest={() => onNavigate('create-request')}
              onInspectRequest={() => onNavigate('request-details')}
            />
          </div>
        </div>
      </main>

      <StudentHomeBottomNav
        activeTab={bottomTab}
        onSelectTab={handleBottomNav}
      />

      {/* Dynamic Student Pass QR Modal */}
      {seatQrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setSeatQrOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 text-center shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3 text-left">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#2684E8]">
                  MY STUDY DESK PASS
                </p>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  {seat ? `Desk ${seat.code} • ${seat.hallName}` : studentCode || 'Student Pass'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSeatQrOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-auto mt-4 flex h-48 w-48 items-center justify-center overflow-hidden rounded-[14px] border border-[#EAECF0] bg-white p-2 shadow-inner">
              {qrLoading ? (
                <div className="flex flex-col items-center gap-2 text-[11px] text-[#667085]">
                  <RefreshCw className="h-5 w-5 animate-spin text-[#101828]" />
                  <span>Signing pass…</span>
                </div>
              ) : qrError ? (
                <div className="px-2 text-center text-[11px] text-[#F04438]">
                  {qrError}
                </div>
              ) : passQr ? (
                <img
                  src={passQr.dataUrl}
                  alt="Signed Student Attendance QR Pass"
                  className="h-full w-full object-contain"
                />
              ) : (
                <QrCode className="h-24 w-24 text-[#101828]" strokeWidth={1.4} />
              )}
            </div>

            {passQr && (
              <div className="mt-3 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadPassQr()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-3 py-1 text-[11px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Refresh Pass</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(passQr.token);
                    onToast?.('Signed QR pass token copied');
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#101828] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#1D2939]"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy Token</span>
                </button>
              </div>
            )}

            <p className="mt-3 text-[12px] font-semibold text-[#101828]">
              {studentName}
              {membership ? ` • ${membership.shiftName}` : ''}
            </p>
            <p className="mt-0.5 text-[10.5px] text-[#667085]">
              {passQr
                ? `Valid for 5 min • ${branchName} (expires ${new Date(passQr.expiresAtIso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })})`
                : `${studentCode ? `${studentCode} • ` : ''}${branchName}`}
            </p>

            <button
              type="button"
              onClick={() => setSeatQrOpen(false)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
