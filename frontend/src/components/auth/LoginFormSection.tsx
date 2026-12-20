import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  Smartphone,
} from 'lucide-react';
import {
  type BackendUserDto,
  loginWithSupabaseEmail,
  resendSupabaseVerificationEmail,
  sendSupabasePhoneOtp,
  verifySupabasePhoneOtp,
} from '../../services/authApi';
import type { AuthRoleId } from '../../types/dashboard';

interface LoginFormSectionProps {
  selectedRole: AuthRoleId;
  selectedBranch: string;
  branchOptions: string[];
  onChangeBranch: (b: string) => void;
  onLoginSuccess: (user: BackendUserDto) => void;
  onOpenForgot: () => void;
  verificationNotice?: { email: string; message: string } | null;
  onDismissVerificationNotice?: () => void;
  onToast: (message: string) => void;
}

/**
 * Supabase-powered Login Form supporting Email/Password across all roles and Supabase SMS OTP for Students.
 */
export function LoginFormSection({
  selectedRole,
  selectedBranch,
  branchOptions,
  onChangeBranch,
  onLoginSuccess,
  onOpenForgot,
  verificationNotice,
  onDismissVerificationNotice,
  onToast,
}: LoginFormSectionProps) {
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(verificationNotice?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleResendVerification = async () => {
    const targetEmail = (email || verificationNotice?.email || '').trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      onToast('Enter your registered email address first');
      return;
    }
    setIsResendingEmail(true);
    try {
      await resendSupabaseVerificationEmail(targetEmail);
      onToast(`Verification email resent to ${targetEmail}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to resend verification email';
      setFormError(msg);
      onToast(msg);
    } finally {
      setIsResendingEmail(false);
    }
  };

  const handleSendOtp = async () => {
    setFormError(null);
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      const msg = 'Enter a valid 10-digit registered mobile number';
      setFormError(msg);
      onToast(msg);
      return;
    }
    setIsSendingOtp(true);
    try {
      await sendSupabasePhoneOtp(digits.slice(-10));
      setOtpSent(true);
      onToast(`Supabase SMS OTP sent to +91 ${digits.slice(-10)}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to dispatch Supabase OTP';
      setFormError(msg);
      onToast(msg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (selectedRole === 'student' && loginMethod === 'otp') {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10) {
        setFormError('Enter a valid 10-digit student mobile number');
        return;
      }
      if (!/^\d{6}$/.test(otpCode.trim())) {
        setFormError('Click Send OTP and enter the 6-digit SMS code');
        return;
      }
      setIsSubmitting(true);
      try {
        const user = await verifySupabasePhoneOtp(digits.slice(-10), otpCode.trim());
        onLoginSuccess(user);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Supabase OTP verification failed';
        setFormError(msg);
        onToast(msg);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFormError('Enter a valid registered email address');
      return;
    }
    if (password.trim().length < 6) {
      setFormError('Enter your Supabase account password (min 6 chars)');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await loginWithSupabaseEmail(cleanEmail, password);
      onLoginSuccess(user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Supabase login failed';
      setFormError(msg);
      onToast(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      {verificationNotice && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-[12px] border border-[#B2DDFF] bg-[#EFF8FF] px-4 py-3.5 text-[13px] text-[#175CD3] sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-semibold">Confirm Your Email Before Sign In</p>
            <p className="mt-0.5 text-[#1849A9]">{verificationNotice.message}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={isResendingEmail}
              onClick={() => void handleResendVerification()}
              className="rounded-[8px] border border-[#84CAFF] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#175CD3] hover:bg-[#F5FAFF] disabled:opacity-50"
            >
              {isResendingEmail ? 'Sending...' : 'Resend Link'}
            </button>
            {onDismissVerificationNotice && (
              <button
                type="button"
                onClick={onDismissVerificationNotice}
                className="text-[12px] font-medium text-[#175CD3] underline"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-[12px] border border-[#FDA29B] bg-[#FEF3F2] px-4 py-3.5 text-[13.5px] font-medium text-[#B42318] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
            <span>
              {formError}
              {formError.toLowerCase().includes('email not confirmed') &&
                ' — Open the confirmation link sent to your email inbox first.'}
            </span>
          </div>
          {formError.toLowerCase().includes('email not confirmed') && (
            <button
              type="button"
              disabled={isResendingEmail}
              onClick={() => void handleResendVerification()}
              className="shrink-0 rounded-[8px] border border-[#FDA29B] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#B42318] hover:bg-[#FFF5F5] disabled:opacity-50"
            >
              {isResendingEmail ? 'Sending...' : 'Resend Verification'}
            </button>
          )}
        </div>
      )}

      {/* Branch + Student Auth Mode */}
      <div className={`grid grid-cols-1 gap-5 ${selectedRole === 'student' ? 'md:grid-cols-2 md:items-end' : ''}`}>
        <div>
          <label className="text-[13.5px] font-semibold text-[#344054]">
            Study Center / Branch
          </label>
          <div className="relative mt-2">
            <Building2 className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#667085]" />
            <select
              value={selectedBranch}
              onChange={(e) => onChangeBranch(e.target.value)}
              className="h-[54px] w-full rounded-[13px] border border-[#D0D5DD] bg-white pl-11 pr-4 text-[14.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            >
              {branchOptions.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedRole === 'student' && (
          <div className="grid h-[54px] grid-cols-2 gap-1.5 rounded-[13px] border border-[#EAECF0] bg-white p-1.5">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setLoginMethod('password');
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-[9px] text-[13.5px] font-semibold transition-colors ${
                loginMethod === 'password'
                  ? 'bg-[#101828] text-white shadow-sm'
                  : 'text-[#667085] hover:text-[#101828]'
              }`}
            >
              <KeyRound className="h-4 w-4" />
              <span>Email &amp; Password</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setLoginMethod('otp');
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-[9px] text-[13.5px] font-semibold transition-colors ${
                loginMethod === 'otp'
                  ? 'bg-[#101828] text-white shadow-sm'
                  : 'text-[#667085] hover:text-[#101828]'
              }`}
            >
              <Smartphone className="h-4 w-4" />
              <span>Phone OTP</span>
            </button>
          </div>
        )}
      </div>

      {/* Credentials Row */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {selectedRole === 'student' && loginMethod === 'otp' ? (
          <div>
            <label className="text-[13.5px] font-semibold text-[#344054]">
              Registered Mobile Number *
            </label>
            <div className="mt-2 flex items-center gap-2">
              <span className="flex h-[54px] shrink-0 items-center rounded-[13px] border border-[#D0D5DD] bg-[#F2F4F7] px-4 text-[14px] font-semibold text-[#101828]">
                +91
              </span>
              <div className="relative flex-1">
                <Phone className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#667085]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9820144521"
                  className="h-[54px] w-full rounded-[13px] border border-[#D0D5DD] bg-white pl-11 pr-4 text-[15px] font-medium text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
                />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <label className="text-[13.5px] font-semibold text-[#344054]">
              {selectedRole === 'owner'
                ? 'Owner Email Address *'
                : selectedRole === 'staff'
                  ? 'Staff Desk Email Address *'
                  : 'Student Email Address *'}
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#667085]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="h-[54px] w-full rounded-[13px] border border-[#D0D5DD] bg-white pl-11 pr-4 text-[15px] font-medium text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
              />
            </div>
          </div>
        )}

        {selectedRole === 'student' && loginMethod === 'otp' ? (
          <div>
            <div className="flex items-center justify-between">
              <label className="text-[13.5px] font-semibold text-[#344054]">
                6-Digit SMS OTP
              </label>
              <button
                type="button"
                disabled={isSendingOtp}
                onClick={() => void handleSendOtp()}
                className="text-[12.5px] font-semibold text-[#2684E8] hover:text-[#175CD3] disabled:opacity-50"
              >
                {isSendingOtp ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
              </button>
            </div>
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit SMS code"
              className="mt-2 h-[54px] w-full rounded-[13px] border border-[#D0D5DD] bg-white px-4 text-center text-[17px] font-bold tracking-[0.3em] text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between">
              <label className="text-[13.5px] font-semibold text-[#344054]">
                Password *
              </label>
              <button
                type="button"
                onClick={onOpenForgot}
                className="text-[12.5px] font-semibold text-[#2684E8] hover:text-[#175CD3]"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#667085]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your Supabase password"
                className="h-[54px] w-full rounded-[13px] border border-[#D0D5DD] bg-white pl-11 pr-12 text-[15px] font-medium text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#101828]"
              >
                {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 inline-flex h-[56px] w-full items-center justify-center gap-2.5 rounded-[14px] bg-[#101828] text-[15.5px] font-semibold text-white shadow-[0_6px_18px_rgba(16,24,40,0.18)] transition-colors hover:bg-[#1D2939] disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Authenticating via Supabase...</span>
          </>
        ) : (
          <>
            <span>
              Sign In to{' '}
              {selectedRole === 'student'
                ? 'Student Portal'
                : selectedRole === 'staff'
                  ? 'Staff Desk'
                  : 'Owner HQ'}
            </span>
            <ArrowRight className="h-5 w-5" strokeWidth={2.1} />
          </>
        )}
      </button>
    </form>
  );
}
