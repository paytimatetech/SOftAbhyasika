import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  User,
} from 'lucide-react';
import {
  type BackendUserDto,
  branchLabelToCode,
  registerWithSupabase,
} from '../../services/authApi';
import type { AuthRoleId } from '../../types/dashboard';

interface RegisterFormSectionProps {
  selectedRole: AuthRoleId;
  selectedBranch: string;
  branchOptions: string[];
  onChangeBranch: (b: string) => void;
  onSwitchToLogin: () => void;
  onVerificationNeeded?: (email: string, message: string) => void;
  onRegisterSuccess: (user: BackendUserDto) => void;
  onToast: (message: string) => void;
}

/**
 * Spacious, backend-connected Account Registration Form enforcing secure password rules & Staff RBAC boundary.
 */
export function RegisterFormSection({
  selectedRole,
  selectedBranch,
  branchOptions,
  onChangeBranch,
  onSwitchToLogin,
  onVerificationNeeded,
  onRegisterSuccess,
  onToast,
}: RegisterFormSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredShift, setPreferredShift] = useState('Morning (06:00 AM – 12:00 PM)');
  const [libraryName, setLibraryName] = useState('');
  const [libraryAddress, setLibraryAddress] = useState('');
  const [ownerPin, setOwnerPin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const passwordStrength = useMemo(() => {
    if (!password) return { label: 'Enter password', width: '0%', color: 'bg-[#EAECF0]' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
    if (password.length >= 10 || /[^A-Za-z0-9]/.test(password)) score += 1;
    if (score <= 1) return { label: 'Weak', width: '35%', color: 'bg-[#F04438]' };
    if (score === 2) return { label: 'Medium', width: '70%', color: 'bg-[#F79009]' };
    return { label: 'Strong', width: '100%', color: 'bg-[#12B76A]' };
  }, [password]);

  if (selectedRole === 'staff') {
    return (
      <div className="mt-6 space-y-4 rounded-[18px] border border-[#FEC84B] bg-[#FFFAEB] p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[#B54708]" />
          <div>
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Staff Accounts Require Owner Provisioning
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475467]">
              For backend security and privilege-escalation protection, Staff
              Desk logins cannot be publicly self-registered. Ask your Library
              Owner to create your staff profile under{' '}
              <strong>Staff &amp; Shifts</strong>, then sign in with your staff
              credentials.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchToLogin}
          className="h-[48px] w-full rounded-[13px] bg-[#101828] text-[14px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
        >
          Go to Staff Sign In
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = fullName.trim();
    const digits = phone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setFormError('Enter your full name (minimum 2 characters)');
      return;
    }
    if (digits.length < 10) {
      setFormError('Enter a valid 10-digit Indian mobile number');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Enter a valid email address for Supabase verification');
      return;
    }
    if (selectedRole === 'owner' && libraryName.trim().length < 3) {
      setFormError('Enter your Library / Study Center name (min 3 characters)');
      return;
    }
    if (
      selectedRole === 'owner' &&
      libraryAddress.trim().length > 0 &&
      libraryAddress.trim().length < 5
    ) {
      setFormError('Enter a complete Branch Address (min 5 characters) or leave it blank');
      return;
    }
    if (selectedRole === 'owner' && !/^\d{4}$/.test(ownerPin.trim())) {
      setFormError('Set a 4-digit Owner Security PIN (numbers only)');
      return;
    }
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setFormError(
        'Password must be at least 8 characters and include uppercase, lowercase & a number',
      );
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }
    if (!acceptedTerms) {
      setFormError('Accept Terms & Library Privacy Policy to continue');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await registerWithSupabase({
        fullName: cleanName,
        phone: digits.slice(-10),
        email: email.trim(),
        password,
        role: selectedRole === 'owner' ? 'OWNER' : 'STUDENT',
        ...(selectedRole === 'owner'
          ? {
              libraryName: libraryName.trim(),
              libraryAddress: libraryAddress.trim() || 'Main Study Hall Road',
              ownerPin: ownerPin.trim(),
            }
          : {
              branchCode: branchLabelToCode(selectedBranch),
            }),
      });
      if (res.needsEmailVerification || !res.user) {
        const msg =
          res.message ||
          'Check your email inbox to confirm your Supabase account, then Sign In.';
        onToast(msg);
        if (onVerificationNeeded) {
          onVerificationNeeded(email.trim(), msg);
        } else {
          onSwitchToLogin();
        }
        return;
      }
      onRegisterSuccess(res.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Supabase registration failed';
      setFormError(msg);
      onToast(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-7 space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[12px] border border-[#FDA29B] bg-[#FEF3F2] px-4 py-3.5 text-[13.5px] font-medium text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Row 1: Identity */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="text-[13px] font-semibold text-[#344054]">
            Full Name *
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#667085]" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={
                selectedRole === 'owner'
                  ? 'e.g. Sunil Kadam'
                  : 'e.g. Aditya Vikram Shinde'
              }
              className="h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white pl-10 pr-4 text-[14.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            />
          </div>
        </div>

        <div>
          <label className="text-[13px] font-semibold text-[#344054]">
            Mobile Number *
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="flex h-[52px] shrink-0 items-center rounded-[13px] border border-[#D0D5DD] bg-[#F2F4F7] px-3.5 text-[14px] font-semibold text-[#101828]">
              +91
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9820412910"
              className="h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white px-4 text-[14.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            />
          </div>
        </div>

        <div>
          <label className="text-[13px] font-semibold text-[#344054]">
            Email Address *
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#667085]" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white pl-10 pr-4 text-[14.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            />
          </div>
        </div>
      </div>

      {/* Row 2: Role-specific fields */}
      {selectedRole === 'owner' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="text-[13px] font-semibold text-[#344054]">
              New Library / Study Center Name *
            </label>
            <input
              type="text"
              value={libraryName}
              onChange={(e) => setLibraryName(e.target.value)}
              placeholder="e.g. Abhyasika Deccan Hub"
              className="mt-1.5 h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white px-4 text-[14.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            />
          </div>
          <div>
            <label className="text-[13px] font-semibold text-[#344054]">
              Branch Address
            </label>
            <input
              type="text"
              value={libraryAddress}
              onChange={(e) => setLibraryAddress(e.target.value)}
              placeholder="Street, Area, City"
              className="mt-1.5 h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white px-4 text-[14.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            />
          </div>
          <div>
            <label className="text-[13px] font-semibold text-[#344054]">
              4-Digit Owner PIN *
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={ownerPin}
              onChange={(e) => setOwnerPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="e.g. 4820"
              className="mt-1.5 h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white px-3 text-center text-[16px] font-semibold tracking-widest text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="text-[13px] font-semibold text-[#344054]">
              Select Library / Study Center *
            </label>
            <div className="relative mt-1.5">
              <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#667085]" />
              <select
                value={selectedBranch}
                onChange={(e) => onChangeBranch(e.target.value)}
                className="h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white pl-10 pr-4 text-[14.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
              >
                {branchOptions.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-[13px] font-semibold text-[#344054]">
              Preferred Shift
            </label>
            <select
              value={preferredShift}
              onChange={(e) => setPreferredShift(e.target.value)}
              className="mt-1.5 h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white px-4 text-[14.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            >
              <option>Morning (06:00 AM – 12:00 PM)</option>
              <option>Evening (02:00 PM – 08:00 PM)</option>
              <option>Full Day Quiet Pass</option>
              <option>Night AC (09:00 PM – 07:00 AM)</option>
            </select>
          </div>
        </div>
      )}

      {/* Row 3: Password + Confirm Password */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="text-[13px] font-semibold text-[#344054]">
            Create Password *
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#667085]" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8+ chars (Aa1...)"
              className="h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white pl-10 pr-12 text-[14.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#101828]"
            >
              {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="text-[13px] font-semibold text-[#344054]">
            Confirm Password *
          </label>
          <input
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            className="mt-1.5 h-[52px] w-full rounded-[13px] border border-[#D0D5DD] bg-white px-4 text-[14.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
          />
        </div>
      </div>

      {password && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[#667085]">Password strength (Uppercase + Number required)</span>
            <span className="font-semibold text-[#101828]">
              {passwordStrength.label}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAECF0]">
            <div
              className={`h-full rounded-full transition-all ${passwordStrength.color}`}
              style={{ width: passwordStrength.width }}
            />
          </div>
        </div>
      )}

      {/* Row 4: Terms + Submit Button */}
      <div className="flex flex-col gap-4 pt-2 md:flex-row md:items-center md:justify-between">
        <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#475467]">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="h-4.5 w-4.5 shrink-0 accent-[#101828]"
          />
          <span>
            I agree to Abhyasika Library Terms of Service &amp; Digital Attendance Privacy Guidelines.
          </span>
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-[54px] shrink-0 items-center justify-center gap-2 rounded-[14px] bg-[#101828] px-8 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(16,24,40,0.18)] transition-colors hover:bg-[#1D2939] disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4.5 w-4.5 text-[#12B76A]" strokeWidth={2} />
              <span>Create AMS Account &amp; Continue</span>
              <ArrowRight className="h-4.5 w-4.5" strokeWidth={2.1} />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
