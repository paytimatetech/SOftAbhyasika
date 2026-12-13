import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import type { AuthRoleId } from '../../types/dashboard';

interface RegisterFormSectionProps {
  selectedRole: AuthRoleId;
  selectedBranch: string;
  branchOptions: string[];
  onChangeBranch: (b: string) => void;
  onRegisterSuccess: (payload: {
    role: AuthRoleId;
    fullName: string;
    branch: string;
  }) => void;
  onToast: (message: string) => void;
}

/**
 * Interactive Account Registration Form for New Students, Staff Terminals & Library Owners.
 */
export function RegisterFormSection({
  selectedRole,
  selectedBranch,
  branchOptions,
  onChangeBranch,
  onRegisterSuccess,
  onToast,
}: RegisterFormSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredShift, setPreferredShift] = useState('Morning (06:00 AM – 12:00 PM)');
  const [libraryName, setLibraryName] = useState('');
  const [deskCount, setDeskCount] = useState('120');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const passwordStrength = useMemo(() => {
    if (!password) return { label: 'Enter password', width: '0%', color: 'bg-[#EAECF0]' };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
    if (password.length >= 10 || /[^A-Za-z0-9]/.test(password)) score += 1;
    if (score <= 1) return { label: 'Weak', width: '35%', color: 'bg-[#F04438]' };
    if (score === 2) return { label: 'Medium', width: '70%', color: 'bg-[#F79009]' };
    return { label: 'Strong', width: '100%', color: 'bg-[#12B76A]' };
  }, [password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const digits = phone.replace(/\D/g, '');
    if (!cleanName) {
      onToast('Enter your full name');
      return;
    }
    if (digits.length < 10) {
      onToast('Enter a valid 10-digit mobile number');
      return;
    }
    if (selectedRole === 'owner' && !libraryName.trim()) {
      onToast('Enter your Library / Study Hall name');
      return;
    }
    if (password.length < 6) {
      onToast('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      onToast('Passwords do not match');
      return;
    }
    if (!acceptedTerms) {
      onToast('Accept Terms & Library Privacy Policy to continue');
      return;
    }

    onRegisterSuccess({
      role: selectedRole,
      fullName: cleanName,
      branch: selectedBranch,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-3">
      <div>
        <label className="text-[11px] font-semibold text-[#344054]">
          Full Name *
        </label>
        <div className="relative mt-1">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={
              selectedRole === 'owner'
                ? 'e.g. Sunil Kadam'
                : 'e.g. Aditya Vikram Shinde'
            }
            className="h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-semibold text-[#344054]">
            Mobile Number *
          </label>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="flex h-[40px] shrink-0 items-center rounded-[11px] border border-[#EAECF0] bg-[#F2F4F7] px-2.5 text-[12px] font-semibold text-[#101828]">
              +91
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98204 12910"
              className="h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-[#344054]">
            Email Address
          </label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667085]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] pl-8.5 pr-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {selectedRole === 'owner' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="text-[11px] font-semibold text-[#344054]">
              Library / Study Center Name *
            </label>
            <input
              type="text"
              value={libraryName}
              onChange={(e) => setLibraryName(e.target.value)}
              placeholder="e.g. Abhyasika Deccan Hub"
              className="mt-1 h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#344054]">
              Total Desks
            </label>
            <input
              type="number"
              value={deskCount}
              onChange={(e) => setDeskCount(e.target.value)}
              className="mt-1 h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="text-[11px] font-semibold text-[#344054]">
              Target Branch
            </label>
            <select
              value={selectedBranch}
              onChange={(e) => onChangeBranch(e.target.value)}
              className="mt-1 h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] font-medium text-[#101828]"
            >
              {branchOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#344054]">
              Preferred Shift
            </label>
            <select
              value={preferredShift}
              onChange={(e) => setPreferredShift(e.target.value)}
              className="mt-1 h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] font-medium text-[#101828]"
            >
              <option>Morning (06:00 AM – 12:00 PM)</option>
              <option>Evening (02:00 PM – 08:00 PM)</option>
              <option>Full Day Quiet Pass</option>
              <option>Night AC (09:00 PM – 07:00 AM)</option>
            </select>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-semibold text-[#344054]">
            Create Password *
          </label>
          <div className="relative mt-1">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667085]" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] pl-8.5 pr-9 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085]"
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-[#344054]">
            Confirm Password *
          </label>
          <input
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            className="mt-1 h-[40px] w-full rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {password && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10.5px]">
            <span className="text-[#667085]">Password strength</span>
            <span className="font-semibold text-[#101828]">
              {passwordStrength.label}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAECF0]">
            <div
              className={`h-full rounded-full transition-all ${passwordStrength.color}`}
              style={{ width: passwordStrength.width }}
            />
          </div>
        </div>
      )}

      <label className="flex cursor-pointer items-start gap-2 pt-0.5 text-[11px] text-[#475467]">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#101828]"
        />
        <span>
          I agree to Abhyasika Library Terms of Service &amp; Digital Attendance
          Privacy Guidelines.
        </span>
      </label>

      <button
        type="submit"
        className="inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#101828] text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(16,24,40,0.16)] transition-colors hover:bg-[#1D2939]"
      >
        <CheckCircle2 className="h-4 w-4 text-[#12B76A]" strokeWidth={2} />
        <span>Create AMS Account &amp; Continue</span>
        <ArrowRight className="h-4 w-4" strokeWidth={2} />
      </button>
    </form>
  );
}
