import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Loader2,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  type BackendUserDto,
  loginWithPassword,
  mapBackendRoleToFrontend,
  sendOtpCode,
  verifyOtpLogin,
} from '../../services/authApi';
import type { AuthModeId, AuthRoleId, NavTabId } from '../../types/dashboard';
import { AuthBrandPanel } from './AuthBrandPanel';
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
  onBackToWorkspace: (role: AuthRoleId) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Login & Register Portal connected to PostgreSQL Auth APIs.
 */
export function AuthPortalView({
  selectedBranch,
  branchOptions,
  onChangeBranch,
  onAuthenticated,
  onBackToWorkspace,
  onToast,
}: AuthPortalViewProps) {
  const [authMode, setAuthMode] = useState<AuthModeId>('login');
  const [selectedRole, setSelectedRole] = useState<AuthRoleId>('student');
  const [demoLoadingRole, setDemoLoadingRole] = useState<AuthRoleId | null>(null);

  // Forgot Password / OTP Reset Modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [recoveryPhone, setRecoveryPhone] = useState('');
  const [recoveryOtpSent, setRecoveryOtpSent] = useState(false);
  const [recoveryOtp, setRecoveryOtp] = useState('');
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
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

  const handleQuickDemoLogin = async (role: AuthRoleId) => {
    setSelectedRole(role);
    setDemoLoadingRole(role);
    const identifier =
      role === 'student'
        ? '+919820144521'
        : role === 'staff'
          ? 'rahul.desk@abhyasika.com'
          : 'tejas.sharma@abhyasika.com';

    try {
      const res = await loginWithPassword(identifier, 'Abhyasika@2026');
      handleBackendSuccess(res.user, 'Signed in');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reach backend server';
      onToast(msg);
    } finally {
      setDemoLoadingRole(null);
    }
  };

  const handleSendRecoveryOtp = async () => {
    const digits = recoveryPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      onToast('Enter your registered 10-digit mobile number');
      return;
    }
    setIsRecovering(true);
    try {
      const res = await sendOtpCode(digits.slice(-10), 'RESET_PASSWORD');
      setRecoveryOtpSent(true);
      if (res.devOtpPreview) {
        setRecoveryOtp(res.devOtpPreview);
        onToast(`Reset OTP sent (Dev Preview: ${res.devOtpPreview})`);
      } else {
        onToast(res.message);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to dispatch reset OTP');
    } finally {
      setIsRecovering(false);
    }
  };

  const handleConfirmPasswordReset = async () => {
    const digits = recoveryPhone.replace(/\D/g, '');
    if (digits.length < 10 || !/^\d{6}$/.test(recoveryOtp.trim())) {
      onToast('Enter mobile number and 6-digit reset OTP');
      return;
    }
    if (
      recoveryNewPassword.length < 8 ||
      !/[A-Z]/.test(recoveryNewPassword) ||
      !/[a-z]/.test(recoveryNewPassword) ||
      !/[0-9]/.test(recoveryNewPassword)
    ) {
      onToast('New password needs 8+ chars with uppercase, lowercase & number');
      return;
    }

    setIsRecovering(true);
    try {
      const res = await verifyOtpLogin({
        phone: digits.slice(-10),
        otp: recoveryOtp.trim(),
        purpose: 'RESET_PASSWORD',
        newPassword: recoveryNewPassword,
      });
      setForgotOpen(false);
      setRecoveryOtp('');
      setRecoveryNewPassword('');
      setRecoveryOtpSent(false);
      handleBackendSuccess(res.user, 'Password reset & signed in');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Password reset failed');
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
                {authMode === 'login' ? 'Sign In' : 'New Registration'}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBackToWorkspace(selectedRole)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-3 py-1.5 text-[11.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>
              Preview{' '}
              {selectedRole === 'student'
                ? 'Student'
                : selectedRole === 'staff'
                  ? 'Staff'
                  : 'Owner'}{' '}
              UI
            </span>
          </button>
        </div>
      </header>

      {/* Main Responsive Split Container */}
      <main className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-6 px-4 py-6 md:px-6 md:py-10 lg:grid-cols-12 lg:items-stretch">
        <AuthBrandPanel
          selectedRole={selectedRole}
          onQuickDemoLogin={(role) => void handleQuickDemoLogin(role)}
        />

        {/* Auth Form Card */}
        <section
          aria-label="Login and Registration Form"
          className="mx-auto w-full max-w-[520px] lg:col-span-7 lg:max-w-none"
        >
          <div className="rounded-[20px] border border-[#EAECF0] bg-white p-5 shadow-[0_4px_20px_rgba(16,24,40,0.05)] sm:p-7">
            {/* Mode Switcher: Login vs Register */}
            <div className="grid grid-cols-2 gap-1.5 rounded-[13px] border border-[#EAECF0] bg-[#F7F8FA] p-1">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`rounded-[10px] py-2 text-[12.5px] font-semibold transition-all ${
                  authMode === 'login'
                    ? 'bg-[#101828] text-white shadow-xs'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                Sign In (Login)
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`rounded-[10px] py-2 text-[12.5px] font-semibold transition-all ${
                  authMode === 'register'
                    ? 'bg-[#101828] text-white shadow-xs'
                    : 'text-[#667085] hover:text-[#101828]'
                }`}
              >
                Create Account (Register)
              </button>
            </div>

            <div className="mt-5">
              <h2 className="text-[20px] font-bold tracking-tight text-[#101828]">
                {authMode === 'login'
                  ? 'Welcome back to Abhyasika'
                  : 'Create your Library Account'}
              </h2>
              <p className="mt-1 text-[12.5px] text-[#667085]">
                {authMode === 'login'
                  ? 'Authenticated via PostgreSQL JWT + HttpOnly Refresh Sessions.'
                  : 'Register a verified Student membership or new Owner branch.'}
              </p>
            </div>

            {/* Role Selector Tabs */}
            <div className="mt-4 grid grid-cols-3 gap-2">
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
                    className={`flex flex-col items-center justify-center gap-1 rounded-[12px] border px-2 py-2.5 text-[11.5px] font-semibold transition-all ${
                      active
                        ? 'border-[#101828] bg-[#EFF8FF] text-[#101828] ring-1 ring-[#101828]'
                        : 'border-[#EAECF0] bg-white text-[#667085] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        active ? 'text-[#2684E8]' : 'text-[#667085]'
                      }`}
                      strokeWidth={1.9}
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
                branchOptions={branchOptions}
                onChangeBranch={onChangeBranch}
                onOpenForgot={() => setForgotOpen(true)}
                onLoginSuccess={(user) => handleBackendSuccess(user, 'Signed in')}
                onToast={onToast}
              />
            ) : (
              <RegisterFormSection
                selectedRole={selectedRole}
                selectedBranch={selectedBranch}
                branchOptions={branchOptions}
                onChangeBranch={onChangeBranch}
                onSwitchToLogin={() => setAuthMode('login')}
                onRegisterSuccess={(user) =>
                  handleBackendSuccess(user, 'Account registered')
                }
                onToast={onToast}
              />
            )}

            {/* Mobile/Tablet Quick DB Sign-In Strip */}
            <div className="mt-5 border-t border-[#EAECF0] pt-4 lg:hidden">
              <p className="text-center text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                1-Tap Seeded Account Login
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(['student', 'staff', 'owner'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    disabled={demoLoadingRole !== null}
                    onClick={() => void handleQuickDemoLogin(r)}
                    className="inline-flex items-center justify-center gap-1 rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] py-2 text-[11.5px] font-semibold text-[#101828] hover:bg-[#EAECF0] disabled:opacity-60"
                  >
                    {demoLoadingRole === r && (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    )}
                    <span>
                      {r === 'student'
                        ? 'Student'
                        : r === 'staff'
                          ? 'Staff Desk'
                          : 'Owner HQ'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#667085]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={2} />
              <span>Scrypt Password Hash • HttpOnly Refresh Rotation</span>
            </div>
          </div>
        </section>
      </main>

      {/* Forgot Password / OTP Reset Modal */}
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
                  OTP ACCOUNT RECOVERY
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Reset Password via OTP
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
                  Registered Mobile Number *
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="tel"
                    value={recoveryPhone}
                    onChange={(e) => setRecoveryPhone(e.target.value)}
                    placeholder="9820144521"
                    className="h-[40px] flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                  />
                  <button
                    type="button"
                    disabled={isRecovering}
                    onClick={() => void handleSendRecoveryOtp()}
                    className="rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[11.5px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
                  >
                    {recoveryOtpSent ? 'Resend' : 'Send OTP'}
                  </button>
                </div>
              </div>

              {recoveryOtpSent && (
                <>
                  <div>
                    <label className="text-[11px] font-semibold text-[#344054]">
                      6-Digit Reset OTP *
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={recoveryOtp}
                      onChange={(e) => setRecoveryOtp(e.target.value)}
                      placeholder="6-digit OTP"
                      className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-center text-[14px] font-bold tracking-[0.3em] text-[#101828]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#344054]">
                      New Strong Password *
                    </label>
                    <input
                      type="password"
                      value={recoveryNewPassword}
                      onChange={(e) => setRecoveryNewPassword(e.target.value)}
                      placeholder="8+ chars (Uppercase, Lowercase, Number)"
                      className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                    />
                  </div>
                </>
              )}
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
                disabled={!recoveryOtpSent || isRecovering}
                onClick={() => void handleConfirmPasswordReset()}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939] disabled:opacity-50"
              >
                {isRecovering ? 'Updating...' : 'Reset & Sign In'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
