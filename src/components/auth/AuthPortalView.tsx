import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { AuthModeId, AuthRoleId, NavTabId } from '../../types/dashboard';
import { AuthBrandPanel } from './AuthBrandPanel';
import { LoginFormSection } from './LoginFormSection';
import { RegisterFormSection } from './RegisterFormSection';

interface AuthPortalViewProps {
  selectedBranch: string;
  branchOptions: string[];
  onChangeBranch: (branch: string) => void;
  onAuthenticated: (role: AuthRoleId, targetNav: NavTabId, message: string) => void;
  onBackToWorkspace: (role: AuthRoleId) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Login & Register Authentication Portal for Students, Staff & Owners.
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
  const [forgotOpen, setForgotOpen] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState('');

  const roleToHomeNav: Record<AuthRoleId, NavTabId> = {
    student: 'student-home',
    staff: 'home',
    owner: 'owner-dashboard',
  };

  const handleQuickDemoLogin = (role: AuthRoleId) => {
    setSelectedRole(role);
    const label =
      role === 'student'
        ? 'Rahul Sharma (Student Portal)'
        : role === 'staff'
          ? 'Rahul Sharma (Front Desk Staff)'
          : 'Tejas Sharma (Owner HQ)';
    onAuthenticated(role, roleToHomeNav[role], `Signed in as ${label}`);
  };

  const handleResetRequest = () => {
    if (!recoveryInput.trim()) {
      onToast('Enter registered mobile number or email');
      return;
    }
    setForgotOpen(false);
    setRecoveryInput('');
    onToast('OTP password/PIN reset link dispatched via SMS & Email');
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
            <span>Continue to {selectedRole === 'student' ? 'Student' : selectedRole === 'staff' ? 'Staff' : 'Owner'} App</span>
          </button>
        </div>
      </header>

      {/* Main Responsive Split Container */}
      <main className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-6 px-4 py-6 md:px-6 md:py-10 lg:grid-cols-12 lg:items-stretch">
        <AuthBrandPanel
          selectedRole={selectedRole}
          onQuickDemoLogin={handleQuickDemoLogin}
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
                  ? 'Choose your role below and sign in to access your portal.'
                  : 'Register as a Student member, Staff operator, or Library Owner.'}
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
                onLoginSuccess={(role, identifier) =>
                  onAuthenticated(
                    role,
                    roleToHomeNav[role],
                    `Signed in (${identifier})`,
                  )
                }
                onToast={onToast}
              />
            ) : (
              <RegisterFormSection
                selectedRole={selectedRole}
                selectedBranch={selectedBranch}
                branchOptions={branchOptions}
                onChangeBranch={onChangeBranch}
                onRegisterSuccess={({ role, fullName, branch }) =>
                  onAuthenticated(
                    role,
                    roleToHomeNav[role],
                    `Welcome ${fullName}! Account registered at ${branch}`,
                  )
                }
                onToast={onToast}
              />
            )}

            {/* Mobile/Tablet Quick Demo Login Strip */}
            <div className="mt-5 border-t border-[#EAECF0] pt-4 lg:hidden">
              <p className="text-center text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                Quick Demo Portal Sign-In
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('student')}
                  className="rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] py-2 text-[11.5px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('staff')}
                  className="rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] py-2 text-[11.5px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
                >
                  Staff Desk
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('owner')}
                  className="rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] py-2 text-[11.5px] font-semibold text-[#101828] hover:bg-[#EAECF0]"
                >
                  Owner HQ
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#667085]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" strokeWidth={2} />
              <span>256-bit TLS Encrypted • Abhyasika Study OS</span>
            </div>
          </div>
        </section>
      </main>

      {/* Forgot Password / Reset PIN Modal */}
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
                  ACCOUNT RECOVERY
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Reset Password or Desk PIN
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

            <p className="mt-3 text-[12px] text-[#667085]">
              Enter your registered mobile number or AMS portal email to receive an
              OTP verification link.
            </p>

            <input
              type="text"
              value={recoveryInput}
              onChange={(e) => setRecoveryInput(e.target.value)}
              placeholder="+91 98201 44521 or email@abhyasika.com"
              className="mt-3 h-[42px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
            />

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
                onClick={handleResetRequest}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Send Recovery OTP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
