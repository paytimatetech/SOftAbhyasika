export type BillingCycleId = 'monthly' | 'quarterly' | 'half-yearly';

export interface AdmissionPlanOption {
  id: string;
  name: string;
  monthlyRate: number;
  tag?: string;
  features: string[];
}

export interface AdmissionShiftOption {
  id: string;
  name: string;
  timing: string;
  availabilityLabel: string;
}

export interface AdmissionZoneOption {
  id: 'hall-a' | 'hall-b' | 'silent';
  label: string;
  floorText: string;
  seats: {
    id: string;
    code: string;
    status: 'available' | 'occupied' | 'maintenance';
    tag?: string;
  }[];
}

export const BILLING_CYCLES: {
  id: BillingCycleId;
  label: string;
  months: number;
  discountPct: number;
  badge?: string;
}[] = [
  { id: 'monthly', label: 'Monthly', months: 1, discountPct: 0 },
  { id: 'quarterly', label: 'Quarterly', months: 3, discountPct: 10, badge: 'Save 10%' },
  { id: 'half-yearly', label: '6 Months', months: 6, discountPct: 15, badge: 'Save 15%' },
];

export const ADMISSION_PLANS: AdmissionPlanOption[] = [
  {
    id: 'plan-reserved-ac',
    name: 'Reserved Desk Monthly AC',
    monthlyRate: 2500,
    tag: 'Most Popular',
    features: ['Dedicated AC desk', 'Individual power outlet', 'Biometric gate access'],
  },
  {
    id: 'plan-dedicated-hall',
    name: 'Dedicated Hall Pass',
    monthlyRate: 2000,
    features: ['Fixed Quiet Hall desk', 'Power outlet & study lamp', 'Full-day slot eligible'],
  },
  {
    id: 'plan-standard',
    name: 'Standard Reading Desk',
    monthlyRate: 1500,
    features: ['General Reading Hall', 'High-speed WiFi (240 Mbps)', 'Shift-based seating'],
  },
  {
    id: 'plan-night',
    name: 'Night Owl Study Pass',
    monthlyRate: 1200,
    features: ['10:00 PM – 06:00 AM access', 'Silent AC cabin access', 'Complimentary coffee slot'],
  },
];

export const ADMISSION_SHIFTS: AdmissionShiftOption[] = [
  {
    id: 'morning',
    name: 'Morning Shift',
    timing: '06:00 AM – 12:00 PM',
    availabilityLabel: '12 vacant',
  },
  {
    id: 'fullday',
    name: 'Full Day Pass',
    timing: '07:00 AM – 10:00 PM',
    availabilityLabel: '8 vacant',
  },
  {
    id: 'evening',
    name: 'Evening Shift',
    timing: '02:00 PM – 08:00 PM',
    availabilityLabel: '15 vacant',
  },
  {
    id: 'night',
    name: 'Night Slot',
    timing: '10:00 PM – 06:00 AM',
    availabilityLabel: '19 vacant',
  },
];

export const ADMISSION_ZONES: AdmissionZoneOption[] = [
  {
    id: 'hall-a',
    label: 'Study Hall A (AC)',
    floorText: 'Ground Floor • AC Zone',
    seats: [
      { id: 'a1', code: 'A-01', status: 'occupied' },
      { id: 'a2', code: 'A-02', status: 'available', tag: 'Window Corner' },
      { id: 'a3', code: 'A-03', status: 'occupied' },
      { id: 'a4', code: 'A-04', status: 'available', tag: 'Power Socket' },
      { id: 'a5', code: 'A-05', status: 'occupied' },
      { id: 'a6', code: 'A-06', status: 'maintenance' },
      { id: 'a7', code: 'A-07', status: 'available', tag: 'Quiet Corner' },
      { id: 'a8', code: 'A-08', status: 'occupied' },
      { id: 'a9', code: 'A-09', status: 'available', tag: 'Near Bio Gate' },
      { id: 'a10', code: 'A-10', status: 'occupied' },
      { id: 'a11', code: 'A-11', status: 'available', tag: 'AC Vent Desk' },
      { id: 'a12', code: 'A-12', status: 'occupied' },
    ],
  },
  {
    id: 'hall-b',
    label: 'Study Hall B (Quiet)',
    floorText: 'First Floor • Quiet Zone',
    seats: [
      { id: 'b1', code: 'B-01', status: 'occupied' },
      { id: 'b2', code: 'B-02', status: 'occupied' },
      { id: 'b3', code: 'B-03', status: 'available', tag: 'Power Outlet' },
      { id: 'b4', code: 'B-04', status: 'occupied' },
      { id: 'b5', code: 'B-05', status: 'available', tag: 'Silent Row' },
      { id: 'b6', code: 'B-06', status: 'occupied' },
      { id: 'b7', code: 'B-07', status: 'available', tag: 'Corner Booth' },
      { id: 'b8', code: 'B-08', status: 'available', tag: 'Reading Lamp' },
    ],
  },
  {
    id: 'silent',
    label: 'Silent Cubicles',
    floorText: 'First Floor • UPSC Pod',
    seats: [
      { id: 'c1', code: 'C-01', status: 'occupied' },
      { id: 'c2', code: 'C-02', status: 'available', tag: 'Acoustic Pod' },
      { id: 'c3', code: 'C-03', status: 'occupied' },
      { id: 'c4', code: 'C-04', status: 'available', tag: 'Window Pod' },
      { id: 'c5', code: 'C-05', status: 'occupied' },
      { id: 'c6', code: 'C-06', status: 'maintenance' },
      { id: 'c7', code: 'C-07', status: 'available', tag: 'Locker Nearby' },
      { id: 'c8', code: 'C-08', status: 'occupied' },
    ],
  },
];

export const ADMISSION_LOCKERS = [
  'Locker L-09 (Upper Tier)',
  'Locker L-14 (Lower Tier)',
  'Locker L-21 (Hall A Side)',
];
