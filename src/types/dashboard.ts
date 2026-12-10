export type NavTabId = 'home' | 'students' | 'seats' | 'attendance' | 'more';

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

