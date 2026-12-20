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
  onToast,
}: LoginFormSectionProps) {
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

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
    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[11px] border border-[#FDA29B] bg-[#FEF3F2] px-3.5 py-2.5 text-[12.5px] font-medium text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Wide Compact Grid: Branch + Student Auth Mode */}
      <div className={`grid grid-cols-1 gap-3 ${selectedRole === 'student' ? 'md:grid-cols-2 md:items-end' : ''}`}>
        <div>
          <label className="text-[12px] font-semibold text-[#344054]">
            Study Center / Branch
          </label>
          <div className="relative mt-1">
            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
            <select
              value={selectedBranch}
              onChange={(e) => onChangeBranch(e.target.value)}
              className="h-[42px] w-full rounded-[11px] border border-[#D0D5DD] bg-[#F9FAFB] pl-9 pr-4 text-[13.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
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
          <div className="grid h-[42px] grid-cols-2 gap-1.5 rounded-[11px] bg-[#F2F4F7] p-1">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setLoginMethod('password');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-[8px] text-[12.5px] font-semibold transition-colors ${
                loginMethod === 'password'
                  ? 'bg-white text-[#101828] shadow-sm'
                  : 'text-[#667085] hover:text-[#101828]'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Email &amp; Password</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setLoginMethod('otp');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-[8px] text-[12.5px] font-semibold transition-colors ${
                loginMethod === 'otp'
                  ? 'bg-white text-[#101828] shadow-sm'
                  : 'text-[#667085] hover:text-[#101828]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Phone OTP</span>
            </button>
          </div>
        )}
      </div>

      {/* Wide 2-Column Credentials Row */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {selectedRole === 'student' && loginMethod === 'otp' ? (
          <div>
            <label className="text-[12px] font-semibold text-[#344054]">
              Registered Mobile Number *
            </label>
            <div className="mt-1 flex items-center gap-2">
              <span className="flex h-[42px] shrink-0 items-center rounded-[11px] border border-[#D0D5DD] bg-[#F2F4F7] px-3 text-[13px] font-semibold text-[#101828]">
                +91
              </span>
              <div className="relative flex-1">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9820144521"
                  className="h-[42px] w-full rounded-[11px] border border-[#D0D5DD] bg-[#F9FAFB] pl-9 pr-3 text-[13.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
                />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <label className="text-[12px] font-semibold text-[#344054]">
              {selectedRole === 'owner'
                ? 'Owner Email Address *'
                : selectedRole === 'staff'
                  ? 'Staff Desk Email Address *'
                  : 'Student Email Address *'}
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="h-[42px] w-full rounded-[11px] border border-[#D0D5DD] bg-[#F9FAFB] pl-9 pr-3.5 text-[13.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
              />
            </div>
          </div>
        )}

        {selectedRole === 'student' && loginMethod === 'otp' ? (
          <div>
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold text-[#344054]">
                6-Digit SMS OTP
              </label>
              <button
                type="button"
                disabled={isSendingOtp}
                onClick={() => void handleSendOtp()}
                className="text-[11.5px] font-semibold text-[#2684E8] hover:text-[#175CD3] disabled:opacity-50"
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
              className="mt-1 h-[42px] w-full rounded-[11px] border border-[#D0D5DD] bg-[#F9FAFB] px-3 text-center text-[15px] font-bold tracking-[0.3em] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
            />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold text-[#344054]">
                Password *
              </label>
              <button
                type="button"
                onClick={onOpenForgot}
                className="text-[11.5px] font-semibold text-[#2684E8] hover:text-[#175CD3]"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your Supabase password"
                className="h-[42px] w-full rounded-[11px] border border-[#D0D5DD] bg-[#F9FAFB] pl-9 pr-10 text-[13.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#101828]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-1 inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#101828] text-[14.5px] font-semibold text-white shadow-[0_6px_18px_rgba(16,24,40,0.22)] transition-colors hover:bg-[#1D2939] disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4.5 w-4.5 animate-spin" />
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
            <ArrowRight className="h-4.5 w-4.5" strokeWidth={2.1} />
          </>
        )}
      </button>
    </form>
  );
}
