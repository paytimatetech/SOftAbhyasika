import type {
  FacilityPhotoAttachment,
  FacilityTicketCategoryId,
  FacilityUrgencyId,
} from '../types/dashboard';

export const FACILITY_CATEGORIES: {
  id: FacilityTicketCategoryId;
  label: string;
}[] = [
  { id: 'ac', label: 'AC' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'cleaning', label: 'Cleaning' },
  { id: 'furniture', label: 'Furniture' },
  { id: 'other', label: 'Other' },
];

export const FACILITY_LOCATION_PRESETS = [
  { room: 'Room A (Quiet Study)', seat: 'Seat A-24' },
  { room: 'Room A (Quiet Study)', seat: 'Seat A-12' },
  { room: 'Room B (General Hall)', seat: 'Seat B-08' },
  { room: 'Silent Cubicles (2nd Flr)', seat: 'Seat C-05' },
];

export const FACILITY_URGENCY_OPTIONS: {
  id: FacilityUrgencyId;
  label: string;
  dotColor: string;
  helperText: string;
}[] = [
  {
    id: 'low',
    label: 'Low',
    dotColor: 'bg-[#12B76A]',
    helperText:
      'Low priority issues are scheduled during the next daily maintenance round.',
  },
  {
    id: 'medium',
    label: 'Medium',
    dotColor: 'bg-[#F79009]',
    helperText:
      'Medium priority issues are inspected within 2 hours by floor maintenance staff.',
  },
  {
    id: 'high',
    label: 'High',
    dotColor: 'bg-[#F04438]',
    helperText:
      'High priority issues trigger an immediate alert to the floor supervisor.',
  },
];

export const INITIAL_FACILITY_PHOTO: FacilityPhotoAttachment = {
  id: 'fpa-1',
  fileName: 'ac_vent_leak_a24.jpg',
  fileSize: '2.4 MB',
  statusText: 'Uploaded just now',
};
