# Abhyasika Library Management System (AMS)

A responsive, mobile-first **Library & Study Hall Management System** built with React, TypeScript, Vite, and Tailwind CSS. It provides role-restricted portals for **Students**, **Front Desk Staff**, and **Library Owners** across mobile, tablet, and desktop viewports.

---

## Tech Stack

- **Framework:** React `19` (`react`, `react-dom`)
- **Language:** TypeScript `5.8`
- **Build Tool:** Vite `6`
- **Styling:** Tailwind CSS `4` (`@tailwindcss/vite`)
- **Icons:** Lucide React (`lucide-react`)

---

## Role-Based Portals & Modules

Navigation and accessible routes are filtered per logged-in role via `src/data/roleAccess.ts` (`ROLE_HOME_NAV`, `ROLE_ALLOWED_TABS`, `ROLE_SIDEBAR_ITEMS`).

### 1. Authentication & Onboarding (`auth`)
- **Login & Register (`AuthPortalView`)**: Role selector (`Student`, `Staff Desk`, `Owner HQ`), branch selector, Student Mobile OTP / Password login, registration with password strength indicator, password recovery modal, and 1-tap demo sign-in.

### 2. Student Portal (`student-home`)
- **Student Home**: Current seat allocation & QR desk pass, membership cycle summary, attendance & fee snapshot, quick actions, and latest request status.
- **Alerts & Notice Board (`student-notifications`)**: Categorized notifications (`Fee & Renewal`, `Seat & Shifts`, `Facility Ticket`, `Announcement`), pinned library circulars, and alert channel toggles.
- **My Attendance (`student-attendance`)**: Monthly attendance ring, status calendar, and session check-in/out logs.
- **Fees & Payments (`student-fees`)**: Outstanding balance, upcoming dues timeline, UPI/QR payment modal, and transaction history.
- **My Membership (`my-membership`)**: Active plan progress, zone/desk specifics, cycle timeline, and historical plans.
- **Requests (`create-request`, `request-details`)**: Submit seat change, shift change, pause, or checkout requests and track coordinator review timeline.
- **Facilities & Tickets (`student-facilities`, `create-facility-ticket`, `ticket-details`)**: Report AC/electrical/Wi-Fi/cleaning issues, view open/resolved tickets, photo evidence preview, and live staff updates/follow-up replies.
- **Profile (`student-profile`, `edit-student-profile`)**: Digital ID viewer, personal & study details, contact editing, login preferences, and logout.

### 3. Front Desk Staff Portal (`home`)
- **Main Staff Dashboard**: Live shift banner, occupancy & collection metrics, Desk Quick Actions (`Scan QR`, `Add Student`, `Collect Fee`, `Seat Layout`), urgent action queue, connectivity monitor, and live activity feed.
- **Student Directory & 4-Step Admission (`students`, `AddStudentView`)**: Search/filter students (`Active`, `Enquiry`, `Paused`) and run the 4-step registration wizard (Identity, Membership Plan, Desk Allocation, Review & POS Receipt).
- **Seat Management (`seats`)**: Interactive Hall A/B & Silent Cubicles desk matrix across Morning/Evening/Night shifts.
- **Lockers & Key Vault (`lockers`)**: Upper & Lower Tier locker grid, pending locker requests queue, key deposit issue/refund, and maintenance status toggles.
- **Attendance & QR Scanner (`attendance`, `qr-scanner`)**: Live gate turnstile stream, manual override/punch, and 60 FPS QR verification terminal UI.
- **Requests, Facilities, Fees & Alerts (`requests`, `facilities`, `fees`, `staff-notifications`)**: Desk approval workflows, maintenance dispatch, cash/UPI collection ledger, and staff task reminders.

### 4. Owner Portal (`owner-dashboard`)
- **Owner HQ Dashboard**: Multi-branch KPI summary, branch comparison, 7-day intake trend, approvals queue, and quick command shortcuts.
- **Multi-Branch Management (`branches`)**: Study centers directory (`Main Branch • Pune`, `FC Road Annexe`, `Kothrud Study Wing`), Add/Edit Branch forms, and active workspace switcher.
- **Staff, Shifts & RBAC (`staff-management`, `roles-permissions`)**: Staff roster assignment across shifts and PIN-authorized role permission matrices.
- **Financials (`owner-fees`, `expenses`, `reports`)**: Audited POS cashflow ledger, vendor bills & monthly OpEx tracking (`Rent`, `Payroll`, `Utilities`, `Maintenance`), and downloadable CSV/PDF audit reports.
- **Plans, Fees, Shifts & Settings (`plans-config`, `reminders`, `more`, `owner-profile`)**: CRUD management for membership plans, late fee/deposit/GST rules, shift windows, expiry/fee reminders, and owner account security.

---

## Project Structure

```text
src/
├── App.tsx                 # Main router, role access guard, modals & responsive shell
├── main.tsx                # Application entry point
├── index.css               # Tailwind CSS v4 styles
├── types/
│   └── dashboard.ts        # Shared TypeScript interfaces & NavTabId union
├── data/
│   ├── roleAccess.ts       # Role-restricted sidebar & route permissions
│   └── mock*.ts            # Structured mock datasets per module
└── components/
    ├── auth/               # Login & Registration portal
    ├── branches/           # Multi-branch management
    ├── expenses/           # Owner OpEx & vendor ledger
    ├── lockers/            # Locker vault & key allocation
    ├── plans-config/       # Plans, fees & shift CRUD views
    ├── student-*/          # Student portal views
    ├── ticket-details/     # Maintenance ticket timeline & updates
    ├── owner-*/            # Owner dashboard & logs
    ├── admission/          # 4-step student admission wizard
    ├── attendance/         # Staff attendance dashboard
    ├── qr-scanner/         # Staff QR scanner screen
    ├── seats/              # Seat management matrix
    ├── fees/               # Staff fees & dues dashboard
    ├── requests/           # Desk student requests
    ├── facilities/         # Staff facility maintenance
    └── ...                 # Shared headers, navigation, cards & sheets
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

---

## Notes

- UI data is currently backed by client-side state and mock datasets under `src/data/` for demonstration and frontend prototyping.
