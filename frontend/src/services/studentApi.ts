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
