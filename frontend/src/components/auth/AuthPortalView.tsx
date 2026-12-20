import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  type BackendUserDto,
  fetchPublicBranches,
  isSupabaseFrontendConfigured,
  mapBackendRoleToFrontend,
  sendSupabasePasswordReset,
} from '../../services/authApi';
import type { AuthModeId, AuthRoleId, NavTabId } from '../../types/dashboard';
import { LoginFormSection } from './LoginFormSection';
import { RegisterFormSection } from './RegisterFormSection';

interface AuthPortalViewProps {
  selectedBranch: string;
  branchOptions: string[];
  onChangeBranch: (branch: string) => void;
  onAuthenticated: (
    role: AuthRoleId,
    targetNav: NavTabId,
    message: string,
    user?: BackendUserDto,
  ) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Login & Register Portal authenticated via Supabase Auth.
 */
export function AuthPortalView({
  selectedBranch,
  branchOptions,
  onChangeBranch,
  onAuthenticated,
  onToast,
}: AuthPortalViewProps) {
  const [authMode, setAuthMode] = useState<AuthModeId>('login');
  const [selectedRole, setSelectedRole] = useState<AuthRoleId>('student');
  const [liveBranchOptions, setLiveBranchOptions] = useState<string[]>(branchOptions);
  const [verificationNotice, setVerificationNotice] = useState<{
    email: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicBranches()
      .then((list) => {
        if (!active || list.length === 0) return;
        const labels = list.map((b) => `${b.name} (${b.code})`);
        setLiveBranchOptions(labels);
        if (!labels.includes(selectedBranch)) {
          onChangeBranch(labels[0]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Supabase Password Recovery Modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [isRecovering, setIsRecovering] = useState(false);

  const roleToHomeNav: Record<AuthRoleId, NavTabId> = {
    student: 'student-home',
    staff: 'home',
    owner: 'owner-dashboard',
  };

  const handleBackendSuccess = (user: BackendUserDto, actionText: string) => {
    const resolvedRole = mapBackendRoleToFrontend(user.role);
    if (user.branch?.name) {
      onChangeBranch(user.branch.name);
    }
    onAuthenticated(
      resolvedRole,
      roleToHomeNav[resolvedRole],
      `${actionText} • ${user.fullName} (${user.role})`,
      user,
    );
  };

  const handleSendPasswordReset = async () => {
    const cleanEmail = recoveryEmail.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      onToast('Enter your registered Supabase email address');
      return;
    }
    setIsRecovering(true);
    try {
      await sendSupabasePasswordReset(cleanEmail);
      setForgotOpen(false);
      setRecoveryEmail('');
      onToast(`Supabase password reset link sent to ${cleanEmail}`);
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Failed to send Supabase reset email',
      );
    } finally {
      setIsRecovering(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      {/* Top Header Strip */}
      <header className="shrink-0 border-b border-[#EAECF0] bg-white">
        <div className="flex h-[68px] w-full items-center justify-between gap-3 px-6 sm:px-10 lg:px-14">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#101828] text-[16px] font-bold text-white">
              A
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
                ABHYASIKA PORTAL
              </p>
              <h1 className="text-[16px] font-semibold leading-tight text-[#101828]">
                {authMode === 'login' ? 'Supabase Sign In' : 'New Registration'}
              </h1>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1FADF] bg-[#ECFDF3] px-3.5 py-1.5 text-[12px] font-semibold text-[#027A48]">
            <ShieldCheck className="h-4 w-4" strokeWidth={2} />
            <span>Protected Portal</span>
          </span>
        </div>
      </header>

      {/* Full-Screen Clean Auth Page (No Background Image, Spacious Top & Bottom) */}
      <main className="flex flex-1 w-full flex-col justify-center bg-[#FFFFFF] px-6 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-16">
        <section
          aria-label="Login and Registration Form"
          className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col justify-center"
        >
          <div className="flex flex-col justify-center rounded-[24px] border border-[#EAECF0] bg-[#F7F8FA]/60 px-6 py-10 sm:px-12 sm:py-12 lg:px-16 lg:py-14">
            {!isSupabaseFrontendConfigured && (
              <div className="mb-6 flex items-start gap-2.5 rounded-[12px] border border-[#FEC84B] bg-[#FFFAEB] p-4 text-[13px] text-[#7A2E0E]">
                <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#D97706]" />
                <div>
                  <p className="font-semibold">Supabase Keys Required</p>
                  <p className="mt-0.5 text-[#93370D]">
                    Add <code>VITE_SUPABASE_URL</code> &amp;{' '}
                    <code>VITE_SUPABASE_ANON_KEY</code> in root <code>.env</code> and{' '}
                    <code>SUPABASE_URL</code> in <code>server/.env</code>.
                  </p>
                </div>
              </div>
            )}

            {/* Mode Switcher: Login vs Register */}
            <div className="grid grid-cols-2 gap-2 rounded-[14px] border border-[#EAECF0] bg-white p-1.5">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`rounded-[10px] py-3.5 text-[14.5px] font-semibold transition-all sm:text-[15px] ${
                  authMode === 'login'
                    ? 'bg-[#101828] text-white shadow-sm'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                Sign In (Login)
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`rounded-[10px] py-3.5 text-[14.5px] font-semibold transition-all sm:text-[15px] ${
                  authMode === 'register'
                    ? 'bg-[#101828] text-white shadow-sm'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                Create Account (Register)
              </button>
            </div>

            <div className="mt-8 text-center">
              <h2 className="text-[28px] font-bold tracking-tight text-[#101828] sm:text-[34px]">
                {authMode === 'login'
                  ? 'Welcome back to Abhyasika'
                  : 'Create your Library Account'}
              </h2>
              <p className="mt-2 text-[14.5px] text-[#667085] sm:text-[16px]">
                {authMode === 'login'
                  ? 'Authenticated via Supabase Auth + PostgreSQL RBAC.'
                  : 'Sign up via Supabase Auth and link your Student or Owner branch.'}
              </p>
            </div>

            {/* Role Selector Tabs */}
            <div className="mt-7 grid grid-cols-3 gap-3 sm:gap-4">
              {(
                [
                  { id: 'student', label: 'Student', icon: Users },
                  { id: 'staff', label: 'Staff Desk', icon: UserCheck },
                  { id: 'owner', label: 'Owner HQ', icon: Building2 },
                ] as const
              ).map((role) => {
                const Icon = role.icon;
                const active = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`flex items-center justify-center gap-2.5 rounded-[14px] border px-4 py-4 text-[14px] font-semibold transition-all sm:text-[15px] ${
                      active
                        ? 'border-[#101828] bg-[#EFF8FF] text-[#101828] ring-2 ring-[#101828]'
                        : 'border-[#D0D5DD] bg-white text-[#667085] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${
                        active ? 'text-[#2684E8]' : 'text-[#667085]'
                      }`}
                      strokeWidth={2}
                    />
                    <span>{role.label}</span>
                  </button>
                );
              })}
            </div>

            {authMode === 'login' ? (
              <LoginFormSection
                key={selectedRole}
                selectedRole={selectedRole}
                selectedBranch={selectedBranch}
                branchOptions={liveBranchOptions}
                onChangeBranch={onChangeBranch}
                onOpenForgot={() => setForgotOpen(true)}
                onLoginSuccess={(user) => {
                  setVerificationNotice(null);
                  handleBackendSuccess(user, 'Signed in');
                }}
                verificationNotice={verificationNotice}
                onDismissVerificationNotice={() => setVerificationNotice(null)}
                onToast={onToast}
              />
            ) : (
              <RegisterFormSection
                selectedRole={selectedRole}
                selectedBranch={selectedBranch}
                branchOptions={liveBranchOptions}
                onChangeBranch={onChangeBranch}
                onSwitchToLogin={() => setAuthMode('login')}
                onVerificationNeeded={(email, message) => {
                  setVerificationNotice({ email, message });
                  setAuthMode('login');
                }}
                onRegisterSuccess={(user) => {
                  setVerificationNotice(null);
                  handleBackendSuccess(user, 'Account registered');
                }}
                onToast={onToast}
              />
            )}

            <div className="mt-8 flex items-center justify-center gap-2 text-[12.5px] text-[#667085]">
              <ShieldCheck className="h-4 w-4 text-[#12B76A]" strokeWidth={2} />
              <span>Powered by Supabase Auth • PostgreSQL RBAC Verified</span>
            </div>
          </div>
        </section>
      </main>

      {/* Supabase Password Recovery Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setForgotOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  SUPABASE PASSWORD RECOVERY
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Send Password Reset Email
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Registered Email Address *
                </label>
                <input
                  type="email"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
                <p className="mt-1.5 text-[11px] text-[#667085]">
                  Supabase Auth will send a secure password recovery link to your inbox.
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isRecovering}
                onClick={() => void handleSendPasswordReset()}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939] disabled:opacity-50"
              >
                {isRecovering ? 'Sending Link...' : 'Send Reset Link'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
