import { apiRequest } from './authApi';

export interface LiveStudentSnapshot {
  success: true;
  user: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string;
    role: 'OWNER' | 'STAFF' | 'STUDENT';
    branch: {
      id: string;
      code: string;
      name: string;
      address: string;
    };
  };
  student: {
    id: string;
    studentCode: string;
    status: 'ACTIVE' | 'ENQUIRY' | 'PAUSED' | 'VACATED';
    guardianPhone: string;
    dateOfBirth: string;
    gender: string;
    examGoal: string;
    seat: {
      code: string;
      hallName: string;
      zoneTag: string;
    } | null;
    membership: {
      planName: string;
      shiftName: string;
      shiftTiming: string;
      validUntil: string;
      daysRemaining: number;
      validityPct: number;
    } | null;
    fees: {
      pendingInr: number;
      dueLabel: string;
      statusLabel: string;
    };
    attendance: {
      ratePct: number;
      presentDays: number;
      absentDays: number;
      lateDays: number;
    };
    recentRequest: {
      id: string;
      title: string;
      statusLabel: string;
      description: string;
      submittedAt: string;
    } | null;
    unreadNotifications: number;
  } | null;
}

export async function fetchMyStudentSnapshot(): Promise<LiveStudentSnapshot> {
  return apiRequest<LiveStudentSnapshot>('/student/me');
}

export async function updateMyStudentProfile(payload: {
  fullName?: string;
  guardianPhone?: string;
  dateOfBirth?: string;
  gender?: string;
  examGoal?: string;
}): Promise<{ success: true; message: string }> {
  return apiRequest('/student/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

// ============================================================
// 1. Notifications & Announcements
// ============================================================

export interface LiveStudentNotificationsResponse {
  success: true;
  notifications: Array<{
    id: string;
    category: 'fee' | 'seat' | 'facility' | 'announcement';
    title: string;
    description: string;
    timestamp: string;
    unread: boolean;
    badgeLabel: string;
    actionLabel?: string;
    targetNav?: string;
  }>;
  announcements: Array<{
    id: string;
    title: string;
    scheduleTag: string;
    description: string;
    pinned: boolean;
  }>;
}

export async function fetchMyNotifications(): Promise<LiveStudentNotificationsResponse> {
  return apiRequest('/student/notifications');
}

export async function markAllMyNotificationsRead(): Promise<{
  success: true;
  updatedCount: number;
}> {
  return apiRequest('/student/notifications/read-all', { method: 'POST' });
}

export async function markMyNotificationRead(id: string): Promise<{ success: true }> {
  return apiRequest(`/student/notifications/${id}/read`, { method: 'PATCH' });
}

// ============================================================
// 2. Attendance
// ============================================================

export interface LiveStudentAttendanceResponse {
  success: true;
  month: string;
  monthLabel: string;
  monthLongUpper: string;
  leadingBlanks: number;
  monthOptions: Array<{ value: string; label: string }>;
  summary: {
    ratePct: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
  };
  calendarDays: Array<{
    day: number;
    label: string;
    state: 'present' | 'absent' | 'late' | 'upcoming';
    timing: string;
    duration: string;
  }>;
  sessions: Array<{
    id: string;
    dayNumber: string;
    monthShort: string;
    title: string;
    status: 'Present' | 'Absent' | 'Late';
    timingOrMessage: string;
    duration: string;
    isAbsentMessage: boolean;
  }>;
}

export async function fetchMyAttendance(month?: string): Promise<LiveStudentAttendanceResponse> {
  const qs = month ? `?month=${encodeURIComponent(month)}` : '';
  return apiRequest(`/student/attendance${qs}`);
}

// ============================================================
// 3. Fees & Payments
// ============================================================

export interface LiveStudentFeesResponse {
  success: true;
  summary: {
    outstandingAmount: number;
    paidThisMonth: number;
    nextInvoiceId: string | null;
    nextInvoiceNumber: string | null;
    nextDueDate: string | null;
    seatLabel: string;
    branchName: string;
  };
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    totalAmount: number;
    paidAmount: number;
    balanceAmount: number;
    status: string;
    dueDate: string;
  }>;
  payments: Array<{
    id: string;
    invoiceId: string;
    invoiceNumber: string;
    iconType: 'cash' | 'bank';
    title: string;
    date: string;
    paidAtIso: string;
    methodLabel: string;
    amount: number;
    statusLabel: 'Paid';
    receiptRef: string;
  }>;
}

export async function fetchMyFees(): Promise<LiveStudentFeesResponse> {
  return apiRequest('/student/fees');
}

export async function payMyFees(payload: {
  invoiceId?: string;
  amount?: number;
  method: 'UPI' | 'CASH' | 'CARD' | 'NEFT' | 'AUTO_DEBIT';
  paymentRef?: string;
  idempotencyKey?: string;
}): Promise<{
  success: true;
  status?: 'PENDING_VERIFICATION' | 'PAID';
  message?: string;
  payment: {
    id: string;
    receiptRef: string;
    amount: number;
    methodLabel: string;
    date: string;
    invoiceNumber: string;
  };
}> {
  return apiRequest('/student/fees/pay', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ============================================================
// 4. Membership & Allocation
// ============================================================

export interface LiveStudentMembershipResponse {
  success: true;
  branch: { name: string; code: string; openingHours: string };
  current: {
    id: string;
    planName: string;
    categoryLabel: string;
    priceInr: number;
    amenities: string[];
    startDate: string;
    endDate: string;
    autoRenew: boolean;
    statusLabel: 'ACTIVE' | 'EXPIRED';
    daysLeft: number;
    elapsedDays: number;
    totalDays: number;
    progressPct: number;
    shiftName: string;
    shiftTiming: string;
  } | null;
  allocation: {
    seatCode: string;
    hallName: string;
    seatType: string;
    powerAvailable: boolean;
    lockerCode: string;
    lockerTier: string | null;
    studentCode: string;
    studentStatus: string;
  };
  history: Array<{
    id: string;
    planName: string;
    periodLabel: string;
    shiftLabel: string;
    amountInr: number;
    statusLabel: 'Active' | 'Completed';
  }>;
  vacantSeats: Array<{
    id: string;
    code: string;
    hallName: string;
    label: string;
    isAcZone: boolean;
    hasPower: boolean;
  }>;
}

export async function fetchMyMembership(): Promise<LiveStudentMembershipResponse> {
  return apiRequest('/student/membership');
}

// ============================================================
// 5. Requests
// ============================================================

export interface LiveStudentRequestItem {
  id: string;
  requestCode: string;
  type:
    | 'SEAT_CHANGE'
    | 'SHIFT_CHANGE'
    | 'MEMBERSHIP_PAUSE'
    | 'DESK_VACATION'
    | 'LOCKER_REQUEST';
  typeLabel: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  currentSeat: string;
  targetSeat: string;
  reason: string;
  reviewComment: string | null;
  submittedAt: string;
  updatedAt: string;
}

export async function fetchMyRequests(): Promise<{
  success: true;
  currentSeat: string;
  requests: LiveStudentRequestItem[];
}> {
  return apiRequest('/student/requests');
}

export async function createMyRequest(payload: {
  type:
    | 'SEAT_CHANGE'
    | 'SHIFT_CHANGE'
    | 'MEMBERSHIP_PAUSE'
    | 'DESK_VACATION'
    | 'LOCKER_REQUEST';
  targetSeat?: string;
  reason: string;
}): Promise<{ success: true; request: LiveStudentRequestItem }> {
  return apiRequest('/student/requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function cancelMyRequest(id: string): Promise<{
  success: true;
  status: 'Cancelled';
  requestCode: string;
}> {
  return apiRequest(`/student/requests/${id}/cancel`, { method: 'POST' });
}

// ============================================================
// 6. Facility Tickets
// ============================================================

export interface LiveStudentFacilityTicket {
  id: string;
  ticketCode: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  category: 'AC' | 'ELECTRICAL' | 'WIFI' | 'CLEANING' | 'FURNITURE' | 'OTHER';
  categoryLabel: string;
  priority: 'Low' | 'Medium' | 'High';
  title: string;
  location: string;
  description: string;
  reportedAt: string;
  icon: 'ac' | 'electrical' | 'wifi' | 'cleaning' | 'furniture' | 'other';
  technicianNote: string;
}

export interface LiveStudentFacilityTicketDetail {
  id: string;
  ticketCode: string;
  category: 'AC' | 'ELECTRICAL' | 'WIFI' | 'CLEANING' | 'FURNITURE' | 'OTHER';
  categoryLabel: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Resolved';
  title: string;
  location: string;
  description: string;
  submittedAt: string;
  updatedAt: string;
  messages: Array<{
    id: string;
    initials: string;
    senderName: string;
    roleBadge: string;
    timeText: string;
    message: string;
    isStudentReply: boolean;
  }>;
}

export async function fetchMyFacilityTickets(): Promise<{
  success: true;
  currentZone: string;
  defaultSeat: string;
  defaultHall: string;
  counts: {
    all: number;
    pending: number;
    inProgress: number;
    resolved: number;
    open: number;
  };
  tickets: LiveStudentFacilityTicket[];
}> {
  return apiRequest('/student/facilities');
}

export async function fetchMyFacilityTicketDetail(id: string): Promise<{
  success: true;
  ticket: LiveStudentFacilityTicketDetail;
}> {
  return apiRequest(`/student/facilities/${id}`);
}

export async function createMyFacilityTicket(payload: {
  category: 'AC' | 'ELECTRICAL' | 'WIFI' | 'CLEANING' | 'FURNITURE' | 'OTHER';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  title: string;
  location: string;
  description: string;
}): Promise<{
  success: true;
  ticket: {
    id: string;
    ticketCode: string;
    title: string;
    location: string;
    priority: string;
    category: string;
    status: string;
  };
}> {
  return apiRequest('/student/facilities', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function postMyFacilityTicketReply(
  id: string,
  message: string,
): Promise<{
  success: true;
  message: LiveStudentFacilityTicketDetail['messages'][number];
}> {
  return apiRequest(`/student/facilities/${id}/replies`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
}

// ============================================================
// 7. Signed Rotating Student QR Attendance Pass
// ============================================================

export interface LiveStudentPassQr {
  token: string;
  dataUrl: string;
  expiresAtIso: string;
  ttlSeconds: number;
  studentCode: string;
  studentName: string;
  branchName: string;
  status: string;
}

export async function fetchMyPassQr(): Promise<{
  success: true;
  qr: LiveStudentPassQr;
}> {
  return apiRequest('/student/pass-qr');
}
