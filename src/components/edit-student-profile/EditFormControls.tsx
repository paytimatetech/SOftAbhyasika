import {
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import type { ReactNode } from 'react';

export function RequiredFieldLabel({
  label,
  required = false,
  rightBadge,
}: {
  label: string;
  required?: boolean;
  rightBadge?: ReactNode;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <label className="text-[11.5px] font-medium text-[#344054]">
        {label}
        {required && <span className="ml-0.5 text-[#F04438]">*</span>}
      </label>
      {rightBadge}
    </div>
  );
}

export function HelperText({ text }: { text: string }) {
  return <p className="mt-1 text-[10.5px] leading-snug text-[#667085]">{text}</p>;
}

export function OtpLockedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-semibold text-[#475467]">
      OTP Locked
    </span>
  );
}

export function EditTextInput({
  label,
  required = false,
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <RequiredFieldLabel label={label} required={required} />
      <div className="relative flex items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[42px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F2F3F5] px-3.5 pr-9 text-[12.5px] font-medium text-[#101828] transition-colors focus:border-[#2684E8] focus:bg-white focus:outline-none"
        />
        <User
          className="pointer-events-none absolute right-3 h-4 w-4 text-[#667085]"
          strokeWidth={1.85}
        />
      </div>
    </div>
  );
}

export function ReadOnlyPhoneField({
  label,
  value,
  helperText,
}: {
  label: string;
  value: string;
  helperText: string;
}) {
  return (
    <div>
      <RequiredFieldLabel label={label} rightBadge={<OtpLockedBadge />} />
      <div className="relative flex items-center">
        <input
          type="text"
          readOnly
          value={value}
          aria-readonly="true"
          className="h-[42px] w-full cursor-not-allowed rounded-[10px] border border-[#EAECF0] bg-[#F2F3F5] px-3.5 pr-9 text-[12.5px] font-medium text-[#667085] focus:outline-none"
        />
        <Lock
          className="pointer-events-none absolute right-3 h-4 w-4 text-[#667085]"
          strokeWidth={1.85}
        />
      </div>
      <HelperText text={helperText} />
    </div>
  );
}

export function VerifiedEmailField({
  label,
  required = true,
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (val: string) => void;
}) {
  const isValid = value.includes('@') && value.includes('.');

  return (
    <div>
      <RequiredFieldLabel label={label} required={required} />
      <div className="relative flex items-center">
        <Mail
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667085]"
          strokeWidth={1.85}
        />
        <input
          type="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[42px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F2F3F5] pl-10 pr-10 text-[12.5px] font-medium text-[#101828] transition-colors focus:border-[#2684E8] focus:bg-white focus:outline-none"
        />
        {isValid && (
          <span className="pointer-events-none absolute right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#DCE6FF] text-[#101828]">
            <Check className="h-3 w-3" strokeWidth={2.5} />
          </span>
        )}
      </div>
    </div>
  );
}

export function GuardianPhoneField({
  label,
  value,
  onChange,
  helperText,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  helperText: string;
}) {
  return (
    <div>
      <RequiredFieldLabel label={label} />
      <div className="relative flex items-center">
        <Phone
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667085]"
          strokeWidth={1.85}
        />
        <input
          type="tel"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[42px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F2F3F5] pl-10 pr-3.5 text-[12.5px] font-medium text-[#101828] transition-colors focus:border-[#2684E8] focus:bg-white focus:outline-none"
        />
      </div>
      <HelperText text={helperText} />
    </div>
  );
}

export function EditDateField({
  label,
  required = true,
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <RequiredFieldLabel label={label} required={required} />
      <div className="relative flex items-center">
        <Calendar
          className="pointer-events-none absolute left-3 h-4 w-4 text-[#667085]"
          strokeWidth={1.85}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[42px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F2F3F5] pl-9 pr-3 text-[12.5px] font-medium text-[#101828] transition-colors focus:border-[#2684E8] focus:bg-white focus:outline-none"
        />
      </div>
    </div>
  );
}

export function GenderDropdownField({
  label,
  required = true,
  value,
  options,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  options: string[];
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <RequiredFieldLabel label={label} required={required} />
      <div className="relative flex items-center">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[42px] w-full appearance-none rounded-[10px] border border-[#EAECF0] bg-[#F2F3F5] pl-3.5 pr-9 text-[12.5px] font-medium text-[#101828] transition-colors focus:border-[#2684E8] focus:bg-white focus:outline-none"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 h-4 w-4 text-[#667085]"
          strokeWidth={2}
        />
      </div>
    </div>
  );
}

export function AddressTextareaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <RequiredFieldLabel label={label} />
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[10px] border border-[#EAECF0] bg-[#F2F3F5] p-3 text-[12.5px] font-medium leading-relaxed text-[#101828] transition-colors focus:border-[#2684E8] focus:bg-white focus:outline-none"
      />
    </div>
  );
}

export function ExamPrepDropdownField({
  label,
  required = true,
  value,
  options,
  onChange,
  helperText,
}: {
  label: string;
  required?: boolean;
  value: string;
  options: string[];
  onChange: (val: string) => void;
  helperText: string;
}) {
  return (
    <div>
      <RequiredFieldLabel label={label} required={required} />
      <div className="relative flex items-center">
        <BookOpen
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#667085]"
          strokeWidth={1.85}
        />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[42px] w-full appearance-none rounded-[10px] border border-[#EAECF0] bg-[#F2F3F5] pl-10 pr-9 text-[12.5px] font-medium text-[#101828] transition-colors focus:border-[#2684E8] focus:bg-white focus:outline-none"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 h-4 w-4 text-[#667085]"
          strokeWidth={2}
        />
      </div>
      <HelperText text={helperText} />
    </div>
  );
}
