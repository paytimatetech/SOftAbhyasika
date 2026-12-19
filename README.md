# Abhyasika Library Management System (AMS)

A responsive, mobile-first **Library & Study Hall Management System** split cleanly into **`frontend/`** (React + TypeScript + Vite + Tailwind CSS + Supabase Auth) and **`backend/`** (Express + TypeScript + Prisma + PostgreSQL + `@supabase/server`).

---

## Project Structure

```text
.
├── frontend/                  # React 19 + TypeScript + Vite 6 + Tailwind CSS v4
│   ├── src/
│   │   ├── App.tsx            # Router, role guards, Staff dashboard & modals
│   │   ├── lib/supabase.ts    # Supabase JS client config
│   │   ├── services/          # Typed API clients (authApi, ownerApi, staffApi)
│   │   ├── data/              # Role access map & static UI metadata
│   │   ├── types/             # Shared TypeScript interfaces
│   │   └── components/        # Auth, Student, Staff & Owner modules
│   ├── vite.config.ts         # Dev proxy (/api -> http://127.0.0.1:4000)
│   ├── .env.example           # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
│   └── package.json
│
├── backend/                   # Express + TypeScript + Prisma + PostgreSQL API
│   ├── prisma/
│   │   ├── schema.prisma      # Full relational schema & migrations
│   │   └── seed.ts            # Database + optional Supabase demo seed
│   ├── src/
│   │   ├── app.ts             # Express app & route mounting
│   │   ├── index.ts           # Server bootstrap
│   │   ├── config/env.ts      # Zod environment validation
│   │   ├── lib/               # Prisma & Supabase (@supabase/server JWKS) clients
│   │   ├── middleware/        # Auth, RBAC, PIN check, rate limiters & Helmet
│   │   ├── routes/            # auth, health, audit, owner/*, staff/*
│   │   └── validators/        # Zod request schemas
│   ├── docker-compose.yml     # Local PostgreSQL 16 container
│   ├── .env.example           # DATABASE_URL, SUPABASE_* & security keys
│   └── package.json
│
└── package.json               # Root convenience scripts
```

---

## Tech Stack

- **Frontend (`frontend/`):** React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4, Lucide React, `@supabase/supabase-js`
- **Backend (`backend/`):** Node.js, Express 4, TypeScript 5.8, Prisma 6, PostgreSQL 16, Zod, Helmet, `@supabase/server`, `@supabase/supabase-js`
- **Authentication:** Supabase Auth (Email/Password, Phone OTP when SMS provider is enabled, Password Recovery) verified on the backend via `@supabase/server/core` JWKS with PostgreSQL RBAC (`OWNER`, `STAFF`, `STUDENT`).

---

## Getting Started

### 1. Environment Variables
- Copy `frontend/.env.example` → `frontend/.env` and set `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`.
- Copy `backend/.env.example` → `backend/.env` and set `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_JWKS_URL`, and optional `SUPABASE_SECRET_KEY`.

### 2. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Start PostgreSQL & Migrate
```bash
cd backend
docker compose up -d
npx prisma migrate deploy
npm run prisma:seed
```

### 4. Run Frontend & Backend
From the project root:
```bash
# Terminal 1 (Backend API on http://127.0.0.1:4000)
npm run dev:backend

# Terminal 2 (Frontend Vite app on http://localhost:5173)
npm run dev:frontend
```

### 5. Build Everything
```bash
npm run build
```

---

## Connected Modules Status
- **Authentication:** Supabase Auth + `@supabase/server` JWKS verification + PostgreSQL profile sync
- **Owner Portal (`OWNER`):** Connected to PostgreSQL via `/api/owner/*` (Dashboard, Branches, Plans/Shifts/Fee Policy, Staff, Roles & Permissions, Expenses, Cashflow Ledger, Attendance Log, Reminders, Reports/CSV, Profile)
- **Staff Portal (`STAFF`):** Connected to PostgreSQL via `/api/staff/*` (Dashboard, Student Directory, 4-Step Admission, Seats, Lockers, Attendance, QR Scanner, Requests, Facilities, Fees & Dues, Staff Alerts)
- **Student Portal (`STUDENT`):** UI complete; backend API wiring pending
