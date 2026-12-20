import type {
  BranchDirectoryRecord,
  BranchOperationalStatus,
  BranchSummaryItem,
  CashflowLedgerRecord,
  ExpenseCategoryId,
  FeePolicyConfig,
  IntakeTrendBar,
  MembershipPlanConfigItem,
  OwnerApprovalItem,
  OwnerAttendanceRecord,
  OwnerExpenseRecord,
  OwnerKpiMetric,
  OwnerWeeklyIntakeItem,
  ShiftScheduleCardItem,
  ShiftSlotConfigItem,
  StaffDutyStatus,
  StaffOnDutyItem,
  StaffRoleCategory,
  StaffRoleTemplate,
  StaffRosterMember,
  StudentReminderItem,
} from '../types/dashboard';
import { apiRequest, getAccessToken } from './authApi';

// ============================================================
// 1. MULTI-BRANCH MANAGEMENT
// ============================================================

export async function fetchOwnerBranches(): Promise<BranchDirectoryRecord[]> {
  const data = await apiRequest<{
    success: true;
    branches: BranchDirectoryRecord[];
  }>('/owner/branches');
  return data.branches;
}

export async function createOwnerBranch(payload: {
  name: string;
  address: string;
  phone: string;
  managerName: string;
  openingHours: string;
  seatCapacity: number;
  lockerCapacity: number;
  status: BranchOperationalStatus;
}): Promise<BranchDirectoryRecord> {
  const data = await apiRequest<{
    success: true;
    branch: BranchDirectoryRecord;
  }>('/owner/branches', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.branch;
}

export async function updateOwnerBranch(
  id: string,
  payload: Partial<{
    name: string;
    address: string;
    phone: string;
    managerName: string;
    openingHours: string;
    seatCapacity: number;
    lockerCapacity: number;
    status: BranchOperationalStatus;
  }>,
): Promise<BranchDirectoryRecord> {
  const data = await apiRequest<{
    success: true;
    branch: BranchDirectoryRecord;
  }>(`/owner/branches/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.branch;
}

// ============================================================
// 2. PLANS, FEE POLICY & SHIFTS CONFIGURATION
// ============================================================

export async function fetchOwnerOperationsConfig(): Promise<{
  branch: { id: string; code: string; name: string };
  plans: MembershipPlanConfigItem[];
  feePolicy: FeePolicyConfig;
  shifts: ShiftSlotConfigItem[];
}> {
  return apiRequest('/owner/config');
}

export async function createMembershipPlan(payload: {
  branchId?: string;
  name: string;
  categoryLabel: string;
  durationDays: number;
  priceInr: number;
}): Promise<MembershipPlanConfigItem> {
  const data = await apiRequest<{
    success: true;
    plan: MembershipPlanConfigItem;
  }>('/owner/config/plans', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.plan;
}

export async function updateMembershipPlan(
  id: string,
  payload: Partial<{
    name: string;
    categoryLabel: string;
    durationDays: number;
    priceInr: number;
    isActive: boolean;
  }>,
): Promise<MembershipPlanConfigItem> {
  const data = await apiRequest<{
    success: true;
    plan: MembershipPlanConfigItem;
  }>(`/owner/config/plans/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.plan;
}

export async function saveFeePolicyConfig(
  payload: FeePolicyConfig & { branchId?: string },
  ownerPin: string,
): Promise<FeePolicyConfig> {
  const data = await apiRequest<{
    success: true;
    feePolicy: FeePolicyConfig;
  }>('/owner/config/fee-policy', {
    method: 'PUT',
    headers: { 'X-Owner-Pin': ownerPin },
    body: JSON.stringify(payload),
  });
  return data.feePolicy;
}

export async function createShiftSlot(payload: {
  branchId?: string;
  name: string;
  startTime: string;
  endTime: string;
  maxCapacity: number;
}): Promise<ShiftSlotConfigItem> {
  const data = await apiRequest<{
    success: true;
    shift: ShiftSlotConfigItem;
  }>('/owner/config/shifts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.shift;
}

export async function updateShiftSlot(
  id: string,
  payload: Partial<{
    name: string;
    startTime: string;
    endTime: string;
    maxCapacity: number;
    isActive: boolean;
  }>,
): Promise<ShiftSlotConfigItem> {
  const data = await apiRequest<{
    success: true;
    shift: ShiftSlotConfigItem;
  }>(`/owner/config/shifts/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.shift;
}

// ============================================================
// 3. STAFF & ROLES GOVERNANCE
// ============================================================

export async function fetchOwnerStaffRoster(): Promise<{
  roster: StaffRosterMember[];
  shifts: ShiftScheduleCardItem[];
  branches: { id: string; name: string; code: string }[];
}> {
  return apiRequest('/owner/staff');
}

export async function createOwnerStaffMember(payload: {
  fullName: string;
  phone: string;
  email: string;
  tempPassword?: string;
  roleTitle: string;
  roleCategory: Exclude<StaffRoleCategory, 'all'>;
  branchName: string;
  shiftId: 'shift-1' | 'shift-2' | 'shift-3';
  monthlySalary: number;
}): Promise<{
  staff: StaffRosterMember;
  supabaseProvisioned: boolean;
  provisionMode: 'admin' | 'signup_email' | 'none';
  provisionError: string | null;
}> {
  const data = await apiRequest<{
    success: true;
    supabaseProvisioned?: boolean;
    provisionMode?: 'admin' | 'signup_email' | 'none';
    provisionError?: string | null;
    staff: StaffRosterMember;
  }>('/owner/staff', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    staff: data.staff,
    supabaseProvisioned: Boolean(data.supabaseProvisioned),
    provisionMode: data.provisionMode ?? 'none',
    provisionError: data.provisionError ?? null,
  };
}

export async function updateOwnerStaffMember(
  id: string,
  payload: Partial<{
    fullName: string;
    phone: string;
    email: string;
    roleTitle: string;
    roleCategory: Exclude<StaffRoleCategory, 'all'>;
    monthlySalary: number;
    branchName: string;
    shiftId: 'shift-1' | 'shift-2' | 'shift-3';
    status: StaffDutyStatus;
    terminal: string;
    permissions: StaffRosterMember['permissions'];
  }>,
): Promise<StaffRosterMember> {
  const data = await apiRequest<{ success: true; staff: StaffRosterMember }>(
    `/owner/staff/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
  return data.staff;
}

export async function deleteOwnerStaffMember(
  id: string,
): Promise<{ success: true; deletedId: string; empCode: string; name: string }> {
  return apiRequest(`/owner/staff/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchOwnerRoles(): Promise<StaffRoleTemplate[]> {
  const data = await apiRequest<{ success: true; roles: StaffRoleTemplate[] }>(
    '/owner/roles',
  );
  return data.roles;
}

export async function createOwnerRole(
  payload: {
    name: string;
    description: string;
    enabledPermissionIds: string[];
  },
  ownerPin: string,
): Promise<StaffRoleTemplate> {
  const data = await apiRequest<{ success: true; role: StaffRoleTemplate }>(
    '/owner/roles',
    {
      method: 'POST',
      headers: { 'X-Owner-Pin': ownerPin },
      body: JSON.stringify(payload),
    },
  );
  return data.role;
}

export async function updateOwnerRolePermissions(
  roleId: string,
  enabledPermissionIds: string[],
  ownerPin: string,
): Promise<StaffRoleTemplate> {
  const data = await apiRequest<{ success: true; role: StaffRoleTemplate }>(
    `/owner/roles/${roleId}`,
    {
      method: 'PATCH',
      headers: { 'X-Owner-Pin': ownerPin },
      body: JSON.stringify({ enabledPermissionIds }),
    },
  );
  return data.role;
}

// ============================================================
// 4. EXPENSES & CASHFLOW LEDGER
// ============================================================

export async function fetchOwnerExpenses(): Promise<{
  expenses: OwnerExpenseRecord[];
  branches: string[];
}> {
  return apiRequest('/owner/expenses');
}

export async function createOwnerExpense(payload: {
  title: string;
  vendorName: string;
  category: ExpenseCategoryId;
  branchName: string;
  amountInr: number;
  paymentMode: OwnerExpenseRecord['paymentMode'];
  status: 'paid' | 'due';
}): Promise<OwnerExpenseRecord> {
  const data = await apiRequest<{
    success: true;
    expense: OwnerExpenseRecord;
  }>('/owner/expenses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.expense;
}

export async function markOwnerExpensePaid(
  id: string,
): Promise<OwnerExpenseRecord> {
  const data = await apiRequest<{
    success: true;
    expense: OwnerExpenseRecord;
  }>(`/owner/expenses/${id}/pay`, { method: 'PATCH' });
  return data.expense;
}

export async function fetchOwnerCashflowLedger(): Promise<{
  summary: {
    collectedTotal: number;
    outstandingTotal: number;
    overdueCount: number;
    pendingCount: number;
    paidCount: number;
    receiptsCount: number;
    avgTicket: number;
  };
  records: CashflowLedgerRecord[];
  sevenDayTrend: IntakeTrendBar[];
}> {
  return apiRequest('/owner/ledger');
}

export async function collectLedgerInvoice(payload: {
  invoiceId: string;
  amount: number;
  method: 'UPI' | 'Cash';
}): Promise<{ receiptNumber: string }> {
  return apiRequest('/owner/ledger/collect', {
    method: 'POST',
    body: JSON.stringify({
      ...payload,
      idempotencyKey: `idem-${payload.invoiceId}-${Date.now()}`,
    }),
  });
}

export async function recordDirectLedgerPayment(payload: {
  studentName: string;
  deskCode: string;
  amount: number;
  method: 'UPI' | 'Cash';
}): Promise<{ receiptNumber: string; invoiceNumber: string }> {
  return apiRequest('/owner/ledger/record-direct', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ============================================================
// 5. ATTENDANCE, REMINDERS, REPORTS, PROFILE & HQ DASHBOARD
// ============================================================

export async function fetchOwnerAttendanceLogs(): Promise<{
  summary: {
    presentCount: number;
    absentCount: number;
    insideCount: number;
    totalCount: number;
  };
  records: OwnerAttendanceRecord[];
}> {
  return apiRequest('/owner/attendance');
}

export async function simulateOwnerAttendanceScan(): Promise<{
  id: string;
  studentName: string;
}> {
  return apiRequest('/owner/attendance/simulate-scan', { method: 'POST' });
}

export async function correctOwnerAttendanceRecord(
  id: string,
  payload: { status: 'Present' | 'In Hall' | 'Absent'; overrideNote?: string },
): Promise<void> {
  await apiRequest(`/owner/attendance/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchOwnerReminders(): Promise<{
  summary: {
    dueSoon: number;
    overdue: number;
    scheduled: number;
    sent: number;
  };
  reminders: StudentReminderItem[];
}> {
  return apiRequest('/owner/reminders');
}

export async function sendOwnerReminderNotice(id: string): Promise<void> {
  await apiRequest(`/owner/reminders/${id}/send`, { method: 'POST' });
}

export async function fetchOwnerReportsSummary(): Promise<{
  overview: {
    activeStudents: number;
    totalCapacity: number;
    totalOccupied: number;
    occupancyRate: number;
    monthlyCollections: number;
    monthlyOpex: number;
    attendanceLogs: number;
    invoicesTotal: number;
    remindersTotal: number;
  };
}> {
  return apiRequest('/owner/reports/summary');
}

export async function downloadOwnerCsvReport(
  type: 'students' | 'seats' | 'attendance' | 'collections' | 'dues',
): Promise<string> {
  const token = await getAccessToken();
  const res = await fetch(`/api/owner/reports/export?type=${type}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Failed to export sanitized CSV report');
  }
  return res.text();
}

export async function fetchOwnerDashboardOverview(): Promise<{
  kpis: OwnerKpiMetric[];
  branchSummaries: BranchSummaryItem[];
  approvals: OwnerApprovalItem[];
  activeStaff: StaffOnDutyItem[];
  weeklyData: OwnerWeeklyIntakeItem[];
}> {
  return apiRequest('/owner/dashboard');
}

export async function decideOwnerApprovalRequest(
  id: string,
  decision: 'APPROVED' | 'REJECTED',
): Promise<void> {
  await apiRequest(`/owner/dashboard/requests/${id}/decision`, {
    method: 'POST',
    body: JSON.stringify({ decision }),
  });
}

export async function fetchOwnerProfileData(): Promise<{
  profile: {
    initials: string;
    name: string;
    roleLabel: string;
    location: string;
    branchContext: string;
    phone: string;
    email: string;
    tenure: string;
    twoFactorEnabled: boolean;
  };
}> {
  return apiRequest('/owner/profile');
}

export async function updateOwnerProfileData(payload: {
  fullName?: string;
  email?: string;
  twoFactorEnabled?: boolean;
}): Promise<void> {
  await apiRequest('/owner/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}
