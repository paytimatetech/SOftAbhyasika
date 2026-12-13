import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Phone,
  Smartphone,
} from 'lucide-react';
import type { AuthRoleId } from '../../types/dashboard';

interface LoginFormSectionProps {
  selectedRole: AuthRoleId;
  selectedBranch: string;
  branchOptions: string[];
  onChangeBranch: (b: string) => void;
  onLoginSuccess: (role: AuthRoleId, identifier: string) => void;
  onOpenForgot: () => void;
  onToast: (message: string) => void;
}

/**
 * Interactive Login Form supporting Student OTP / Password and Staff/Owner PIN & Password flows.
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
  const [otpCode, setOtpCode] = useState('482910');
  const [rememberDevice, setRememberDevice] = useState(true);

  const handleSendOtp = () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      onToast('Enter a valid 10-digit registered mobile number');
      return;
    }
    setOtpSent(true);
    setOtpCode('482910');
    onToast(`6-digit OTP sent to +91 ${digits.slice(-10)} (Demo: 482910)`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedRole === 'student') {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10) {
        onToast('Enter a valid 10-digit student mobile number');
        return;
      }
      if (loginMethod === 'otp') {
        if (otpCode.trim().length < 4) {
          onToast('Enter the 6-digit OTP sent to your mobile');
          return;
        }
      } else if (password.trim().length < 6) {
        onToast('Password must be at least 6 characters');
        return;
      }
      onLoginSuccess('student', `+91 ${digits.slice(-10)}`);
      return;
    }

    if (!staffEmail.trim()) {
      onToast('Enter registered staff/owner email or mobile ID');
      return;
    }
    if (password.trim().length < 4) {
      onToast('Enter your password or 4-digit security PIN');
      return;
    }
    onLoginSuccess(selectedRole, staffEmail.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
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
            onClick={() => setLoginMethod('otp')}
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
            onClick={() => setLoginMethod('password')}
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
                placeholder="98201 44521"
                className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-3 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      ) : (
        <div>
          <label className="text-[11px] font-semibold text-[#344054]">
            {selectedRole === 'owner'
              ? 'Owner Email or Master ID *'
              : 'Staff Desk Email or Employee ID *'}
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
              onClick={handleSendOtp}
              className="text-[11px] font-semibold text-[#2684E8] hover:text-[#175CD3]"
            >
              {otpSent ? 'Resend OTP' : 'Send OTP'}
            </button>
          </div>
          <input
            type="text"
            maxLength={6}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder="Enter 6-digit code"
            className="mt-2 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-white px-3 text-center text-[15px] font-bold tracking-[0.35em] text-[#101828] focus:border-[#2684E8] focus:outline-none"
          />
          <p className="mt-1.5 text-[10.5px] text-[#667085]">
            Demo verification code pre-filled (`482910`) for quick portal preview.
          </p>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-semibold text-[#344054]">
              {selectedRole === 'owner' ? 'Password / Owner PIN *' : 'Password *'}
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
          Keep terminal signed in for 30 days
        </span>
      </label>

      <button
        type="submit"
        className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#101828] text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(16,24,40,0.16)] transition-colors hover:bg-[#1D2939]"
      >
        <span>
          Sign In to{' '}
          {selectedRole === 'student'
            ? 'Student Portal'
            : selectedRole === 'staff'
              ? 'Staff Desk'
              : 'Owner HQ'}
        </span>
        <ArrowRight className="h-4 w-4" strokeWidth={2} />
      </button>
    </form>
  );
}
