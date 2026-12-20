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
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      {/* Compact Top Utility Strip */}
      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex h-[54px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#101828] text-[14px] font-bold text-white">
              A
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
                ABHYASIKA PORTAL
              </p>
              <h1 className="text-[14px] font-semibold leading-tight text-[#101828]">
                {authMode === 'login' ? 'Supabase Sign In' : 'New Registration'}
              </h1>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1FADF] bg-[#ECFDF3] px-3 py-1 text-[11px] font-semibold text-[#027A48]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Protected Portal</span>
          </span>
        </div>
      </header>

      {/* Full-Screen Library Background + Centered Big Auth Card */}
      <main
        className="relative flex min-h-[calc(100vh-55px)] w-full items-center justify-center bg-[#101828] bg-cover bg-center px-4 py-8 sm:px-6 sm:py-12"
        style={{ backgroundImage: "url('/auth-library-bg.jpg')" }}
      >
        {/* Subtle dark navy readability overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#0B1220]/55 backdrop-blur-[2px]"
        />

        {/* Big Centered Auth Form Card */}
        <section
          aria-label="Login and Registration Form"
          className="relative z-10 w-full max-w-[820px]"
        >
          <div className="min-h-[600px] rounded-[28px] border border-white/40 bg-white/95 p-7 shadow-[0_24px_64px_rgba(0,0,0,0.38)] backdrop-blur-md sm:p-11 lg:p-12">
            {!isSupabaseFrontendConfigured && (
              <div className="mb-5 flex items-start gap-2.5 rounded-[12px] border border-[#FEC84B] bg-[#FFFAEB] p-3.5 text-[12.5px] text-[#7A2E0E]">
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
            <div className="grid grid-cols-2 gap-2 rounded-[15px] border border-[#EAECF0] bg-[#F2F4F7] p-1.5">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`rounded-[11px] py-3 text-[14px] font-semibold transition-all sm:text-[15px] ${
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
                className={`rounded-[11px] py-3 text-[14px] font-semibold transition-all sm:text-[15px] ${
                  authMode === 'register'
                    ? 'bg-[#101828] text-white shadow-sm'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                Create Account (Register)
              </button>
            </div>

            <div className="mt-7 text-center">
              <h2 className="text-[26px] font-bold tracking-tight text-[#101828] sm:text-[30px]">
                {authMode === 'login'
                  ? 'Welcome back to Abhyasika'
                  : 'Create your Library Account'}
              </h2>
              <p className="mt-1.5 text-[14px] text-[#667085] sm:text-[15px]">
                {authMode === 'login'
                  ? 'Authenticated via Supabase Auth + PostgreSQL RBAC.'
                  : 'Sign up via Supabase Auth and link your Student or Owner branch.'}
              </p>
            </div>

            {/* Role Selector Tabs */}
            <div className="mt-6 grid grid-cols-3 gap-3">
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
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-[14px] border px-3 py-3.5 text-[13px] font-semibold transition-all sm:text-[14px] ${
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
                onLoginSuccess={(user) => handleBackendSuccess(user, 'Signed in')}
                onToast={onToast}
              />
            ) : (
              <RegisterFormSection
                selectedRole={selectedRole}
                selectedBranch={selectedBranch}
                branchOptions={liveBranchOptions}
                onChangeBranch={onChangeBranch}
                onSwitchToLogin={() => setAuthMode('login')}
                onRegisterSuccess={(user) =>
                  handleBackendSuccess(user, 'Account registered')
                }
                onToast={onToast}
              />
            )}

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#667085]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={2} />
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
