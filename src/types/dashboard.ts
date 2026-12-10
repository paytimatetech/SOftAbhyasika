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
