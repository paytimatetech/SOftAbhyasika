import type { RequestAuditEntry } from '../types/dashboard';

export const REQUEST_TRACKING_AUDIT_ENTRIES: RequestAuditEntry[] = [
  {
    id: 'aud-1',
    icon: 'file',
    title: 'Request Created & Submitted',
    timestampOrStatus: '09:42 AM',
    actorOrPhase: 'By Rahul Sharma (Student)',
    detail: 'Initiated seat change inquiry from Seat A-24 to A-31.',
  },
  {
    id: 'aud-2',
    icon: 'admin',
    title: 'Assigned to Desk Admin',
    timestampOrStatus: '10:15 AM',
    actorOrPhase: 'Routed to Study Hall A Manager (V. Deshmukh).',
    detail: 'Review queue position: #03 for Ground Floor Wing.',
  },
  {
    id: 'aud-3',
    icon: 'inspect',
    title: 'Pending Seat Verification',
    timestampOrStatus: 'Active',
    isActiveBadge: true,
    actorOrPhase: 'Operations Inspection',
    detail:
      'Checking physical availability and electrical sockets of Seat A-31 for Morning Shift.',
  },
];
