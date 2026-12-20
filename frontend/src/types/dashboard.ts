export type NavTabId =
  | 'auth'
  | 'home'
  | 'owner-dashboard'
  | 'branches'
  | 'staff-management'
  | 'roles-permissions'
  | 'staff-notifications'
  | 'students'
  | 'student-home'
  | 'student-notifications'
  | 'student-attendance'
  | 'student-fees'
  | 'request-details'
  | 'create-request'
  | 'student-facilities'
  | 'create-facility-ticket'
  | 'ticket-details'
  | 'student-profile'
  | 'edit-student-profile'
  | 'my-membership'
  | 'seats'
  | 'lockers'
  | 'attendance'
  | 'owner-attendance'
  | 'qr-scanner'
  | 'more'
  | 'plans-config'
  | 'requests'
  | 'facilities'
  | 'fees'
  | 'owner-fees'
  | 'expenses'
  | 'reports'
  | 'reminders'
  | 'owner-profile';

export type BadgeVariant = 'live' | 'success' | 'warning' | 'danger' | 'neutral' | 'blue';

export interface StaffProfile {
  initials: string;
  name: string;
  role: string;
  date: string;
  duty: string;
  shiftTiming: string;
  isLiveShift: boolean;
}

export interface StatMetric {
  id: string;
  label: string;
  primaryValue: string;
  secondaryValue?: string;
  subtitle: string;
  indicatorText?: string;
  indicatorVariant?: BadgeVariant;
  icon: 'users' | 'seats' | 'tasks' | 'collections';
  progressPercent?: number;
}

export interface QuickActionItem {
  id: 'scan-qr' | 'add-student' | 'collect-fee' | 'seat-layout';
  title: string;
  subtitle: string;
  icon: 'qr' | 'user-plus' | 'receipt' | 'grid';
  variant: 'navy' | 'light';
}

export interface TaskActionButton {
  id: string;
  label: string;
  style: 'primary' | 'secondary' | 'success' | 'danger-outline';
}

export interface UrgentTaskItem {
  id: string;
  studentName: string;
  codeOrDesk: string;
  codeLabel?: string;
  description: string;
  metaText?: string;
  amountDue?: string;
  statusVariant: BadgeVariant;
  category: 'swap' | 'locker' | 'overdue';
  actions: TaskActionButton[];
}

export interface ConnectivityStatus {
  statusText: string;
  networkName: string;
  connectedDevices: number;
  internetSpeed: string;
  isActive: boolean;
}

export interface ActivityFeedItem {
  id: string;
  actorName: string;
  time: string;
  description: string;
  meta: string;
  type: 'checkin' | 'payment' | 'onboarding' | 'swap';
}

export type StudentStatus = 'Active' | 'Paused' | 'Enquiry' | 'Expired';

export type FeeBadgeTone = 'paid' | 'overdue' | 'clear' | 'pending';

export interface StudentRecord {
  id: string;
  name: string;
  initials: string;
  studentId?: string;
  phone: string;
  status: StudentStatus;
  branch: string;
  shiftTag: string;
  seatAssignment?: {
    label: string;
    seatValue: string;
    locationDetail: string;
  };
  shiftWindow?: {
    shiftName: string;
    hours: string;
  };
  membershipPlan?: string;
  validity?: {
    label: string;
    primary: string;
    secondary?: string;
    isWarning?: boolean;
  };
  fees?: {
    label: string;
    badgeText: string;
    tone: FeeBadgeTone;
  };
  interestedPlan?: string;
  enquiryNote?: string;
  primaryActionLabel: string;
  secondaryActionType: 'profile-with-icons' | 'profile-button' | 'call-icon';
}

export type StudentStatusTabId = 'all' | 'active' | 'enquiry' | 'paused';
export type StudentSecondaryStateId = 'all-records' | 'search-empty' | 'directory-empty';

export type AttendanceStatusType =
  | 'checkin'
  | 'override-checkin'
  | 'checkout'
  | 'auto-checkout';

export type AttendanceFilterTabId = 'all' | 'checkin' | 'checkout';

export interface AttendanceEventAction {
  id: 'view' | 'edit' | 'audit';
  label: string;
  locked?: boolean;
}

export interface AttendanceActivityRecord {
  id: string;
  name: string;
  initials: string;
  studentId: string;
  status: AttendanceStatusType;
  seat: string;
  zone: string;
  time: string;
  entryMethod: string;
  additionalInfo?: string;
  overrideWarning?: {
    title: string;
    detail: string;
  };
  actions: AttendanceEventAction[];
}

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected';

export type RequestCategory =
  | 'seat-change'
  | 'shift-change'
  | 'pause-request'
  | 'checkout';

export type RequestStatusTabId = 'all' | 'pending' | 'approved' | 'rejected';

export type RequestCategoryTabId =
  | 'all'
  | 'seat-change'
  | 'shift-change'
  | 'pause-request'
  | 'checkout';

export interface StudentRequestItem {
  id: string;
  studentName: string;
  initials: string;
  studentId: string;
  status: RequestStatus;
  category: RequestCategory;
  categoryLabel: string;
  shiftDetail: string;
  requestedAt: string;
  seatComparison?: {
    currentSeat: string;
    currentZone: string;
    targetSeat: string;
    targetZone: string;
  };
  currentAllocation?: string;
  requestedModification?: string;
  description?: string;
  availabilityMessage?: {
    headline: string;
    subline: string;
  };
  resolutionNote?: string;
  primaryApproveLabel?: string;
}

export type TicketPriority = 'High' | 'Medium' | 'Normal' | 'Low';
export type TicketStatus = 'Pending' | 'In Progress' | 'Resolved';
export type TicketFilterTabId = 'all' | 'open' | 'in-progress' | 'resolved';

export interface MaintenanceTicketItem {
  id: string;
  ticketId: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  issueTitle: string;
  location: string;
  studentReassignment?: string;
  technicianNote?: string;
  reportedAt: string;
  attachmentsCount?: number;
  resolutionConfirmation?: {
    summary: string;
    completedLine: string;
    auditLogged: boolean;
  };
}

export type StudyHallId = 'hall-a' | 'hall-b' | 'silent-cubicles';
export type SeatShiftId = 'morning' | 'evening' | 'night';
export type SeatStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';

export interface SeatSlotAllocation {
  assignee: string;
  subStatus: string;
  tone: 'active' | 'vacant' | 'reserved' | 'maintenance';
}

export interface SeatTileData {
  id: string;
  code: string;
  displayCode: string;
  shortLabel: string;
  status: SeatStatus;
  colSpan?: 1 | 2;
  zoneLabel: string;
  assignedStudent?: {
    initials: string;
    name: string;
    studentId: string;
    membership: string;
    phone: string;
  };
  maintenanceNote?: string;
  reservedNote?: string;
  shiftSlots: Record<SeatShiftId, SeatSlotAllocation>;
}

export type PaymentStatus = 'partial' | 'overdue' | 'pending' | 'paid';
export type PaymentFilterTabId = 'all' | 'pending' | 'partial' | 'overdue' | 'paid';

export interface StudentPaymentRecord {
  id: string;
  name: string;
  initials: string;
  studentId: string;
  status: PaymentStatus;
  statusLabel: string;
  seat: string;
  shift: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDateLabel: string;
  dueDateTitle: string;
  receiptNumber?: string;
  invoiceAmount: number;
  receivedAmount: number;
  balanceAmount: number;
  balanceLabel: string;
  secondaryAction: 'whatsapp' | 'urgent-ping' | 'share-link' | 'ledger';
  hasReceiptIcon?: boolean;
}

export type SettingsIconKey =
  | 'building'
  | 'phone'
  | 'clock'
  | 'seat'
  | 'calendar-clock'
  | 'card'
  | 'rupee'
  | 'user-check'
  | 'users'
  | 'shield'
  | 'bell'
  | 'sliders'
  | 'help'
  | 'download'
  | 'cloud';

export interface OwnerSettingsRowData {
  id: string;
  icon: SettingsIconKey;
  title: string;
  description: string;
  badgeText?: string;
  highImpact?: boolean;
  previewDetails: { label: string; value: string }[];
}

export type ReminderStatus =
  | 'due-soon'
  | 'overdue'
  | 'scheduled'
  | 'completed'
  | 'paused';

export type ReminderCategoryTabId = 'renewals' | 'fee-dues';
export type ReminderFilterTabId = 'all' | 'due-soon' | 'overdue' | 'scheduled';

export interface StudentReminderItem {
  id: string;
  name: string;
  initials: string;
  studentId: string;
  status: ReminderStatus;
  category: ReminderCategoryTabId;
  desk: string;
  location?: string;
  shift: string;
  dateInfoLabel: string;
  dateInfoText: string;
  planOrInvoiceLabel: string;
  planOrInvoiceValue: string;
  amountLabel: string;
  amountValue: string;
  primaryButtonLabel: 'View Student' | 'View Invoice';
  noticeButtonType: 'prepare' | 'manual' | 'edit-schedule';
  trailingIcon: 'check' | 'pause';
}

export type OwnerProfileIconKey =
  | 'user'
  | 'building'
  | 'shield'
  | 'privacy'
  | 'help'
  | 'file';

export interface OwnerProfileSettingRow {
  id: string;
  icon: OwnerProfileIconKey;
  title: string;
  description: string;
  badgeText?: string;
  details: { label: string; value: string }[];
}

export type CashflowPaymentStatus = 'pending' | 'overdue' | 'paid';

export type CashflowFilterTabId = 'all' | 'pending' | 'overdue' | 'paid';

export type ConsoleViewStateMode = 'active' | 'skeleton' | 'zero-dues';

export interface CashflowSummaryCardItem {
  id: string;
  label: string;
  amount: string;
  subtext: string;
  indicatorVariant?: 'green' | 'amber' | 'action-badge' | 'none';
  badgeText?: string;
}

export interface IntakeTrendBar {
  id: string;
  dayLabel: string;
  valueLabel: string;
  valueAmount: number;
  isToday?: boolean;
}

export interface CashflowLedgerRecord {
  id: string;
  studentName: string;
  desk: string;
  studentId: string;
  shift: string;
  invoiceAmount: number;
  status: CashflowPaymentStatus;
  statusText: string;
  invoiceRef: string;
  termOrDateLabel: string;
  termOrDateValue: string;
  secondaryDetailLabel?: string;
  secondaryDetailValue?: string;
  paymentMethod?: 'Cash' | 'UPI';
  paymentReference?: string;
  clearanceStatus?: string;
  signedBy?: string;
}

export type ReportPeriodId = 'today' | '7d' | 'month' | 'custom';

export type BatchExportFormatId = 'csv' | 'pdf';

export type OperationalReportIconKey =
  | 'students'
  | 'seats'
  | 'attendance'
  | 'fees'
  | 'renewals';

export interface DailyInflowPoint {
  id: string;
  label: string;
  amount: number;
  isLatest?: boolean;
}

export interface OperationalReportItem {
  id: string;
  icon: OperationalReportIconKey;
  title: string;
  description: string;
  metricBadge: string;
  exportLabel: 'CSV' | 'PDF' | 'Tax PDF';
  exportType: 'csv' | 'pdf';
  sampleColumns: string[];
  sampleRows: string[][];
}

export type OwnerAttendanceStatus =
  | 'present'
  | 'in-hall'
  | 'absent'
  | 'late'
  | 'manual';

export type OwnerAttendanceShiftFilter = 'all' | 'morning' | 'eve' | 'night';

export type OwnerAttendanceStatusFilter = 'all' | 'present' | 'absent';

export type OwnerAttendanceConsoleState =
  | 'active'
  | 'empty'
  | 'no-search'
  | 'sync-error';

export interface OwnerAttendanceRecord {
  id: string;
  initials: string;
  name: string;
  studentId: string;
  desk: string;
  status: OwnerAttendanceStatus;
  statusBadgeText: string;
  shiftCategory: Exclude<OwnerAttendanceShiftFilter, 'all'>;
  shiftName: string;
  shiftTiming: string;
  inLabel: string;
  inValue: string;
  outLabel: string;
  outValue: string;
  durationLabel: string;
  durationValue: string;
  remarkTitle?: string;
  remarkText?: string;
  remarkTone?: 'danger' | 'amber' | 'neutral';
  actionType: 'correct' | 'punch-out' | 'mark-present' | 'audit';
  actionButtonLabel: string;
}

export type ScanFeedbackStateId = 'success-checkin' | 'checkout' | 'duplicate';

export interface ScanFeedbackPreset {
  id: ScanFeedbackStateId;
  label: string;
  heading: string;
  description: string;
  seatBadge: string;
  tone: 'blue' | 'green' | 'amber';
}

export interface RecentQrVerification {
  id: string;
  timestamp: string;
  initials: string;
  name: string;
  statusLabel: string;
  studentId: string;
  seatInfo: string;
  membershipPlan: string;
  validUntil: string;
}

export interface OwnerKpiMetric {
  id: string;
  label: string;
  value: string;
  badgeText: string;
  badgeTone: 'green' | 'amber' | 'red' | 'blue';
  subtitle: string;
  targetNav?: NavTabId;
}

export interface BranchSummaryItem {
  id: string;
  name: string;
  code: string;
  revenue: string;
  occupancyText: string;
  occupancyPct: number;
  dutyLead: string;
  statusLabel: string;
  statusTone: 'green' | 'amber';
}

export interface OwnerApprovalItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  badgeText: string;
  tone: 'blue' | 'amber' | 'green';
  primaryActionLabel: string;
}

export interface StaffOnDutyItem {
  id: string;
  initials: string;
  name: string;
  roleTerminal: string;
  shiftWindow: string;
  status: 'Live' | 'Break';
}

export interface OwnerWeeklyIntakeItem {
  id: string;
  day: string;
  upiAmount: number;
  cashAmount: number;
}

export type StaffRoleCategory =
  | 'all'
  | 'front-desk'
  | 'cashier'
  | 'supervisor'
  | 'maintenance';

export type StaffDutyStatus = 'On Duty' | 'Scheduled' | 'Break' | 'Off Duty';

export interface StaffRosterMember {
  id: string;
  empCode: string;
  initials: string;
  name: string;
  phone: string;
  email?: string | null;
  loginActive?: boolean;
  roleTitle: string;
  roleCategory: Exclude<StaffRoleCategory, 'all'>;
  branch: string;
  terminal: string;
  shiftId: 'shift-1' | 'shift-2' | 'shift-3';
  shiftLabel: string;
  shiftTiming: string;
  status: StaffDutyStatus;
  monthlySalary: number;
  attendanceDays: string;
  permissions: {
    collectFees: boolean;
    seatAllocation: boolean;
    manualAttendance: boolean;
    exportReports: boolean;
  };
}

export type StaffNotificationCategory =
  | 'all'
  | 'unread'
  | 'fee-followup'
  | 'seat-locker'
  | 'system-shift';

export type StaffNotificationPriority = 'urgent' | 'reminder' | 'system';

export interface StaffNotificationItem {
  id: string;
  category: 'fee-followup' | 'seat-locker' | 'system-shift';
  priority: StaffNotificationPriority;
  title: string;
  contextChip: string;
  message: string;
  timeAgo: string;
  isUnread: boolean;
  isSnoozed?: boolean;
  isCompleted?: boolean;
  primaryActionLabel: string;
  targetNav?: NavTabId;
}

export type PermissionDomainId =
  | 'students'
  | 'seats'
  | 'finance'
  | 'audit';

export interface RolePermissionToggle {
  id: string;
  domain: PermissionDomainId;
  label: string;
  description: string;
  riskTag?: 'High Risk' | 'PIN Guarded' | 'Owner Only';
  requiresPin?: boolean;
}

export interface StaffRoleTemplate {
  id: string;
  name: string;
  description: string;
  badgeText: string;
  isSystemLocked?: boolean;
  assignedStaffCount: number;
  assignedStaffNames: string[];
  enabledPermissionIds: string[];
}

export interface StudentPortalProfileData {
  name: string;
  roleLabel: string;
  statusLabel: string;
  studentId: string;
  phone: string;
  phoneBadge: string;
  email: string;
  emailBadge: string;
  dob: string;
  gender: string;
  address: string;
  examPrep: string;
  branch: string;
  seatNumber: string;
  hallBadge: string;
  shiftName: string;
  shiftTiming: string;
  membershipBadge: string;
  membershipValidity: string;
}

export interface EditStudentProfileFormState {
  fullName: string;
  registeredPhone: string;
  email: string;
  guardianPhone: string;
  dob: string;
  gender: string;
  address: string;
  examFocus: string;
  photoVariant: number;
}

export type TimelineMilestoneState = 'completed' | 'current' | 'upcoming';

export interface MembershipTimelineMilestone {
  id: string;
  label: string;
  dateText: string;
  state: TimelineMilestoneState;
}

export interface MembershipHistoryEntry {
  id: string;
  planName: string;
  dateRange: string;
  statusLabel: 'Expired';
}

export interface StudentHomeRequestItem {
  id: string;
  title: string;
  statusLabel: string;
  description: string;
  submittedAt: string;
}

export type StudentPaymentMethodId =
  | 'UPI'
  | 'Debit / Credit Card'
  | 'Net Banking'
  | 'Desk Counter';

export interface StudentRecentPaymentItem {
  id: string;
  iconType: 'bank' | 'cash';
  title: string;
  date: string;
  methodLabel: string;
  amount: number;
  statusLabel: 'Paid';
  receiptRef: string;
}

export type StudentCalendarDayState =
  | 'present'
  | 'absent'
  | 'late'
  | 'upcoming';

export interface StudentAttendanceCalendarDay {
  day: number;
  label: string;
  state: StudentCalendarDayState;
  timing?: string;
  duration?: string;
}

export interface StudentAttendanceSession {
  id: string;
  dayNumber: string;
  monthShort: string;
  title: string;
  dayTag: string;
  isTodayBadge?: boolean;
  timingOrMessage: string;
  isAbsentMessage?: boolean;
  status: 'Present' | 'Absent' | 'Late';
  duration: string;
}

export type StudentRequestTrackingStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Cancelled';

export interface RequestAuditEntry {
  id: string;
  icon: 'file' | 'admin' | 'inspect';
  title: string;
  timestampOrStatus: string;
  isActiveBadge?: boolean;
  actorOrPhase: string;
  detail: string;
}

export type StudentRequestTypeId =
  | 'pause'
  | 'vacate'
  | 'seat-change'
  | 'shift-change';

export interface CreateRequestAttachmentItem {
  id: string;
  fileName: string;
  metaText: string;
}

export type StudentFacilityStatus = 'Pending' | 'In Progress' | 'Resolved' | 'Closed';

export type StudentFacilityFilterId = 'all' | 'pending' | 'in-progress' | 'resolved';

export type StudentFacilityIconKey = 'ac' | 'power' | 'wifi' | 'cleaning';

export interface StudentFacilityTicket {
  id: string;
  ticketCode: string;
  status: StudentFacilityStatus;
  title: string;
  location: string;
  reportedAt: string;
  icon: StudentFacilityIconKey;
  technicianNote: string;
}

export type FacilityTicketCategoryId =
  | 'ac'
  | 'electrical'
  | 'wifi'
  | 'cleaning'
  | 'furniture'
  | 'other';

export type FacilityUrgencyId = 'low' | 'medium' | 'high';

export interface FacilityPhotoAttachment {
  id: string;
  fileName: string;
  fileSize: string;
  statusText: string;
}

export interface TicketStaffMessage {
  id: string;
  initials: string;
  senderName: string;
  roleBadge?: string;
  officialBadge?: string;
  timeText: string;
  message: string;
  technicianFooter?: string;
  isStudentReply?: boolean;
}

export interface ShiftScheduleCardItem {
  id: 'shift-1' | 'shift-2' | 'shift-3';
  title: string;
  timing: string;
  assignedCount: number;
  leadName: string;
  statusLabel: 'Live' | 'Scheduled' | 'Standby';
}

export type StudentNotificationCategory =
  | 'fee'
  | 'seat'
  | 'facility'
  | 'announcement';

export interface StudentNotificationItem {
  id: string;
  category: StudentNotificationCategory;
  categoryLabel: string;
  title: string;
  message: string;
  timeText: string;
  unread: boolean;
  priority?: 'urgent' | 'normal';
  actionLabel?: string;
  targetNav?: NavTabId;
}

export interface LibraryAnnouncementItem {
  id: string;
  title: string;
  summary: string;
  effectiveWindow: string;
  branchTag: string;
  pinned?: boolean;
  tone: 'blue' | 'warning' | 'success';
}

export type LockerTierId = 'upper' | 'lower';

export type LockerStatus = 'available' | 'occupied' | 'pending' | 'maintenance';

export interface LockerUnit {
  id: string;
  code: string;
  tier: LockerTierId;
  tierLabel: string;
  status: LockerStatus;
  studentName?: string;
  studentId?: string;
  seatCode?: string;
  keyTag: string;
  depositAmount: number;
  monthlyRent: number;
  validUntil?: string;
  issueNote?: string;
}

export interface LockerRequestItem {
  id: string;
  requestCode: string;
  studentName: string;
  studentId: string;
  seatCode: string;
  shiftLabel: string;
  requestedLockerCode: string;
  tierLabel: string;
  requestedAt: string;
  depositStatus: string;
}

export type PlansConfigTabId = 'plans' | 'fees' | 'shifts';

export interface MembershipPlanConfigItem {
  id: string;
  name: string;
  categoryLabel: string;
  durationDays: number;
  priceInr: number;
  activeMembers: number;
  isActive: boolean;
  amenities: string[];
}

export interface FeePolicyConfig {
  securityDeposit: number;
  registrationFee: number;
  gracePeriodDays: number;
  latePenaltyPerDay: number;
  annualDiscountPercent: number;
  gstEnabled: boolean;
  gstPercent: number;
  autoSmsReminderHours: number;
}

export interface ShiftSlotConfigItem {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  maxCapacity: number;
  enrolledCount: number;
  leadStaff: string;
  isActive: boolean;
  isMaintenanceBreak?: boolean;
}

export type ExpenseCategoryId =
  | 'utilities'
  | 'rent'
  | 'payroll'
  | 'maintenance'
  | 'supplies';

export interface OwnerExpenseRecord {
  id: string;
  voucherCode: string;
  title: string;
  vendorName: string;
  category: ExpenseCategoryId;
  categoryLabel: string;
  branchName: string;
  amountInr: number;
  dateText: string;
  paymentMode: 'UPI' | 'NEFT' | 'Cash' | 'Auto-Debit';
  status: 'paid' | 'due';
}

export type BranchOperationalStatus = 'active' | 'maintenance' | 'expanding';

export interface BranchDirectoryRecord {
  id: string;
  code: string;
  name: string;
  address: string;
  phone: string;
  supportEmail: string;
  managerName: string;
  openingHours: string;
  totalSeats: number;
  occupiedSeats: number;
  lockerCount: number;
  monthlyCollectionInr: number;
  status: BranchOperationalStatus;
  isPrimaryHq?: boolean;
}

export type AuthModeId = 'login' | 'register';

export type AuthRoleId = 'student' | 'staff' | 'owner';








