import type {
  CreateRequestAttachmentItem,
  StudentRequestTypeId,
} from '../types/dashboard';

export const REQUEST_TYPE_OPTIONS: {
  id: StudentRequestTypeId;
  title: string;
  subtitle: string;
  sectionTitle: string;
  categoryBadge: string;
}[] = [
  {
    id: 'pause',
    title: 'Pause',
    subtitle: 'Hold membership temporarily.',
    sectionTitle: 'Pause Details',
    categoryBadge: 'Temporary Hold',
  },
  {
    id: 'vacate',
    title: 'Vacate',
    subtitle: 'Surrender study desk.',
    sectionTitle: 'Vacate Details',
    categoryBadge: 'Exit Clearance',
  },
  {
    id: 'seat-change',
    title: 'Seat Change',
    subtitle: 'Relocate workstation.',
    sectionTitle: 'Seat Change Details',
    categoryBadge: 'Relocation',
  },
  {
    id: 'shift-change',
    title: 'Shift Change',
    subtitle: 'Adjust daily timing slot.',
    sectionTitle: 'Shift Change Details',
    categoryBadge: 'Slot Update',
  },
];

export const DESIRED_SEAT_MATRIX_OPTIONS = [
  { code: 'A-31', label: 'A-31 (Study Hall A, Window)', zone: 'Window • Garden View', available: true },
  { code: 'A-19', label: 'A-19 (Study Hall A, Socket)', zone: 'Power Outlet Row', available: true },
  { code: 'B-08', label: 'B-08 (Quiet Zone, Corner)', zone: 'Silent Wing', available: true },
  { code: 'B-12', label: 'B-12 (First Floor, Window)', zone: 'Natural Light', available: true },
  { code: 'A-24', label: 'A-24 (Current Seat)', zone: 'Current Desk', available: false },
  { code: 'A-28', label: 'A-28 (Occupied)', zone: 'Morning Booked', available: false },
];

export const INITIAL_REQUEST_ATTACHMENT: CreateRequestAttachmentItem = {
  id: 'att-file-1',
  fileName: 'seat_socket_reference.jpg',
  metaText: '1.2 MB • Ready',
};
