import type {
  MembershipHistoryEntry,
  MembershipTimelineMilestone,
} from '../types/dashboard';

export const ALLOCATION_SPECIFICS: {
  id: 'duration' | 'seat-type' | 'shift' | 'dates';
  label: string;
  mainValue: string;
  secondaryValue: string;
}[] = [
  {
    id: 'duration',
    label: 'Duration',
    mainValue: 'Monthly',
    secondaryValue: 'Standard Term',
  },
  {
    id: 'seat-type',
    label: 'Seat Type',
    mainValue: 'Air Conditioned',
    secondaryValue: 'Hall B • Desk 14',
  },
  {
    id: 'shift',
    label: 'Shift',
    mainValue: 'Morning',
    secondaryValue: '06:00 AM – 12:00 PM',
  },
  {
    id: 'dates',
    label: 'Dates',
    mainValue: '01 Oct – 28 Oct',
    secondaryValue: 'Cycle Year 2026',
  },
];

export const ACTIVE_CYCLE_MILESTONES: MembershipTimelineMilestone[] = [
  {
    id: 'ms-started',
    label: 'Started',
    dateText: '01 Oct',
    state: 'completed',
  },
  {
    id: 'ms-today',
    label: 'Today',
    dateText: '06 Oct',
    state: 'current',
  },
  {
    id: 'ms-expiry',
    label: 'Expiry',
    dateText: '28 Oct',
    state: 'upcoming',
  },
];

export const MEMBERSHIP_HISTORY_LIST: MembershipHistoryEntry[] = [
  {
    id: 'hist-sep',
    planName: 'Monthly AC',
    dateRange: '01 Sep – 30 Sep 2026',
    statusLabel: 'Expired',
  },
  {
    id: 'hist-aug',
    planName: 'Monthly AC',
    dateRange: '01 Aug – 31 Aug 2026',
    statusLabel: 'Expired',
  },
];
