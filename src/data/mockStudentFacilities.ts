import type {
  StudentFacilityFilterId,
  StudentFacilityTicket,
} from '../types/dashboard';

export const STUDENT_FACILITY_FILTERS: {
  id: StudentFacilityFilterId;
  label: string;
  baseCount: number;
}[] = [
  { id: 'all', label: 'All', baseCount: 10 },
  { id: 'pending', label: 'Pending', baseCount: 1 },
  { id: 'in-progress', label: 'In Progress', baseCount: 1 },
  { id: 'resolved', label: 'Resolved', baseCount: 8 },
];

export const INITIAL_STUDENT_FACILITY_TICKETS: StudentFacilityTicket[] = [
  {
    id: 'sft-1',
    ticketCode: '#1042',
    status: 'In Progress',
    title: 'AC not working',
    location: 'Room A • Seat A-24',
    reportedAt: 'Reported 2h ago',
    icon: 'ac',
    technicianNote:
      'HVAC technician inspected split duct sensor; compressor reset scheduled during 5:00 PM maintenance round.',
  },
  {
    id: 'sft-2',
    ticketCode: '#1045',
    status: 'Pending',
    title: 'Power socket loose',
    location: 'Room A • Seat A-12',
    reportedAt: 'Yesterday, 06:40 PM',
    icon: 'power',
    technicianNote:
      'Queued for electrical desk check. Portable surge extension available at Reception Desk #01.',
  },
  {
    id: 'sft-3',
    ticketCode: '#1038',
    status: 'Resolved',
    title: 'Wi-Fi issue',
    location: 'Room A',
    reportedAt: '04 Oct, 04:30 PM',
    icon: 'wifi',
    technicianNote:
      'Mesh node #2 restarted and channel interference cleared. Verified 240 Mbps fiber throughput.',
  },
  {
    id: 'sft-4',
    ticketCode: '#1031',
    status: 'Resolved',
    title: 'Cleaning required',
    location: 'Room B',
    reportedAt: '28 Sep, 11:20 AM',
    icon: 'cleaning',
    technicianNote:
      'Housekeeping sanitized Room B study pods and cleared desk clutter.',
  },
];
