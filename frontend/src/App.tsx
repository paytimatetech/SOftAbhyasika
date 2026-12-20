import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronRight,
  Clock,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { ActionSheet } from './components/ActionSheet';
import { ActivityTimelineItem } from './components/ActivityTimelineItem';
import {
  BOTTOM_NAV_ITEMS,
  BottomNavigationItem,
  FACILITY_BOTTOM_NAV_ITEMS,
  FEES_BOTTOM_NAV_ITEMS,
  OWNER_ATTENDANCE_BOTTOM_NAV_ITEMS,
  OWNER_BOTTOM_NAV_ITEMS,
  PROFILE_BOTTOM_NAV_ITEMS,
  REMINDERS_BOTTOM_NAV_ITEMS,
  REPORTS_BOTTOM_NAV_ITEMS,
} from './components/BottomNavigationItem';
import { ConnectivityCard } from './components/ConnectivityCard';
import { Header } from './components/Header';
import { ProfileCard } from './components/ProfileCard';
import { QuickActionButton } from './components/QuickActionButton';
import { SidebarNav } from './components/SidebarNav';
import { StatisticsCard } from './components/StatisticsCard';
import { StatusBadge } from './components/StatusBadge';
import { TaskCard } from './components/TaskCard';
import { AddStudentView } from './components/admission/AddStudentView';
import { AttendanceDashboardView } from './components/attendance/AttendanceDashboardView';
import { AuthPortalView } from './components/auth/AuthPortalView';
import { BranchesView } from './components/branches/BranchesView';
import { CashflowLedgerView } from './components/collections/CashflowLedgerView';
import { CreateFacilityTicketView } from './components/create-facility-ticket/CreateFacilityTicketView';
import { CreateRequestView } from './components/create-request/CreateRequestView';
import { EditStudentProfileView } from './components/edit-student-profile/EditStudentProfileView';
import { ExpensesView } from './components/expenses/ExpensesView';
import { FacilityManagementView } from './components/facilities/FacilityManagementView';
import { FeesDashboardView } from './components/fees/FeesDashboardView';
import { LockerManagementView } from './components/lockers/LockerManagementView';
import { MyMembershipView } from './components/my-membership/MyMembershipView';
import { OwnerAttendanceLogView } from './components/owner-attendance/OwnerAttendanceLogView';
import { OwnerDashboardView } from './components/owner-dashboard/OwnerDashboardView';
import { PlansConfigView } from './components/plans-config/PlansConfigView';
import { OwnerProfileView } from './components/profile/OwnerProfileView';
import { QrScannerView } from './components/qr-scanner/QrScannerView';
import { RemindersDashboardView } from './components/reminders/RemindersDashboardView';
import { OwnerReportsView } from './components/reports/OwnerReportsView';
import { RequestDetailsView } from './components/request-details/RequestDetailsView';
import { StudentRequestsView } from './components/requests/StudentRequestsView';
import { RolesPermissionsView } from './components/roles/RolesPermissionsView';
import { SeatManagementView } from './components/seats/SeatManagementView';
import { OwnerSettingsView } from './components/settings/OwnerSettingsView';
import { StaffManagementView } from './components/staff/StaffManagementView';
import { StaffNotificationsView } from './components/staff-notifications/StaffNotificationsView';
import { StudentAttendanceView } from './components/student-attendance/StudentAttendanceView';
import { StudentFacilitiesView } from './components/student-facilities/StudentFacilitiesView';
import { StudentFeesView } from './components/student-fees/StudentFeesView';
import { StudentHomeView } from './components/student-home/StudentHomeView';
import { StudentNotificationsView } from './components/student-notifications/StudentNotificationsView';
import { StudentProfileView } from './components/student-profile/StudentProfileView';
import { StudentDirectoryView } from './components/students/StudentDirectoryView';
import { TicketDetailsView } from './components/ticket-details/TicketDetailsView';
import {
  CONNECTIVITY_STATUS,
  QUICK_ACTIONS,
} from './data/mockDashboard';
import { ROLE_ALLOWED_TABS, ROLE_HOME_NAV } from './data/roleAccess';
import { supabase } from './lib/supabase';
import {
  type BackendUserDto,
  logoutSession,
  mapBackendRoleToFrontend,
  restoreAuthenticatedUser,
} from './services/authApi';
import {
  collectStaffFeeApi,
  decideStudentRequestApi,
  fetchStaffDashboard,
  submitManualPunchApi,
} from './services/staffApi';
import type {
  ActivityFeedItem,
  AttendanceActivityRecord,
  AttendanceEventAction,
  AuthRoleId,
  NavTabId,
  PlansConfigTabId,
  QuickActionItem,
  SeatTileData,
  StaffProfile,
  StatMetric,
  StudentRecord,
  TaskActionButton,
  UrgentTaskItem,
} from './types/dashboard';

type ActiveSheet =
  | { type: 'quick-action'; action: QuickActionItem }
  | { type: 'task-review'; task: UrgentTaskItem; action: TaskActionButton }
  | { type: 'student-detail'; student: StudentRecord; mode: 'profile' | 'edit' | 'pass' }
  | { type: 'seat-profile'; seat: SeatTileData }
  | { type: 'attendance-detail'; record: AttendanceActivityRecord; action: AttendanceEventAction }
  | { type: 'manual-punch' }
  | { type: 'gate-status' }
  | { type: 'duplicate-profile' }
  | { type: 'notifications' }
  | { type: 'settings' }
  | { type: 'all-tasks' }
  | { type: 'all-activity' }
  | null;

export function App() {
  const [branchOptions, setBranchOptions] = useState<string[]>(['Main Branch']);
  const [shiftOptions, setShiftOptions] = useState<string[]>(['Shift 1 • Morning']);
  const [selectedBranch, setSelectedBranch] = useState('Main Branch');
  const [selectedShift, setSelectedShift] = useState('Shift 1 • Morning');
  const [activeRole, setActiveRole] = useState<AuthRoleId>('student');
  const [authUser, setAuthUser] = useState<BackendUserDto | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeNav, setActiveNav] = useState<NavTabId>('auth');
  const [plansConfigTab, setPlansConfigTab] = useState<PlansConfigTabId>('plans');
  const [isAddingStudent, setIsAddingStudent] = useState(false);

  const [staffProfile, setStaffProfile] = useState<StaffProfile>({
    initials: 'ST',
    name: 'Front Desk Staff',
    role: 'Front Desk Staff',
    date: new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    duty: 'Desk Duty',
    shiftTiming: '07:00 – 15:00',
    isLiveShift: true,
  });
  const [stats, setStats] = useState<StatMetric[]>([]);
  const [pendingTotalCount, setPendingTotalCount] = useState(0);
  const [tasks, setTasks] = useState<UrgentTaskItem[]>([]);
  const [activities, setActivities] = useState<ActivityFeedItem[]>([]);
  const [staffNotifs, setStaffNotifs] = useState<
    { id: string; title: string; detail: string; time: string }[]
  >([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [attendanceRefreshKey, setAttendanceRefreshKey] = useState(0);

  // Manual attendance override form fields
  const [manualStudentQuery, setManualStudentQuery] = useState('');
  const [manualGovtId4, setManualGovtId4] = useState('');
  const [manualOverrideNote, setManualOverrideNote] = useState('');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const loadStaffDashboard = useCallback(async () => {
    try {
      const data = await fetchStaffDashboard(selectedBranch);
      setBranchOptions(data.branchOptions);
      if (data.shiftOptions.length > 0) {
        setShiftOptions(data.shiftOptions);
        setSelectedShift((prev) =>
          data.shiftOptions.includes(prev) ? prev : data.shiftOptions[0],
        );
      }
      setStaffProfile(data.staffProfile);
      setStats(data.stats);
      setPendingTotalCount(data.pendingTotalCount);
      setTasks(data.urgentTasks);
      setActivities(data.activities);
      setStaffNotifs(data.notifications);
      setUnreadNotifications(data.unreadNotifications);
    } catch {
      // Non-staff roles or unauthenticated startup skip staff dashboard fetch
    }
  }, [selectedBranch]);

  useEffect(() => {
    if (authUser && (authUser.role === 'STAFF' || authUser.role === 'OWNER')) {
      void loadStaffDashboard();
    }
  }, [authUser, loadStaffDashboard]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const user = await restoreAuthenticatedUser();
        if (cancelled || !user) return;
        const role = mapBackendRoleToFrontend(user.role);
        setAuthUser(user);
        setActiveRole(role);
        if (user.branch?.name) {
          setSelectedBranch(user.branch.name);
        }
        setActiveNav((prev) => (prev === 'auth' ? ROLE_HOME_NAV[role] : prev));
      } finally {
        if (!cancelled) setAuthChecking(false);
      }
    })();
    const subscription = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setAuthUser(null);
        setActiveNav('auth');
      }
    });

    return () => {
      cancelled = true;
      subscription?.data.subscription.unsubscribe();
    };
  }, []);

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  const prependActivity = (entry: Omit<ActivityFeedItem, 'id' | 'time'>) => {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    setActivities((prev) => [
      {
        ...entry,
        id: `act-${Date.now()}`,
        time: formattedTime,
      },
      ...prev,
    ]);
  };

  const handleTaskAction = async (task: UrgentTaskItem, action: TaskActionButton) => {
    if (action.id === 'review') {
      setActiveSheet({ type: 'task-review', task, action });
      return;
    }

    if (action.id === 'remind') {
      showToast(`Payment reminder queued for ${task.studentName} (${task.codeOrDesk})`);
      prependActivity({
        actorName: task.studentName,
        description: 'Overdue renewal reminder logged via Staff Desk',
        meta: `${task.codeOrDesk} • ${task.amountDue ?? 'Due reminder'}`,
        type: 'swap',
      });
      return;
    }

    if (action.id === 'collect') {
      const dueAmt = Number((task.amountDue ?? '').replace(/\D/g, '')) || 2200;
      try {
        const res = await collectStaffFeeApi({
          invoiceId: task.id,
          amount: dueAmt,
          method: 'UPI',
        });
        await loadStaffDashboard();
        showToast(`Collected ₹${res.amount.toLocaleString('en-IN')} from ${task.studentName} (${res.receiptNumber})`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to collect overdue fee');
      }
      return;
    }

    if (action.id === 'approve' || action.id === 'assign') {
      try {
        await decideStudentRequestApi(task.id, 'Approved');
        await loadStaffDashboard();
        showToast(
          task.category === 'locker'
            ? `Approved locker request for ${task.studentName}`
            : `Approved desk transfer for ${task.studentName}`,
        );
        setActiveSheet(null);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to process request');
      }
    }
  };

  const handleQuickAction = (action: QuickActionItem) => {
    if (action.id === 'scan-qr') {
      setActiveNav('qr-scanner');
      return;
    }
    if (action.id === 'add-student') {
      setIsAddingStudent(true);
      return;
    }
    if (action.id === 'seat-layout') {
      setActiveNav('seats');
      return;
    }
    if (action.id === 'collect-fee') {
      setActiveNav('fees');
      return;
    }
    setActiveSheet({ type: 'quick-action', action });
  };

  const handleSelectNav = (id: NavTabId) => {
    setIsAddingStudent(false);
    if (id === 'auth' || !authUser) {
      void logoutSession();
      setAuthUser(null);
      setActiveNav('auth');
      return;
    }

    let resolvedId = id;
    if (activeRole === 'owner') {
      if (id === 'home') resolvedId = 'owner-dashboard';
      else if (id === 'attendance') resolvedId = 'owner-attendance';
      else if (id === 'fees') resolvedId = 'owner-fees';
    }

    if (!ROLE_ALLOWED_TABS[activeRole].includes(resolvedId)) {
      showToast(`Restricted module for ${activeRole} login — switch role to access`);
      return;
    }
    setActiveNav(resolvedId);
  };

  const visibleActivities = activities.slice(0, 4);

  if (authChecking) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F8FA]">
        <div className="flex flex-col items-center gap-3 rounded-[16px] border border-[#EAECF0] bg-white px-8 py-6 shadow-sm">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#EAECF0] border-t-[#101828]" />
          <p className="text-[12.5px] font-medium text-[#667085]">
            Verifying secure session…
          </p>
        </div>
      </div>
    );
  }

  // Strict Security Gate: Nobody can view any app module without a verified Supabase login.
  if (!authUser || activeNav === 'auth') {
    return (
      <>
        <AuthPortalView
          selectedBranch={selectedBranch}
          branchOptions={branchOptions}
          onChangeBranch={(branch) => setSelectedBranch(branch)}
          onAuthenticated={(role, targetNav, msg, user) => {
            if (!user) return;
            setAuthUser(user);
            setActiveRole(role);
            setIsAddingStudent(false);
            setActiveNav(targetNav);
            showToast(msg);
          }}
          onToast={showToast}
        />
        {toastMessage && (
          <div className="fixed bottom-6 left-1/2 z-50 w-[calc(100%-32px)] max-w-[380px] -translate-x-1/2 rounded-[12px] bg-[#101828] px-3.5 py-2.5 text-[12px] font-medium text-white shadow-[0_8px_24px_rgba(16,24,40,0.22)]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12B76A]" strokeWidth={2} />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] md:flex">
      {/* Tablet & Laptop Sidebar Navigation */}
      <SidebarNav
          activeRole={activeRole}
          activeNav={activeNav}
          authUser={authUser}
          onSelect={handleSelectNav}
          onSwitchAccount={() => {
            setActiveSheet(null);
            setIsAddingStudent(false);
            void logoutSession();
            setAuthUser(null);
            setActiveNav('auth');
            showToast('Signed out — choose Student, Staff, or Owner portal');
          }}
          selectedBranch={selectedBranch}
          selectedShift={selectedShift}
        />

      {/* Fluid Main App Viewport (Full width on iPhone/Android, fills remaining space on Tablet/Laptop) */}
      <div
        className={`relative min-h-screen min-w-0 flex-1 bg-[#F7F8FA] ${
          isAddingStudent ? '' : 'pb-[92px] md:pb-10'
        }`}
      >
        {/* Top Header for Home view only (all dedicated screens provide their own top bars) */}
        {!isAddingStudent && activeNav === 'home' && (
          <Header
            userName={authUser?.fullName ?? staffProfile.name}
            selectedBranch={selectedBranch}
            selectedShift={selectedShift}
            branchOptions={branchOptions}
            shiftOptions={shiftOptions}
            onBranchChange={(branch) => {
              setSelectedBranch(branch);
              showToast(`Switched branch to ${branch}`);
            }}
            onShiftChange={(shift) => {
              setSelectedShift(shift);
              showToast(`Viewing ${shift}`);
            }}
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onSettingsClick={() =>
              activeRole === 'owner'
                ? setActiveNav('more')
                : setActiveSheet({ type: 'settings' })
            }
          />
        )}

        {/* Main Screen Router (Protected — authUser is guaranteed) */}
        {isAddingStudent ? (
          <AddStudentView
            onBack={() => setIsAddingStudent(false)}
            onClose={() => setIsAddingStudent(false)}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onReviewExistingProfile={() => setActiveSheet({ type: 'duplicate-profile' })}
            onToast={showToast}
            onCompleteStep1={({ fullName }) => {
              prependActivity({
                actorName: fullName,
                description: 'Admission Step 1 saved — Membership Plan next',
                meta: `${selectedBranch} • Personal Details Verified`,
                type: 'onboarding',
              });
              showToast(`Step 1 saved for ${fullName} — select Membership Plan`);
            }}
            onAdmissionCompleted={() => {
              void loadStaffDashboard();
            }}
          />
        ) : activeNav === 'students' ? (
          <StudentDirectoryView
            isOwner={activeRole === 'owner'}
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onSettingsClick={() =>
              activeRole === 'owner'
                ? setActiveNav('more')
                : setActiveSheet({ type: 'settings' })
            }
            onProfileIconClick={() => setActiveSheet({ type: 'settings' })}
            onAddStudentClick={() => setIsAddingStudent(true)}
            onToast={showToast}
            onStudentPrimaryAction={(student) => {
              if (student.fees?.tone === 'overdue' || student.fees?.tone === 'pending') {
                setActiveNav('fees');
                showToast(`Open Fees & Dues to collect payment from ${student.name}`);
                return;
              }
              if (student.primaryActionLabel === 'Convert to Admission') {
                setIsAddingStudent(true);
                return;
              }
              if (student.primaryActionLabel === 'View Profile') {
                setActiveSheet({ type: 'student-detail', student, mode: 'profile' });
                return;
              }
              showToast(`${student.primaryActionLabel}: ${student.name}`);
            }}
            onStudentSecondaryAction={(student, kind) => {
              if (kind === 'call') {
                showToast(`Calling ${student.name} (${student.phone})`);
                return;
              }
              if (kind === 'menu') {
                setActiveSheet({ type: 'student-detail', student, mode: 'profile' });
                return;
              }
              setActiveSheet({ type: 'student-detail', student, mode: kind });
            }}
          />
        ) : activeNav === 'attendance' ? (
          <AttendanceDashboardView
            selectedBranch={selectedBranch}
            branchOptions={branchOptions}
            refreshKey={attendanceRefreshKey}
            onBranchChange={(branch) => {
              setSelectedBranch(branch);
              showToast(`Switched branch to ${branch}`);
            }}
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onScanQrClick={() => setActiveNav('qr-scanner')}
            onManualPunchClick={() => setActiveSheet({ type: 'manual-punch' })}
            onGateStatusClick={() => setActiveSheet({ type: 'gate-status' })}
            onEventAction={(record, action) =>
              setActiveSheet({ type: 'attendance-detail', record, action })
            }
            onToast={showToast}
          />
        ) : activeNav === 'seats' ? (
          <SeatManagementView
            selectedBranch={selectedBranch}
            branchOptions={branchOptions}
            onBranchChange={(branch) => {
              setSelectedBranch(branch);
              showToast(`Switched branch to ${branch}`);
            }}
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onTransferSeat={(seat) => {
              showToast(`Initiated transfer flow for ${seat.displayCode}`);
              setActiveNav('requests');
            }}
            onViewProfile={(seat) => setActiveSheet({ type: 'seat-profile', seat })}
            onToast={showToast}
          />
        ) : activeNav === 'requests' ? (
          <StudentRequestsView
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onOpenFacilities={() => setActiveNav('facilities')}
            onToast={showToast}
          />
        ) : activeNav === 'facilities' ? (
          <FacilityManagementView
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onOpenRequests={() => setActiveNav('requests')}
            onToast={showToast}
          />
        ) : activeNav === 'lockers' ? (
          <LockerManagementView
            selectedBranch={selectedBranch}
            unreadNotifications={unreadNotifications}
            onBack={() => setActiveNav('home')}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onKeyDepositCollected={() => {
              void loadStaffDashboard();
            }}
            onToast={showToast}
          />
        ) : activeNav === 'fees' ? (
          <FeesDashboardView
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onPaymentRecorded={() => {
              void loadStaffDashboard();
            }}
            onToast={showToast}
          />
        ) : activeNav === 'owner-fees' ? (
          <CashflowLedgerView
            onProfileClick={() => setActiveNav('owner-profile')}
            onPaymentRecorded={() => {
              void loadStaffDashboard();
            }}
            onToast={showToast}
          />
        ) : activeNav === 'expenses' ? (
          <ExpensesView
            onBack={() => setActiveNav('owner-dashboard')}
            onProfileClick={() => setActiveNav('owner-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'reminders' ? (
          <RemindersDashboardView
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onBack={() => setActiveNav('home')}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveNav('owner-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'owner-profile' ? (
          <OwnerProfileView
            onOpenOwnerSettings={() => setActiveNav('more')}
            onLogoutSuccess={() => {
              void logoutSession();
              setAuthUser(null);
              showToast('Logged out of Owner Profile safely');
              setActiveNav('auth');
            }}
            onToast={showToast}
          />
        ) : activeNav === 'reports' ? (
          <OwnerReportsView
            onProfileClick={() => setActiveNav('owner-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'owner-attendance' ? (
          <OwnerAttendanceLogView
            onProfileClick={() => setActiveNav('owner-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'qr-scanner' ? (
          <QrScannerView
            selectedBranch={selectedBranch}
            onBranchChange={(branch) => {
              setSelectedBranch(branch);
              showToast(`Switched branch to ${branch}`);
            }}
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onBack={() => setActiveNav('attendance')}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onLogoutShift={() => {
              showToast('Logged out of Morning Shift QR Terminal');
              setActiveNav('home');
            }}
            onScanVerified={() => {
              setAttendanceRefreshKey((k) => k + 1);
              void loadStaffDashboard();
            }}
            onToast={showToast}
          />
        ) : activeNav === 'owner-dashboard' ? (
          <OwnerDashboardView
            unreadNotifications={unreadNotifications}
            notificationsOpen={activeSheet?.type === 'notifications'}
            onNotificationClick={() => {
              setUnreadNotifications(0);
              setActiveSheet({ type: 'notifications' });
            }}
            onProfileClick={() => setActiveNav('owner-profile')}
            onNavigate={handleSelectNav}
            onToast={showToast}
          />
        ) : activeNav === 'branches' ? (
          <BranchesView
            activeBranchName={selectedBranch}
            onSelectActiveBranch={(branchName) => setSelectedBranch(branchName)}
            onBack={() => setActiveNav('owner-dashboard')}
            onProfileClick={() => setActiveNav('owner-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'staff-management' ? (
          <StaffManagementView
            onBack={() => setActiveNav('owner-dashboard')}
            onProfileClick={() => setActiveNav('owner-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'roles-permissions' ? (
          <RolesPermissionsView
            onBack={() => setActiveNav('more')}
            onProfileClick={() => setActiveNav('owner-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'plans-config' ? (
          <PlansConfigView
            key={plansConfigTab}
            initialTab={plansConfigTab}
            onBack={() => setActiveNav('more')}
            onProfileClick={() => setActiveNav('owner-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'staff-notifications' ? (
          <StaffNotificationsView
            onBack={() => setActiveNav('home')}
            onProfileClick={() => setActiveSheet({ type: 'settings' })}
            onNavigate={handleSelectNav}
            onToast={showToast}
          />
        ) : activeNav === 'student-home' ? (
          <StudentHomeView
            authUser={authUser}
            onNavigate={handleSelectNav}
            onToast={showToast}
          />
        ) : activeNav === 'student-notifications' ? (
          <StudentNotificationsView
            onBack={() => setActiveNav('student-home')}
            onProfileClick={() => setActiveNav('student-profile')}
            onNavigate={handleSelectNav}
            onToast={showToast}
          />
        ) : activeNav === 'student-attendance' ? (
          <StudentAttendanceView
            onBack={() => setActiveNav('student-home')}
            onOpenQrScanner={() =>
              showToast('Show your Student Pass QR on Home screen at Gate #01')
            }
            onProfileClick={() => setActiveNav('student-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'student-fees' ? (
          <StudentFeesView
            onBack={() => setActiveNav('student-home')}
            onToast={showToast}
          />
        ) : activeNav === 'request-details' ? (
          <RequestDetailsView
            selectedRequestId={selectedRequestId}
            onBack={() => setActiveNav('student-home')}
            onProfileClick={() => setActiveNav('student-profile')}
            onCreateRequest={() => setActiveNav('create-request')}
            onToast={showToast}
          />
        ) : activeNav === 'create-request' ? (
          <CreateRequestView
            onBack={() => setActiveNav('student-home')}
            onProfileClick={() => setActiveNav('student-profile')}
            onTrackRequests={(requestId) => {
              if (requestId) setSelectedRequestId(requestId);
              setActiveNav('request-details');
            }}
            onToast={showToast}
          />
        ) : activeNav === 'student-facilities' ? (
          <StudentFacilitiesView
            onBack={() => setActiveNav('student-home')}
            onProfileClick={() => setActiveNav('student-profile')}
            onReportIssueClick={() => setActiveNav('create-facility-ticket')}
            onViewTicketDetails={(ticketId) => {
              if (ticketId) setSelectedTicketId(ticketId);
              setActiveNav('ticket-details');
            }}
            onToast={showToast}
          />
        ) : activeNav === 'create-facility-ticket' ? (
          <CreateFacilityTicketView
            onBack={() => setActiveNav('student-facilities')}
            onProfileClick={() => setActiveNav('student-profile')}
            onTicketSubmitted={({ id, category, location }) => {
              prependActivity({
                actorName: authUser?.fullName ?? 'Student',
                description: `Reported ${category} maintenance issue`,
                meta: `${location} • Maintenance Ticket`,
                type: 'swap',
              });
              if (id) {
                setSelectedTicketId(id);
                setActiveNav('ticket-details');
              } else {
                setActiveNav('student-facilities');
              }
            }}
            onToast={showToast}
          />
        ) : activeNav === 'ticket-details' ? (
          <TicketDetailsView
            selectedTicketId={selectedTicketId}
            onBack={() => setActiveNav('student-facilities')}
            onProfileClick={() => setActiveNav('student-profile')}
            onToast={showToast}
          />
        ) : activeNav === 'student-profile' ? (
          <StudentProfileView
            authUser={authUser}
            onBack={() => setActiveNav('student-home')}
            onNavigateTab={handleSelectNav}
            onToast={showToast}
          />
        ) : activeNav === 'edit-student-profile' ? (
          <EditStudentProfileView
            authUser={authUser}
            onBack={() => setActiveNav('student-profile')}
            onCancel={() => setActiveNav('student-profile')}
            onSaveProfile={(updated) => {
              setAuthUser((prev) =>
                prev ? { ...prev, fullName: updated.fullName.trim() || prev.fullName } : prev,
              );
            }}
            onToast={showToast}
          />
        ) : activeNav === 'my-membership' ? (
          <MyMembershipView
            onBack={() => setActiveNav('student-profile')}
            onNavigateToRequests={() => setActiveNav('request-details')}
            onToast={showToast}
          />
        ) : activeNav === 'home' ? (
          <main className="mx-auto w-full max-w-[1440px] space-y-6 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
            {/* Top Summary Row: Staff Profile + 4 Statistics Cards */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-5 xl:col-span-4">
                <ProfileCard profile={staffProfile} />
              </div>

              <section
                aria-label="Library Shift Statistics"
                className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7 lg:grid-cols-2 xl:col-span-8 xl:grid-cols-4"
              >
                {stats.map((metric) => (
                  <StatisticsCard key={metric.id} metric={metric} />
                ))}
              </section>
            </div>

            {/* Responsive 2-column Body on Laptop/Desktop, stacked on Mobile/Tablet */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7 xl:col-span-8">
                {/* Quick Actions Section */}
                <section aria-label="Desk Quick Actions">
                  <div className="mb-3.5 flex items-center justify-between">
                    <h3 className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#475467]">
                      DESK QUICK ACTIONS
                    </h3>
                    <span className="rounded-full border border-[#B2DDFF] bg-[#EFF8FF] px-3 py-0.5 text-[11.5px] font-semibold text-[#175CD3]">
                      High throughput
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {QUICK_ACTIONS.map((action) => (
                      <QuickActionButton
                        key={action.id}
                        action={action}
                        onClick={handleQuickAction}
                      />
                    ))}
                  </div>
                </section>

                {/* Urgent Action Items */}
                <section aria-label="Urgent Action Items">
                  <div className="mb-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-[17px] font-semibold leading-[22px] text-[#101828] md:text-[18px]">
                        Urgent Action Items
                      </h3>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#101828] text-[12px] font-semibold tabular-nums text-white">
                        {tasks.length}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveNav('requests')}
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2684E8] hover:text-[#175CD3]"
                    >
                      <span>View All ({pendingTotalCount})</span>
                      <ChevronRight className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>

                  {tasks.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      {tasks.map((task) => (
                        <TaskCard key={task.id} task={task} onAction={handleTaskAction} />
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-[14px] border border-[#EAECF0] bg-white p-5 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                      <CheckCircle2 className="mx-auto h-6 w-6 text-[#12B76A]" strokeWidth={1.75} />
                      <p className="mt-2 text-[13px] font-semibold text-[#101828]">
                        All urgent desk tasks resolved
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#667085]">
                        Shift 1 queue is currently clear.
                      </p>
                    </div>
                  )}
                </section>
              </div>

              <div className="space-y-6 lg:col-span-5 xl:col-span-4">
                {/* Internet Connectivity Card */}
                <ConnectivityCard connectivity={CONNECTIVITY_STATUS} />

                {/* Live Activity Section */}
                <section aria-label="Live Activity">
                  <div className="mb-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[17px] font-semibold leading-[22px] text-[#101828] md:text-[18px]">
                        Live Activity
                      </h3>
                      <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#12B76A]" />
                    </div>
                    <span className="rounded-full border border-[#EAECF0] bg-white px-3 py-0.5 text-[11.5px] font-medium text-[#667085]">
                      Shift 1 Feed
                    </span>
                  </div>

                  <div>
                    {visibleActivities.map((item, idx) => (
                      <ActivityTimelineItem
                        key={item.id}
                        item={item}
                        isLast={idx === visibleActivities.length - 1}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveSheet({ type: 'all-activity' })}
                    className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#EAECF0] bg-white py-3 text-[13.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:bg-[#F2F4F7]"
                  >
                    <Activity className="h-4 w-4 text-[#2684E8]" strokeWidth={1.85} />
                    <span>View Full Activity Log</span>
                  </button>
                </section>
              </div>
            </div>
          </main>
        ) : (
          <OwnerSettingsView
            onNavigateModule={handleSelectNav}
            onOpenPlansConfig={(tab) => {
              setPlansConfigTab(tab);
              handleSelectNav('plans-config');
            }}
            onToast={showToast}
          />
        )}

        {/* Toast Feedback Banner */}
        {toastMessage && (
          <div className="fixed bottom-[82px] left-1/2 z-[100] w-[calc(100%-32px)] max-w-[420px] -translate-x-1/2 rounded-[12px] bg-[#101828] px-3.5 py-2.5 text-[12px] font-medium text-white shadow-[0_8px_24px_rgba(16,24,40,0.28)] md:bottom-6 md:left-auto md:right-6 md:w-auto md:translate-x-0">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12B76A]" strokeWidth={2} />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}

        {/* Mobile Fixed Bottom Navigation Bar (hidden on Tablet/Laptop, Add Student, and dedicated Student Profile/Edit footer screens) */}
        {!isAddingStudent &&
          activeNav !== 'student-home' &&
          activeNav !== 'student-notifications' &&
          activeNav !== 'student-attendance' &&
          activeNav !== 'student-fees' &&
          activeNav !== 'request-details' &&
          activeNav !== 'create-request' &&
          activeNav !== 'student-facilities' &&
          activeNav !== 'create-facility-ticket' &&
          activeNav !== 'ticket-details' &&
          activeNav !== 'student-profile' &&
          activeNav !== 'edit-student-profile' &&
          activeNav !== 'my-membership' && (
          <nav
            aria-label="Primary Navigation"
            className="fixed bottom-0 left-0 right-0 z-30 flex w-full items-center gap-1.5 border-t border-[#EAECF0] bg-white/95 px-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md shadow-[0_-4px_16px_rgba(16,24,40,0.06)] md:hidden"
          >
            {(activeNav === 'facilities'
              ? FACILITY_BOTTOM_NAV_ITEMS
              : activeNav === 'fees' || activeNav === 'owner-fees'
                ? FEES_BOTTOM_NAV_ITEMS
                : activeNav === 'reports'
                  ? REPORTS_BOTTOM_NAV_ITEMS
                  : activeNav === 'owner-attendance'
                    ? OWNER_ATTENDANCE_BOTTOM_NAV_ITEMS
                    : activeNav === 'reminders'
                      ? REMINDERS_BOTTOM_NAV_ITEMS
                      : activeNav === 'owner-profile'
                        ? PROFILE_BOTTOM_NAV_ITEMS
                        : activeNav === 'more' ||
                            activeNav === 'owner-dashboard' ||
                            activeNav === 'staff-management' ||
                            activeNav === 'roles-permissions'
                          ? OWNER_BOTTOM_NAV_ITEMS
                          : BOTTOM_NAV_ITEMS
            ).map((item) => (
              <BottomNavigationItem
                key={item.id}
                item={item}
                compact={activeNav === 'owner-attendance'}
                useSettingsIconForMore={activeNav === 'more'}
                isActive={
                  activeNav === item.id ||
                  (activeNav === 'owner-dashboard' && item.id === 'home') ||
                  (activeNav === 'owner-fees' && item.id === 'fees') ||
                  ((activeNav === 'owner-attendance' || activeNav === 'qr-scanner') &&
                    item.id === 'attendance') ||
                  ((activeNav === 'requests' ||
                    activeNav === 'owner-profile' ||
                    activeNav === 'staff-management' ||
                    activeNav === 'roles-permissions' ||
                    activeNav === 'staff-notifications') &&
                    item.id === 'more')
                }
                onSelect={handleSelectNav}
              />
            ))}
          </nav>
        )}

        {/* Contextual Action Sheets */}
        <ActionSheet
          isOpen={activeSheet?.type === 'quick-action'}
          onClose={() => setActiveSheet(null)}
          title={activeSheet?.type === 'quick-action' ? activeSheet.action.title : ''}
          subtitle={activeSheet?.type === 'quick-action' ? activeSheet.action.subtitle : ''}
        >
          {activeSheet?.type === 'quick-action' && (
            <div className="space-y-3">
              {activeSheet.action.id === 'scan-qr' && (
                <div className="rounded-[12px] border border-dashed border-[#2684E8] bg-[#EFF8FF] p-5 text-center">
                  <QrCode className="mx-auto h-10 w-10 text-[#2684E8]" strokeWidth={1.5} />
                  <p className="mt-2 text-[13px] font-semibold text-[#101828]">
                    QR Terminal Ready
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#667085]">
                    Hold member ID pass near the front desk scanner.
                  </p>
                </div>
              )}
              {activeSheet.action.id === 'add-student' && (
                <div className="space-y-2 rounded-[12px] bg-[#F7F8FA] p-3 text-[12px] text-[#475467]">
                  <div className="flex items-center gap-2 font-semibold text-[#101828]">
                    <UserPlus className="h-4 w-4 text-[#2684E8]" strokeWidth={1.75} />
                    <span>Quick Admission Checklist</span>
                  </div>
                  <p>• 18 desks vacant across Zones A–D</p>
                  <p>• Morning Shift (07:00 – 15:00) open for onboarding</p>
                </div>
              )}
              {activeSheet.action.id === 'collect-fee' && (
                <div className="space-y-2 rounded-[12px] bg-[#F7F8FA] p-3 text-[12px] text-[#475467]">
                  <div className="flex items-center gap-2 font-semibold text-[#101828]">
                    <Receipt className="h-4 w-4 text-[#12B76A]" strokeWidth={1.75} />
                    <span>Next Pending Collection</span>
                  </div>
                  <p>Kiran Patil (Desk C-19) — ₹2,200 overdue by 2 days</p>
                </div>
              )}
              {activeSheet.action.id === 'seat-layout' && (
                <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-semibold">
                  {['A-14 Occ', 'B-04 Free', 'C-03 Occ', 'D-11 Swap'].map((seat) => (
                    <div
                      key={seat}
                      className={`rounded-[8px] border p-2 ${
                        seat.includes('Free')
                          ? 'border-[#A6F4C5] bg-[#ECFDF3] text-[#027A48]'
                          : seat.includes('Swap')
                            ? 'border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]'
                            : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                      }`}
                    >
                      {seat}
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  const title = activeSheet.action.title;
                  setActiveSheet(null);
                  showToast(`${title} action triggered`);
                }}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Confirm {activeSheet.action.title}
              </button>
            </div>
          )}
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'task-review'}
          onClose={() => setActiveSheet(null)}
          title={activeSheet?.type === 'task-review' ? `Review ${activeSheet.task.codeOrDesk}` : ''}
          subtitle={activeSheet?.type === 'task-review' ? activeSheet.task.studentName : ''}
        >
          {activeSheet?.type === 'task-review' && (
            <div className="space-y-3">
              <div className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12px] text-[#344054]">
                <p className="font-semibold text-[#101828]">{activeSheet.task.description}</p>
                <p className="mt-1 text-[11px] text-[#667085]">
                  Target Desk B-04 is currently vacant and ready for Morning Shift reassignment.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleTaskAction(activeSheet.task, {
                    id: 'assign',
                    label: 'Assign',
                    style: 'primary',
                  })
                }
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Approve & Assign Desk B-04
              </button>
            </div>
          )}
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'notifications'}
          onClose={() => setActiveSheet(null)}
          title="Shift Notifications"
          subtitle={`${selectedBranch} • ${selectedShift}`}
        >
          <div className="space-y-2.5">
            {staffNotifs.length > 0 ? (
              staffNotifs.map((notif) => (
                <div
                  key={notif.id}
                  className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#101828]">{notif.title}</span>
                    <span className="shrink-0 text-[10.5px] text-[#667085]">{notif.time}</span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-[#667085]">{notif.detail}</p>
                </div>
              ))
            ) : (
              <div className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-center text-[12px] text-[#667085]">
                No pending shift notifications.
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setActiveSheet(null);
                setActiveNav('staff-notifications');
              }}
              className="mt-1 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
            >
              Open Full Alerts &amp; Reminders Center →
            </button>
          </div>
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'settings'}
          onClose={() => setActiveSheet(null)}
          title="Staff Profile & Desk Preferences"
          subtitle={`${staffProfile.name} • ${staffProfile.role}`}
        >
          <div className="space-y-2.5 text-[12px]">
            <div className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
              <span className="flex items-center gap-2 font-medium text-[#101828]">
                <ShieldCheck className="h-4 w-4 text-[#12B76A]" strokeWidth={1.75} />
                Desk Duty Mode
              </span>
              <StatusBadge label="Active" variant="success" dot />
            </div>
            <div className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
              <span className="flex items-center gap-2 font-medium text-[#101828]">
                <Clock className="h-4 w-4 text-[#2684E8]" strokeWidth={1.75} />
                Active Shift Window
              </span>
              <span className="font-semibold text-[#101828]">07:00 – 15:00</span>
            </div>
            <div className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
              <span className="flex items-center gap-2 font-medium text-[#101828]">
                <Sparkles className="h-4 w-4 text-[#F79009]" strokeWidth={1.75} />
                Auto-Receipt SMS
              </span>
              <span className="font-semibold text-[#12B76A]">Enabled</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveSheet(null);
                void logoutSession();
                setAuthUser(null);
                setActiveNav('auth');
                showToast('Signed out — switch Student, Staff, or Owner login');
              }}
              className="mt-1 w-full rounded-[10px] bg-[#FEE4E2] py-2.5 text-[12.5px] font-semibold text-[#B42318] transition-colors hover:bg-[#FECDCA]"
            >
              Switch Role / Log Out
            </button>
          </div>
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'all-tasks'}
          onClose={() => setActiveSheet(null)}
          title="All Pending Requests (5)"
          subtitle="3 Seat Swaps • 2 Locker Requests"
        >
          <div className="space-y-2 text-[12px]">
            {[
              'Aditi Rao (#SR-88) — Transfer D-11 → B-04',
              'Rohit Verma (#LR-12) — Locker L-08 (Upper Tier)',
              'Kiran Patil (Desk C-19) — ₹2,200 overdue',
              'Sneha Kulkarni (#SR-85) — Transfer A-02 → A-09',
              'Vikram Joshi (#LR-10) — Locker L-03 renewal',
            ].map((row) => (
              <div
                key={row}
                className="rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2.5 font-medium text-[#101828]"
              >
                {row}
              </div>
            ))}
          </div>
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'all-activity'}
          onClose={() => setActiveSheet(null)}
          title="Shift 1 Activity Log"
          subtitle="Main Branch • Thursday, 24 Oct 2026"
        >
          <div className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
            {activities.map((item) => (
              <div
                key={item.id}
                className="rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2.5"
              >
                <div className="flex justify-between text-[12px] font-semibold text-[#101828]">
                  <span>{item.actorName}</span>
                  <span className="text-[11px] font-medium text-[#667085]">{item.time}</span>
                </div>
                <p className="mt-0.5 text-[11.5px] text-[#344054]">{item.description}</p>
                <p className="mt-0.5 text-[10.5px] text-[#667085]">{item.meta}</p>
              </div>
            ))}
          </div>
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'student-detail'}
          onClose={() => setActiveSheet(null)}
          title={
            activeSheet?.type === 'student-detail'
              ? activeSheet.mode === 'edit'
                ? `Edit ${activeSheet.student.name}`
                : activeSheet.mode === 'pass'
                  ? `Desk Pass • ${activeSheet.student.studentId ?? 'Member'}`
                  : activeSheet.student.name
              : ''
          }
          subtitle={
            activeSheet?.type === 'student-detail'
              ? `${activeSheet.student.studentId ?? 'Enquiry'} • ${activeSheet.student.phone}`
              : ''
          }
        >
          {activeSheet?.type === 'student-detail' && (
            <div className="space-y-3 text-[12px]">
              <div className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#667085]">Status</span>
                  <span className="font-semibold text-[#101828]">{activeSheet.student.status}</span>
                </div>
                {activeSheet.student.seatAssignment && (
                  <div className="flex justify-between">
                    <span className="text-[#667085]">Seat</span>
                    <span className="font-semibold text-[#101828]">
                      {activeSheet.student.seatAssignment.seatValue}
                    </span>
                  </div>
                )}
                {activeSheet.student.membershipPlan && (
                  <div className="flex justify-between">
                    <span className="text-[#667085]">Plan</span>
                    <span className="font-semibold text-[#101828]">
                      {activeSheet.student.membershipPlan}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveSheet(null);
                  setActiveNav('student-profile');
                }}
                className="w-full rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
              >
                Open Full Student Profile →
              </button>

              <button
                type="button"
                onClick={() => {
                  const name = activeSheet.student.name;
                  setActiveSheet(null);
                  showToast(`Updated view for ${name}`);
                }}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Done
              </button>
            </div>
          )}
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'duplicate-profile'}
          onClose={() => setActiveSheet(null)}
          title="Existing Member Match"
          subtitle="Rahul Verma • Main Branch"
        >
          <div className="space-y-3 text-[12.5px]">
            <div className="space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
              <div className="flex justify-between">
                <span className="text-[#667085]">Mobile Number</span>
                <span className="font-semibold tabular-nums text-[#101828]">+91 9820412910</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Allocated Seat</span>
                <span className="font-semibold text-[#101828]">Seat B-04 (Main Branch)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Membership Status</span>
                <StatusBadge label="Active" variant="success" dot />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveSheet(null)}
              className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
            >
              Close Preview
            </button>
          </div>
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'attendance-detail'}
          onClose={() => setActiveSheet(null)}
          title={
            activeSheet?.type === 'attendance-detail'
              ? `${activeSheet.action.label} • ${activeSheet.record.name}`
              : ''
          }
          subtitle={
            activeSheet?.type === 'attendance-detail'
              ? `${activeSheet.record.studentId} • Seat ${activeSheet.record.seat}`
              : ''
          }
        >
          {activeSheet?.type === 'attendance-detail' && (
            <div className="space-y-3 text-[12.5px]">
              <div className="space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
                <div className="flex justify-between">
                  <span className="text-[#667085]">Zone</span>
                  <span className="font-semibold text-[#101828]">{activeSheet.record.zone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Timestamp</span>
                  <span className="font-semibold tabular-nums text-[#101828]">
                    {activeSheet.record.time}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Entry Method</span>
                  <span className="font-semibold text-[#101828]">
                    {activeSheet.record.entryMethod}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const label = `${activeSheet.action.label} confirmed for ${activeSheet.record.name}`;
                  setActiveSheet(null);
                  showToast(label);
                }}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Done
              </button>
            </div>
          )}
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'manual-punch'}
          onClose={() => setActiveSheet(null)}
          title="Manual Attendance Punch"
          subtitle={`Desk Override • Verified by ${staffProfile.name}`}
        >
          <div className="space-y-3 text-[12.5px]">
            <div className="rounded-[12px] border border-[#FEDF89] bg-[#FFFAEB] p-3 text-[#93370D]">
              Manual punches require Govt ID last-4 verification and are tagged for shift audit.
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-medium text-[#344054]">
                Student ID or Name (e.g. STU-1024)
              </label>
              <input
                type="text"
                value={manualStudentQuery}
                onChange={(e) => setManualStudentQuery(e.target.value)}
                placeholder="STU-1024 or Aarav Patel"
                className="h-[38px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[#344054]">
                  Govt ID Last 4
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={manualGovtId4}
                  onChange={(e) => setManualGovtId4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="8841"
                  className="h-[38px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[12.5px] tabular-nums text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-[#344054]">
                  Override Reason
                </label>
                <input
                  type="text"
                  value={manualOverrideNote}
                  onChange={(e) => setManualOverrideNote(e.target.value)}
                  placeholder="QR pass forgotten at home"
                  className="h-[38px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!manualStudentQuery.trim() || manualOverrideNote.trim().length < 5) {
                  showToast('Enter student ID/name and reason (min 5 chars)');
                  return;
                }
                try {
                  const res = await submitManualPunchApi({
                    studentQuery: manualStudentQuery.trim(),
                    eventType: 'CHECK_IN',
                    govtIdLast4: manualGovtId4.length === 4 ? manualGovtId4 : undefined,
                    overrideNote: manualOverrideNote.trim(),
                  });
                  setManualStudentQuery('');
                  setManualGovtId4('');
                  setManualOverrideNote('');
                  setActiveSheet(null);
                  setAttendanceRefreshKey((k) => k + 1);
                  void loadStaffDashboard();
                  showToast(`Manual check-in logged for ${res.studentName}`);
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Manual punch failed');
                }
              }}
              className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
            >
              Log Manual Check-in
            </button>
          </div>
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'gate-status'}
          onClose={() => setActiveSheet(null)}
          title="Gate Reader Hardware Status"
          subtitle="2 Gates Active • Live Sync"
        >
          <div className="space-y-2 text-[12.5px]">
            <div className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
              <span className="font-medium text-[#101828]">QR Scanner #01 (Front Gate)</span>
              <StatusBadge label="Active" variant="success" dot />
            </div>
            <div className="flex items-center justify-between rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
              <span className="font-medium text-[#101828]">Turnstile Gate #02</span>
              <StatusBadge label="Active" variant="success" dot />
            </div>
          </div>
        </ActionSheet>

        <ActionSheet
          isOpen={activeSheet?.type === 'seat-profile'}
          onClose={() => setActiveSheet(null)}
          title={
            activeSheet?.type === 'seat-profile'
              ? activeSheet.seat.assignedStudent?.name ?? activeSheet.seat.displayCode
              : ''
          }
          subtitle={
            activeSheet?.type === 'seat-profile'
              ? `${activeSheet.seat.assignedStudent?.studentId ?? ''} • ${activeSheet.seat.displayCode}`
              : ''
          }
        >
          {activeSheet?.type === 'seat-profile' && activeSheet.seat.assignedStudent && (
            <div className="space-y-3 text-[12.5px]">
              <div className="space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
                <div className="flex justify-between">
                  <span className="text-[#667085]">Zone</span>
                  <span className="font-semibold text-[#101828]">
                    {activeSheet.seat.zoneLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Membership</span>
                  <span className="font-semibold text-[#101828]">
                    {activeSheet.seat.assignedStudent.membership}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Contact</span>
                  <span className="font-semibold tabular-nums text-[#101828]">
                    {activeSheet.seat.assignedStudent.phone}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Close Profile
              </button>
            </div>
          )}
        </ActionSheet>
      </div>
    </div>
  );
}

export default App;
