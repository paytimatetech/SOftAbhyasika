import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiters.js';
import {
  attachRequestId,
  corsMiddleware,
  helmetMiddleware,
} from './middleware/securityHeaders.js';
import { auditRouter } from './routes/audit.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { healthRouter } from './routes/health.routes.js';
import { ownerBranchesRouter } from './routes/owner/branches.routes.js';
import { ownerExpensesRouter } from './routes/owner/expenses.routes.js';
import { ownerLedgerRouter } from './routes/owner/ledger.routes.js';
import {
  ownerAttendanceRouter,
  ownerDashboardRouter,
  ownerProfileRouter,
  ownerRemindersRouter,
  ownerReportsRouter,
} from './routes/owner/operationsHub.routes.js';
import { ownerPlansConfigRouter } from './routes/owner/plansConfig.routes.js';
import {
  ownerRolesRouter,
  ownerStaffRouter,
} from './routes/owner/staffAndRoles.routes.js';
import { staffAttendanceRouter } from './routes/staff/attendance.routes.js';
import { staffDashboardRouter } from './routes/staff/dashboard.routes.js';
import {
  staffAlertsRouter,
  staffFeesRouter,
} from './routes/staff/feesAndAlerts.routes.js';
import {
  staffFacilitiesRouter,
  staffRequestsRouter,
} from './routes/staff/requestsAndFacilities.routes.js';
import {
  staffLockersRouter,
  staffSeatsRouter,
} from './routes/staff/seatsAndLockers.routes.js';
import { staffStudentsRouter } from './routes/staff/students.routes.js';
import { studentModulesRouter } from './routes/student/studentModules.routes.js';
import { studentSelfRouter } from './routes/student/studentSelf.routes.js';

export function createApp() {
  const app = express();

  // Hide Express fingerprint header
  app.disable('x-powered-by');
  // Trust reverse proxy headers safely (needed for accurate rate-limit IPs behind Nginx/Render)
  app.set('trust proxy', 1);

  // Core Security Middleware Stack (Order matters)
  app.use(attachRequestId);
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use('/api', apiRateLimiter);

  // Routes
  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/audit-logs', auditRouter);
  app.use('/api/owner/branches', ownerBranchesRouter);
  app.use('/api/owner/config', ownerPlansConfigRouter);
  app.use('/api/owner/staff', ownerStaffRouter);
  app.use('/api/owner/roles', ownerRolesRouter);
  app.use('/api/owner/expenses', ownerExpensesRouter);
  app.use('/api/owner/ledger', ownerLedgerRouter);
  app.use('/api/owner/attendance', ownerAttendanceRouter);
  app.use('/api/owner/reminders', ownerRemindersRouter);
  app.use('/api/owner/reports', ownerReportsRouter);
  app.use('/api/owner/dashboard', ownerDashboardRouter);
  app.use('/api/owner/profile', ownerProfileRouter);

  // Staff Portal Routes
  app.use('/api/staff/dashboard', staffDashboardRouter);
  app.use('/api/staff/students', staffStudentsRouter);
  app.use('/api/staff/seats', staffSeatsRouter);
  app.use('/api/staff/lockers', staffLockersRouter);
  app.use('/api/staff/attendance', staffAttendanceRouter);
  app.use('/api/staff/requests', staffRequestsRouter);
  app.use('/api/staff/facilities', staffFacilitiesRouter);
  app.use('/api/staff/fees', staffFeesRouter);
  app.use('/api/staff/alerts', staffAlertsRouter);

  // Student Self-Service Portal Routes
  app.use('/api/student', studentSelfRouter);
  app.use('/api/student', studentModulesRouter);

  // 404 & Error Sanitization
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
