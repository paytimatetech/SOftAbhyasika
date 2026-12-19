import type { StudentPortalProfileData } from '../types/dashboard';

export const INITIAL_STUDENT_PORTAL_PROFILE: StudentPortalProfileData = {
  name: 'Rahul Sharma',
  roleLabel: 'Student',
  statusLabel: 'Active',
  studentId: 'ABH-2024-8841',
  phone: '+91 98XXXXXX42',
  phoneBadge: 'Verified',
  email: 'rahul@example.com',
  emailBadge: 'Primary',
  dob: '12 Aug 2003',
  gender: 'Male',
  address: 'Pune, Maharashtra',
  examPrep: 'UPSC CSE',
  branch: 'Main Branch (FC Road)',
  seatNumber: 'A-24',
  hallBadge: 'Hall A',
  shiftName: 'Morning',
  shiftTiming: '06:00 AM – 12:00 PM',
  membershipBadge: 'Monthly AC',
  membershipValidity: 'Valid till 31 Oct 2026',
};

export const STUDENT_FLOATING_NAV_ITEMS: {
  id: 'home' | 'attendance' | 'fees' | 'requests' | 'more';
  label: string;
}[] = [
  { id: 'home', label: 'Home' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'fees', label: 'Fees' },
  { id: 'requests', label: 'Requests' },
  { id: 'more', label: 'More' },
];
