import type {
  ActivityFeedItem,
  AttendanceActivityRecord,
  LockerRequestItem,
  LockerUnit,
  MaintenanceTicketItem,
  RecentQrVerification,
  SeatShiftId,
  SeatTileData,
  StaffNotificationCategory,
  StaffNotificationItem,
  StaffNotificationPriority,
  StaffProfile,
  StatMetric,
  StudentPaymentRecord,
  StudentRecord,
  StudentRequestItem,
  StudyHallId,
  UrgentTaskItem,
} from '../types/dashboard';
import { apiRequest } from './authApi';

function withBranchQuery(path: string, branch?: string): string {
  if (!branch) return path;
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}branch=${encodeURIComponent(branch)}`;
}

// ============================================================
// 1. STAFF DASHBOARD OVERVIEW
// ============================================================

export interface StaffDashboardResponse {
  branch: string;
  branchOptions: string[];
  shiftOptions: string[];
  staffProfile: StaffProfile;
  stats: StatMetric[];
  pendingTotalCount: number;
  urgentTasks: UrgentTaskItem[];
  activities: ActivityFeedItem[];
  unreadNotifications: number;
  notifications: { id: string; title: string; detail: string; time: string }[];
}

export async function fetchStaffDashboard(
  branch?: string,
): Promise<StaffDashboardResponse> {
  return apiRequest<StaffDashboardResponse>(
    withBranchQuery('/staff/dashboard', branch),
  );
}

// ============================================================
// 2. STUDENT DIRECTORY & ADD STUDENT ADMISSION
// ============================================================

export interface StaffStudentsResponse {
  branch: string;
  branchOptions?: string[];
  totalCount: number;
  seatedNow: number;
  counts: { all: number; active: number; enquiry: number; paused: number };
  records: StudentRecord[];
}

export interface AdmissionOptionsResponse {
  branch: string;
  registrationFee: number;
  annualDiscountPct: number;
  plans: {
    id: string;
    name: string;
    categoryLabel: string;
    monthlyRate: number;
    durationDays: number;
    amenities: string[];
  }[];
  shifts: {
    id: string;
    name: string;
    timing: string;
    maxCapacity: number;
  }[];
  seats: {
    id: string;
    code: string;
    hallName: string;
    status: string;
    isAcZone: boolean;
    hasPower: boolean;
  }[];
  lockers: {
    id: string;
    code: string;
    tier: 'UPPER' | 'LOWER';
    monthlyRent: number;
  }[];
}

export async function fetchStaffStudents(
  branch?: string,
): Promise<StaffStudentsResponse> {
  return apiRequest<StaffStudentsResponse>(
    withBranchQuery('/staff/students', branch),
  );
}

export async function fetchAdmissionOptions(
  branch?: string,
): Promise<AdmissionOptionsResponse> {
  return apiRequest<AdmissionOptionsResponse>(
    withBranchQuery('/staff/students/admission-options', branch),
  );
}

export async function checkDuplicateStudentPhone(phone: string): Promise<{
  found: boolean;
  match?: {
    id: string;
    name: string;
    studentCode: string;
    phone: string;
    seatCode: string;
    branchName: string;
    status: string;
  };
}> {
  return apiRequest(
    `/staff/students/check-duplicate?phone=${encodeURIComponent(phone)}`,
  );
}

export async function submitStudentAdmission(payload: {
  fullName: string;
  phone: string;
  guardianPhone?: string;
  email?: string;
  dateOfBirth?: string;
  gender?: string;
  examGoal?: string;
  planId: string;
  shiftId: string;
  seatCode: string;
  lockerCode?: string;
  billingCycleMonths: number;
  netAmount: number;
  paymentMode: 'UPI' | 'Cash' | 'Pending';
  paymentRef?: string;
}): Promise<{
  id: string;
  studentCode: string;
  receiptId: string;
  invoiceNumber: string;
  amount: number;
  seat: string;
  shift: string;
  plan: string;
  loginEmail?: string | null;
  tempPassword?: string | null;
  supabaseProvisioned?: boolean;
  supabaseMode?: 'admin' | 'signup_email' | 'none';
  supabaseError?: string | null;
}> {
  return apiRequest('/staff/students/admission', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateStaffStudent(
  id: string,
  payload: {
    status?: 'Active' | 'Paused' | 'Enquiry' | 'Vacated';
    examGoal?: string;
    fullName?: string;
    guardianPhone?: string;
  },
): Promise<{ updated: boolean }> {
  return apiRequest(`/staff/students/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

// ============================================================
// 3. SEAT MANAGEMENT & LOCKERS
// ============================================================

export interface StaffSeatsResponse {
  branch: string;
  branchOptions: string[];
  summary: {
    total: number;
    available: number;
    occupied: number;
    maintenance: number;
  };
  matrices: Record<StudyHallId, SeatTileData[]>;
}

export async function fetchStaffSeats(
  branch?: string,
): Promise<StaffSeatsResponse> {
  return apiRequest<StaffSeatsResponse>(withBranchQuery('/staff/seats', branch));
}

export async function toggleSeatMaintenanceApi(
  seatId: string,
  maintenance: boolean,
): Promise<{ id: string; code: string; status: string }> {
  return apiRequest(`/staff/seats/${encodeURIComponent(seatId)}/maintenance`, {
    method: 'PATCH',
    body: JSON.stringify({ maintenance }),
  });
}

export async function allocateSeatApi(
  seatId: string,
  studentCodeOrName: string,
  shift: SeatShiftId,
): Promise<{ assignedTo: string; studentCode: string; seatCode: string }> {
  return apiRequest(`/staff/seats/${encodeURIComponent(seatId)}/allocate`, {
    method: 'POST',
    body: JSON.stringify({ studentCodeOrName, shift }),
  });
}

export interface StaffLockersResponse {
  branch: string;
  lockers: LockerUnit[];
  requests: LockerRequestItem[];
}

export async function fetchStaffLockers(
  branch?: string,
): Promise<StaffLockersResponse> {
  return apiRequest<StaffLockersResponse>(
    withBranchQuery('/staff/lockers', branch),
  );
}

export async function approveLockerRequestApi(
  requestId: string,
): Promise<{ approved: boolean; lockerCode: string; amountCollected: number }> {
  return apiRequest(
    `/staff/lockers/requests/${encodeURIComponent(requestId)}/approve`,
    { method: 'POST' },
  );
}

export async function declineLockerRequestApi(
  requestId: string,
): Promise<{ declined: boolean }> {
  return apiRequest(
    `/staff/lockers/requests/${encodeURIComponent(requestId)}/decline`,
    { method: 'POST' },
  );
}

export async function assignLockerApi(
  lockerId: string,
  studentName: string,
  seatCode?: string,
): Promise<{
  assignedTo: string;
  lockerCode: string;
  validUntil: string;
  total: number;
}> {
  return apiRequest(`/staff/lockers/${encodeURIComponent(lockerId)}/assign`, {
    method: 'POST',
    body: JSON.stringify({ studentName, seatCode }),
  });
}

export async function releaseLockerApi(
  lockerId: string,
): Promise<{ released: boolean; code: string; refundInr: number }> {
  return apiRequest(`/staff/lockers/${encodeURIComponent(lockerId)}/release`, {
    method: 'POST',
  });
}

export async function toggleLockerMaintenanceApi(
  lockerId: string,
  maintenance: boolean,
): Promise<{ id: string; status: string }> {
  return apiRequest(
    `/staff/lockers/${encodeURIComponent(lockerId)}/maintenance`,
    {
      method: 'PATCH',
      body: JSON.stringify({ maintenance }),
    },
  );
}

// ============================================================
// 4. ATTENDANCE & QR SCANNER
// ============================================================

export interface StaffAttendanceResponse {
  branch: string;
  branchOptions: string[];
  stats: {
    present: number;
    inCount: number;
    outCount: number;
    totalStudents: number;
  };
  events: AttendanceActivityRecord[];
  recentVerification: (RecentQrVerification & { logId: string }) | null;
  studentDirectoryQuickList: {
    studentCode: string;
    name: string;
    seatInfo: string;
  }[];
}

export async function fetchStaffAttendance(
  branch?: string,
): Promise<StaffAttendanceResponse> {
  return apiRequest<StaffAttendanceResponse>(
    withBranchQuery('/staff/attendance', branch),
  );
}

export async function submitQrScanApi(payload: {
  studentQuery: string;
  eventType?: 'CHECK_IN' | 'CHECK_OUT';
  shiftLabel?: string;
  gateLabel?: string;
}): Promise<{
  logId: string;
  eventType: 'CHECK_IN' | 'CHECK_OUT';
  verification: RecentQrVerification & { logId: string };
}> {
  return apiRequest('/staff/attendance/scan', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitManualPunchApi(payload: {
  studentQuery: string;
  eventType?: 'CHECK_IN' | 'CHECK_OUT';
  govtIdLast4?: string;
  overrideNote: string;
}): Promise<{ id: string; studentName: string; eventType: string }> {
  return apiRequest('/staff/attendance/manual', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function revertAttendanceScanApi(
  logId: string,
): Promise<{ reverted: boolean }> {
  return apiRequest(`/staff/attendance/${encodeURIComponent(logId)}`, {
    method: 'DELETE',
  });
}

// ============================================================
// 5. STUDENT REQUESTS & FACILITY TICKETS
// ============================================================

export interface StaffRequestsResponse {
  branch: string;
  counts: { pending: number; approved: number; rejected: number; total: number };
  items: StudentRequestItem[];
}

export async function fetchStaffRequests(
  branch?: string,
): Promise<StaffRequestsResponse> {
  return apiRequest<StaffRequestsResponse>(
    withBranchQuery('/staff/requests', branch),
  );
}

export async function decideStudentRequestApi(
  requestId: string,
  decision: 'Approved' | 'Rejected',
  comment?: string,
): Promise<{ updated: boolean; status: string; resolutionNote: string }> {
  return apiRequest(
    `/staff/requests/${encodeURIComponent(requestId)}/decision`,
    {
      method: 'POST',
      body: JSON.stringify({ decision, comment }),
    },
  );
}

export async function fetchStaffFacilities(
  branch?: string,
): Promise<{ branch: string; tickets: MaintenanceTicketItem[] }> {
  return apiRequest(withBranchQuery('/staff/facilities', branch));
}

export async function createFacilityTicketApi(payload: {
  issueTitle: string;
  location: string;
  category?: 'AC' | 'ELECTRICAL' | 'WIFI' | 'CLEANING' | 'FURNITURE' | 'OTHER';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  description?: string;
}): Promise<MaintenanceTicketItem> {
  return apiRequest('/staff/facilities', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateFacilityTicketApi(
  ticketId: string,
  payload: {
    status?: 'Pending' | 'In Progress' | 'Resolved';
    technicianNote?: string;
  },
): Promise<{ updated: boolean; status: string }> {
  return apiRequest(`/staff/facilities/${encodeURIComponent(ticketId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

// ============================================================
// 6. FEES & DUES + STAFF ALERTS
// ============================================================

export interface StaffFeesResponse {
  branch: string;
  summary: {
    outstandingInr: number;
    pendingStudents: number;
    overdueInr: number;
    overdueCount: number;
    partialInr: number;
    partialCount: number;
    todayInr: number;
    todayReceiptsCount: number;
  };
  records: StudentPaymentRecord[];
}

export async function fetchStaffFees(
  branch?: string,
): Promise<StaffFeesResponse> {
  return apiRequest<StaffFeesResponse>(withBranchQuery('/staff/fees', branch));
}

export async function collectStaffFeeApi(payload: {
  invoiceId: string;
  amount: number;
  method: 'UPI' | 'Cash' | 'Card';
  idempotencyKey?: string;
}): Promise<{
  receiptNumber: string;
  amount: number;
  invoiceStatus: string;
  studentName: string;
}> {
  return apiRequest('/staff/fees/collect', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export interface StaffAlertsResponse {
  branch: string;
  completedCount: number;
  items: StaffNotificationItem[];
}

export async function fetchStaffAlerts(
  branch?: string,
): Promise<StaffAlertsResponse> {
  return apiRequest<StaffAlertsResponse>(
    withBranchQuery('/staff/alerts', branch),
  );
}

export async function createStaffAlertApi(payload: {
  title: string;
  contextChip: string;
  message?: string;
  priority?: StaffNotificationPriority;
  category?: StaffNotificationCategory;
}): Promise<StaffNotificationItem> {
  return apiRequest('/staff/alerts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function markAllStaffAlertsReadApi(): Promise<{ updated: boolean }> {
  return apiRequest('/staff/alerts/read-all', { method: 'POST' });
}

export async function updateStaffAlertApi(
  alertId: string,
  action: 'read' | 'snooze' | 'complete',
): Promise<{ updated: boolean }> {
  return apiRequest(`/staff/alerts/${encodeURIComponent(alertId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ action }),
  });
}
