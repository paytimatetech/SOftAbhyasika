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
  Phone,
  Smartphone,
} from 'lucide-react';
import {
  type BackendUserDto,
  loginWithPassword,
  sendOtpCode,
  verifyOtpLogin,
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
 * Backend-connected Login Form supporting Student OTP / Password and Staff/Owner credentials.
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
  const [loginMethod, setLoginMethod] = useState<'otp' | 'password'>(
    selectedRole === 'student' ? 'otp' : 'password',
  );
  const [phone, setPhone] = useState('9820144521');
  const [staffEmail, setStaffEmail] = useState(
    selectedRole === 'owner'
      ? 'tejas.sharma@abhyasika.com'
      : 'rahul.desk@abhyasika.com',
  );
  const [password, setPassword] = useState('Abhyasika@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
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
      const res = await sendOtpCode(digits.slice(-10), 'LOGIN');
      setOtpSent(true);
      if (res.devOtpPreview) {
        setOtpCode(res.devOtpPreview);
        onToast(`OTP sent (Dev Preview: ${res.devOtpPreview})`);
      } else {
        onToast(res.message);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to dispatch OTP';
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
        setFormError('Click Send OTP and enter the 6-digit verification code');
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await verifyOtpLogin({
          phone: digits.slice(-10),
          otp: otpCode.trim(),
          purpose: 'LOGIN',
        });
        onLoginSuccess(res.user);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'OTP verification failed';
        setFormError(msg);
        onToast(msg);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const identifier =
      selectedRole === 'student'
        ? `+91${phone.replace(/\D/g, '').slice(-10)}`
        : staffEmail.trim();

    if (selectedRole === 'student' && phone.replace(/\D/g, '').length < 10) {
      setFormError('Enter a valid 10-digit student mobile number');
      return;
    }
    if (selectedRole !== 'student' && !identifier) {
      setFormError('Enter registered staff/owner email or mobile number');
      return;
    }
    if (password.trim().length < 4) {
      setFormError('Enter your password');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await loginWithPassword(identifier, password);
      onLoginSuccess(res.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setFormError(msg);
      onToast(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[11px] border border-[#FDA29B] bg-[#FEF3F2] px-3 py-2.5 text-[12px] font-medium text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Branch Context Selector */}
      <div>
        <label className="text-[11px] font-semibold text-[#344054]">
          Study Center / Branch
        </label>
        <div className="relative mt-1">
          <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
          <select
            value={selectedBranch}
            onChange={(e) => onChangeBranch(e.target.value)}
            className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-3 text-[12.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
          >
            {branchOptions.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Student Auth Method Switch */}
      {selectedRole === 'student' && (
        <div className="grid grid-cols-2 gap-1.5 rounded-[11px] bg-[#F2F4F7] p-1">
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setLoginMethod('otp');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[8px] py-1.5 text-[11.5px] font-semibold transition-colors ${
              loginMethod === 'otp'
                ? 'bg-white text-[#101828] shadow-xs'
                : 'text-[#667085]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mobile OTP</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setLoginMethod('password');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-[8px] py-1.5 text-[11.5px] font-semibold transition-colors ${
              loginMethod === 'password'
                ? 'bg-white text-[#101828] shadow-xs'
                : 'text-[#667085]'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Password</span>
          </button>
        </div>
      )}

      {/* Identifier Field */}
      {selectedRole === 'student' ? (
        <div>
          <label className="text-[11px] font-semibold text-[#344054]">
            Registered Mobile Number *
          </label>
          <div className="mt-1 flex items-center gap-2">
            <span className="flex h-[42px] shrink-0 items-center rounded-[12px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[12.5px] font-semibold text-[#101828]">
              +91
            </span>
            <div className="relative flex-1">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9820144521"
                className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-3 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      ) : (
        <div>
          <label className="text-[11px] font-semibold text-[#344054]">
            {selectedRole === 'owner'
              ? 'Owner Email or Phone *'
              : 'Staff Desk Email or Phone *'}
          </label>
          <input
            type="text"
            value={staffEmail}
            onChange={(e) => setStaffEmail(e.target.value)}
            placeholder={
              selectedRole === 'owner'
                ? 'tejas.sharma@abhyasika.com'
                : 'rahul.desk@abhyasika.com'
            }
            className="mt-1 h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] px-3.5 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
          />
        </div>
      )}

      {/* OTP Input or Password Input */}
      {selectedRole === 'student' && loginMethod === 'otp' ? (
        <div className="rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#344054]">
              6-Digit Verification OTP
            </span>
            <button
              type="button"
              disabled={isSendingOtp}
              onClick={() => void handleSendOtp()}
              className="text-[11px] font-semibold text-[#2684E8] hover:text-[#175CD3] disabled:opacity-50"
            >
              {isSendingOtp
                ? 'Sending...'
                : otpSent
                  ? 'Resend OTP'
                  : 'Send OTP'}
            </button>
          </div>
          <input
            type="text"
            maxLength={6}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder="Tap Send OTP"
            className="mt-2 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-white px-3 text-center text-[15px] font-bold tracking-[0.35em] text-[#101828] focus:border-[#2684E8] focus:outline-none"
          />
          <p className="mt-1.5 text-[10.5px] text-[#667085]">
            Server-verified CSPRNG OTP with 5-min expiry &amp; 3-attempt lock.
          </p>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-[#344054]">
              Password *
            </label>
            <button
              type="button"
              onClick={onOpenForgot}
              className="text-[11px] font-semibold text-[#2684E8] hover:text-[#175CD3]"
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
              placeholder="Enter your password"
              className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-10 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#101828]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      )}

      <label className="flex cursor-pointer items-center justify-between pt-0.5 text-[11.5px] text-[#475467]">
        <span className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#101828]"
          />
          Keep secure HttpOnly session active
        </span>
      </label>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#101828] text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(16,24,40,0.16)] transition-colors hover:bg-[#1D2939] disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Verifying Credentials...</span>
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
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </>
        )}
      </button>
    </form>
  );
}
