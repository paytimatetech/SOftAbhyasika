import type { TicketStaffMessage } from '../types/dashboard';

export const INITIAL_TICKET_MESSAGES: TicketStaffMessage[] = [
  {
    id: 'msg-fd-1',
    initials: 'FD',
    senderName: 'Facilities Desk',
    roleBadge: 'ADMIN',
    officialBadge: 'Official Update',
    timeText: '10:15 AM • Today',
    message:
      'We have assigned the AC technician (HVAC Team – Rajeev M.). Inspection in progress for Room A split unit.',
    technicianFooter: 'Lead Technician: Rajeev M. (Badge #408)',
  },
];

export const TICKET_TIMELINE_EVENTS: {
  id: string;
  state: 'completed' | 'active' | 'pending';
  title: string;
  rightText: string;
  description: string;
  badgeText?: string;
}[] = [
  {
    id: 'tl-1',
    state: 'completed',
    title: 'Submitted',
    rightText: '08:15 AM',
    description: 'Ticket logged automatically via Student App.',
  },
  {
    id: 'tl-2',
    state: 'active',
    title: 'In Progress',
    rightText: '10:05 AM',
    description: 'Technician dispatched to Study Hall A.',
    badgeText: 'HVAC Field Team deployed',
  },
  {
    id: 'tl-3',
    state: 'pending',
    title: 'Resolved',
    rightText: 'Pending',
    description: 'Requires student cooling confirmation & close-out.',
  },
];
