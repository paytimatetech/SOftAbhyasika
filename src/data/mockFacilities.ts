import type { MaintenanceTicketItem, TicketFilterTabId } from '../types/dashboard';

export const FACILITY_FILTER_TABS: { id: TicketFilterTabId; label: string }[] = [
  { id: 'all', label: 'All Tickets' },
  { id: 'open', label: 'Open' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'resolved', label: 'Resolved' },
];

export const INITIAL_MAINTENANCE_TICKETS: MaintenanceTicketItem[] = [
  {
    id: 'tck-205',
    ticketId: '#TCK-205',
    category: 'Furniture',
    priority: 'Medium',
    status: 'Pending',
    issueTitle: 'Broken ergonomics armrest & loose gas lift.',
    location: 'Seat B-08 • Ground Floor',
    studentReassignment: 'Moved to spare chair S-02.',
    reportedAt: 'Yesterday, 04:15 PM by Neha D.',
    attachmentsCount: 1,
  },
  {
    id: 'tck-199',
    ticketId: '#TCK-199',
    category: 'Electrical',
    priority: 'Normal',
    status: 'In Progress',
    issueTitle: 'Flickering tube light over study cubicles.',
    location: 'Room 1 (Silent Zone) • Desks C12–C16',
    technicianNote: 'Replacement ballast dispatched.',
    reportedAt: '23 Oct, 06:10 PM',
  },
  {
    id: 'tck-194',
    ticketId: '#TCK-194',
    category: 'Plumbing',
    priority: 'Low',
    status: 'Resolved',
    issueTitle: 'Water dispenser chiller filter replacement.',
    location: 'Pantry & Cafeteria Block',
    reportedAt: '22 Oct, 02:30 PM',
    resolutionConfirmation: {
      summary: 'Filter replaced & TDS tested at 85 ppm.',
      completedLine: 'Completed today 09:00 AM • Verified by Rahul S.',
      auditLogged: true,
    },
  },
];
