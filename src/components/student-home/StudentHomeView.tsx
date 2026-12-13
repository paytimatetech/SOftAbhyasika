import { useState } from 'react';
import { QrCode, X } from 'lucide-react';
import { INITIAL_STUDENT_RECENT_REQUEST } from '../../data/mockStudentHome';
import type { NavTabId } from '../../types/dashboard';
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
  onNavigate: (tab: NavTabId) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Student Home Dashboard (Home Screen STD v2).
 */
export function StudentHomeView({ onNavigate, onToast }: StudentHomeViewProps) {
  const recentRequest = INITIAL_STUDENT_RECENT_REQUEST;
  const [bottomTab, setBottomTab] = useState<
    'home' | 'attendance' | 'fees' | 'requests' | 'more'
  >('home');

  const [seatQrOpen, setSeatQrOpen] = useState(false);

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
        hasUnread
        onNotificationClick={() => onToast('1 fee reminder & 1 swap update unread')}
        onProfileClick={() => onNavigate('student-profile')}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <WelcomeGreetingSection />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Column: Current Seat + Membership Overview */}
          <div className="space-y-4 lg:col-span-6">
            <CurrentSeatCard
              onViewSeat={() => onNavigate('seats')}
              onRequestChange={() => onNavigate('create-request')}
              onOpenDeskQr={() => setSeatQrOpen(true)}
            />

            <MembershipOverviewCard
              onOpenMembership={() => onNavigate('my-membership')}
            />
          </div>

          {/* Right Column: Fees & Attendance + Quick Actions + Recent Request */}
          <div className="space-y-4 lg:col-span-6">
            <FeesAndAttendanceSection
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

      {/* Desk A-24 QR Modal */}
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
                  Desk A-24 • Quiet Pod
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

            <div className="mx-auto mt-4 flex h-36 w-36 items-center justify-center rounded-[14px] border border-dashed border-[#101828] bg-[#F7F8FA]">
              <QrCode className="h-24 w-24 text-[#101828]" strokeWidth={1.4} />
            </div>

            <p className="mt-3 text-[12px] font-semibold text-[#101828]">
              Rahul Sharma • Morning Shift (6:00 AM – 12:00 PM)
            </p>
            <p className="mt-0.5 text-[11px] text-[#667085]">
              Room A • Main Branch (FC Road, Pune)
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
