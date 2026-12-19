import { Calendar, CheckCircle2, ChevronDown, Mail, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';

interface ValidationBadgeProps {
  label: string;
  tone?: 'success' | 'warning' | 'neutral';
  showCheck?: boolean;
}

/**
 * Compact validation pill used next to field labels or inside status strips.
 */
export function ValidationBadge({
  label,
  tone = 'success',
  showCheck = true,
}: ValidationBadgeProps) {
  const styles =
    tone === 'success'
      ? 'border-[#A6F4C5] bg-[#ECFDF3] text-[#027A48]'
      : tone === 'warning'
        ? 'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]'
        : 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold leading-[14px] ${styles}`}
    >
      {showCheck && tone === 'success' && (
        <CheckCircle2 className="h-3 w-3 shrink-0 text-[#12B76A]" strokeWidth={2} />
      )}
      <span>{label}</span>
    </span>
  );
}

interface SectionHeaderProps {
  title: string;
  rightText?: string;
  rightBadge?: boolean;
}

/**
 * Reusable section title bar for admission form cards.
 */
export function SectionHeader({ title, rightText, rightBadge = false }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-[#F2F4F7] pb-3">
      <h3 className="text-[14.5px] font-semibold leading-[20px] text-[#101828] md:text-[15.5px]">
        {title}
      </h3>
      {rightText &&
        (rightBadge ? (
          <span className="rounded-full border border-[#B2DDFF] bg-[#EFF8FF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#175CD3]">
            {rightText}
          </span>
        ) : (
          <span className="text-[11px] font-medium text-[#667085]">{rightText}</span>
        ))}
    </div>
  );
}

interface TextInputProps {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helperText?: string;
  validationLabel?: string;
  isValid?: boolean;
}

/**
 * Standard 40px light-grey text input with optional verification badge and helper caption.
 */
export function TextInput({
  label,
  required = false,
  value,
  onChange,
  placeholder,
  helperText,
  validationLabel,
  isValid = false,
}: TextInputProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[12px] font-medium text-[#344054]">
          {label}
          {required && <span className="ml-0.5 text-[#F04438]">*</span>}
        </label>
        {validationLabel && <ValidationBadge label={validationLabel} tone="success" />}
      </div>

      <div className="relative flex items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 pr-9 text-[13px] font-medium text-[#101828] placeholder:text-[#98A2B3] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
        />
        {isValid && (
          <CheckCircle2
            className="pointer-events-none absolute right-3 h-4 w-4 text-[#12B76A]"
            strokeWidth={2}
          />
        )}
      </div>

      {helperText && <p className="mt-1 text-[10.5px] leading-[14px] text-[#667085]">{helperText}</p>}
    </div>
  );
}

interface PhoneInputProps {
  label: string;
  required?: boolean;
  optionalTag?: boolean;
  countryCode: string;
  onCountryCodeChange: (code: string) => void;
  number: string;
  onNumberChange: (val: string) => void;
  helperText?: string;
  validationLabel?: string;
  isValid?: boolean;
}

/**
 * 40px phone input combining a country code selector and number field.
 */
export function PhoneInput({
  label,
  required = false,
  optionalTag = false,
  countryCode,
  onCountryCodeChange,
  number,
  onNumberChange,
  helperText,
  validationLabel,
  isValid = false,
}: PhoneInputProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[12px] font-medium text-[#344054]">
          {label}
          {required && <span className="ml-0.5 text-[#F04438]">*</span>}
          {optionalTag && <span className="ml-1.5 text-[11px] font-normal text-[#98A2B3]">(Optional)</span>}
        </label>
        {validationLabel && <ValidationBadge label={validationLabel} tone="success" />}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative shrink-0">
          <select
            aria-label={`${label} country code`}
            value={countryCode}
            onChange={(e) => onCountryCodeChange(e.target.value)}
            className="h-[40px] appearance-none rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] pl-2.5 pr-6 text-[13px] font-semibold tabular-nums text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
          >
            <option value="+91">+91</option>
            <option value="+1">+1</option>
            <option value="+44">+44</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667085]"
            strokeWidth={1.85}
          />
        </div>

        <div className="relative flex flex-1 items-center">
          <input
            type="tel"
            value={number}
            onChange={(e) => onNumberChange(e.target.value)}
            className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 pr-9 text-[13px] font-medium tabular-nums text-[#101828] placeholder:text-[#98A2B3] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
          />
          {isValid && (
            <CheckCircle2
              className="pointer-events-none absolute right-3 h-4 w-4 text-[#12B76A]"
              strokeWidth={2}
            />
          )}
        </div>
      </div>

      {helperText && <p className="mt-1 text-[10.5px] leading-[14px] text-[#667085]">{helperText}</p>}
    </div>
  );
}

interface EmailInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
  isValid?: boolean;
}

/**
 * 40px email field with left mail icon and right green verification indicator.
 */
export function EmailInput({
  label,
  value,
  onChange,
  helperText,
  isValid = false,
}: EmailInputProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[12px] font-medium text-[#344054]">
          {label}
          <span className="ml-1.5 text-[11px] font-normal text-[#98A2B3]">(Optional)</span>
        </label>
        {isValid && <ValidationBadge label="Verified" tone="success" />}
      </div>

      <div className="relative flex items-center">
        <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-[#667085]" strokeWidth={1.75} />
        <input
          type="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] pl-9 pr-9 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
        />
        {isValid && (
          <CheckCircle2
            className="pointer-events-none absolute right-3 h-4 w-4 text-[#12B76A]"
            strokeWidth={2}
          />
        )}
      </div>

      {helperText && <p className="mt-1 text-[10.5px] leading-[14px] text-[#667085]">{helperText}</p>}
    </div>
  );
}

interface DatePickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rightChip?: string;
  rightChipTone?: 'neutral' | 'blue';
}

/**
 * 40px date input field with calendar icon and right-aligned status/age chip.
 */
export function DatePickerField({
  label,
  value,
  onChange,
  rightChip,
  rightChipTone = 'neutral',
}: DatePickerFieldProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[12px] font-medium text-[#344054]">{label}</label>
        {rightChip && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[10.5px] font-semibold tabular-nums ${
              rightChipTone === 'blue'
                ? 'border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]'
                : 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]'
            }`}
          >
            {rightChip}
          </span>
        )}
      </div>

      <div className="relative flex items-center">
        <Calendar
          className="pointer-events-none absolute left-3 h-4 w-4 text-[#667085]"
          strokeWidth={1.75}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] pl-9 pr-3 text-[13px] font-medium tabular-nums text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
        />
      </div>
    </div>
  );
}

interface DropdownSelectProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  helperText?: string;
}

/**
 * 40px dropdown select field with outline chevron icon.
 */
export function DropdownSelect({
  label,
  value,
  options,
  onChange,
  helperText,
}: DropdownSelectProps) {
  return (
    <div>
      <label className="mb-1.5 block text-[12px] font-medium text-[#344054]">{label}</label>

      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[40px] w-full appearance-none rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 pr-9 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
          strokeWidth={1.85}
        />
      </div>

      {helperText && <p className="mt-1 text-[10.5px] leading-[14px] text-[#667085]">{helperText}</p>}
    </div>
  );
}

interface SegmentedGenderSelectorProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

/**
 * Segmented four-option gender selector with dark navy active pill.
 */
export function SegmentedGenderSelector({
  value,
  options,
  onChange,
}: SegmentedGenderSelectorProps) {
  return (
    <div>
      <label className="mb-1.5 block text-[12px] font-medium text-[#344054]">Gender</label>
      <div className="grid grid-cols-4 gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] p-1">
        {options.map((option) => {
          const isSelected = value === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={`h-[32px] rounded-[7px] text-[12px] font-semibold transition-all ${
                isSelected
                  ? 'bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.16)]'
                  : 'text-[#475467] hover:bg-white/60 hover:text-[#101828]'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface MultilineTextAreaProps {
  label: string;
  rightLabel?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  withLocationIcon?: boolean;
  rows?: number;
}

/**
 * Reusable multiline text area with optional location pin icon or right-side internal label.
 */
export function MultilineTextArea({
  label,
  rightLabel,
  value,
  onChange,
  placeholder,
  withLocationIcon = false,
  rows = 3,
}: MultilineTextAreaProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="text-[12px] font-medium text-[#344054]">{label}</label>
        {rightLabel && <span className="text-[10.5px] font-medium text-[#667085]">{rightLabel}</span>}
      </div>

      <div className="relative">
        {withLocationIcon && (
          <MapPin
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#667085]"
            strokeWidth={1.75}
          />
        )}
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full resize-none rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 pr-3 text-[13px] font-medium leading-[19px] text-[#101828] placeholder:text-[#98A2B3] focus:border-[#2684E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2684E8]/15 ${
            withLocationIcon ? 'pl-9' : 'pl-3'
          }`}
        />
      </div>
    </div>
  );
}

interface ActionBtnProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

/**
 * Dark navy primary form button.
 */
export function PrimaryButton({ children, onClick, className = '' }: ActionBtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#101828] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)] transition-colors hover:bg-[#1D2939] active:scale-[0.99] ${className}`}
    >
      {children}
    </button>
  );
}

/**
 * Light-grey secondary form button.
 */
export function SecondaryButton({ children, onClick, className = '' }: ActionBtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-4 py-2.5 text-[13px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0] active:scale-[0.99] ${className}`}
    >
      {children}
    </button>
  );
}
