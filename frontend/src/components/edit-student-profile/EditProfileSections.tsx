import {
  Check,
  CheckCircle2,
  GraduationCap,
  IdCard,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { EditStudentProfileFormState } from '../../types/dashboard';
import {
  AddressTextareaField,
  EditDateField,
  EditTextInput,
  ExamPrepDropdownField,
  GenderDropdownField,
  GuardianPhoneField,
  ReadOnlyPhoneField,
  VerifiedEmailField,
} from './EditFormControls';

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say'];

const EXAM_FOCUS_OPTIONS = [
  'UPSC Civil Services (IAS/IPS)',
  'MPSC State Services',
  'NEET / Medical Entrance',
  'JEE / Engineering',
  'CA / CS / Banking Exams',
];

interface PersonalDetailsCardProps {
  form: EditStudentProfileFormState;
  onUpdateField: <K extends keyof EditStudentProfileFormState>(
    key: K,
    val: EditStudentProfileFormState[K],
  ) => void;
}

/**
 * Large white Personal Details card with Contact icon, required indicators, OTP-locked phone, and verified email.
 */
export function PersonalDetailsCard({
  form,
  onUpdateField,
}: PersonalDetailsCardProps) {
  return (
    <section
      aria-label="Personal Details"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-start gap-2.5 border-b border-[#EAECF0] pb-3.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#F2F4F7] text-[#101828]">
          <IdCard className="h-4 w-4" strokeWidth={1.85} />
        </span>
        <div>
          <h2 className="text-[13.5px] font-semibold text-[#101828]">Personal Details</h2>
          <p className="mt-0.5 text-[11px] text-[#667085]">
            Update your personal and contact information.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3.5">
        <EditTextInput
          label="Full Name"
          required
          value={form.fullName}
          onChange={(v) => onUpdateField('fullName', v)}
        />

        <ReadOnlyPhoneField
          label="Phone Number (Registered Login)"
          value={form.registeredPhone}
          helperText="Contact front desk reception to change your registered mobile number."
        />

        <VerifiedEmailField
          label="Email Address"
          required
          value={form.email}
          onChange={(v) => onUpdateField('email', v)}
        />

        <GuardianPhoneField
          label="Alternate / Guardian Phone"
          value={form.guardianPhone}
          onChange={(v) => onUpdateField('guardianPhone', v)}
          helperText="Used for emergency notifications or branch communications."
        />

        <div className="grid grid-cols-2 gap-3">
          <EditDateField
            label="Date of Birth"
            required
            value={form.dob}
            onChange={(v) => onUpdateField('dob', v)}
          />

          <GenderDropdownField
            label="Gender"
            required
            value={form.gender}
            options={GENDER_OPTIONS}
            onChange={(v) => onUpdateField('gender', v)}
          />
        </div>

        <AddressTextareaField
          label="Permanent / Current Address"
          value={form.address}
          onChange={(v) => onUpdateField('address', v)}
        />
      </div>
    </section>
  );
}

/**
 * Academic & Exam Focus white card below Personal Details.
 */
export function AcademicFocusCard({
  examFocus,
  onChangeExamFocus,
}: {
  examFocus: string;
  onChangeExamFocus: (val: string) => void;
}) {
  return (
    <section
      aria-label="Academic and Exam Focus"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-start gap-2.5 border-b border-[#EAECF0] pb-3.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#F2F4F7] text-[#101828]">
          <GraduationCap className="h-4 w-4" strokeWidth={1.85} />
        </span>
        <div>
          <h2 className="text-[13.5px] font-semibold text-[#101828]">
            Academic &amp; Exam Focus
          </h2>
          <p className="mt-0.5 text-[11px] text-[#667085]">
            Helps study hall managers curate peer groups.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <ExamPrepDropdownField
          label="Target Exam Preparation"
          required
          value={examFocus}
          options={EXAM_FOCUS_OPTIONS}
          onChange={onChangeExamFocus}
          helperText="Allocates you to designated quiet study corridors matching syllabus schedule."
        />
      </div>
    </section>
  );
}

/**
 * Light-grey informational notice explaining desk, seat, and shift protection.
 */
export function DeskAllocationNoticeCard() {
  return (
    <section
      aria-label="Desk Allocations and Shift Protection"
      className="rounded-[15px] border border-[#EAECF0] bg-[#F2F4F7] p-4"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCE6FF] text-[#101828]">
          <ShieldCheck className="h-4.5 w-4.5" strokeWidth={1.9} />
        </span>

        <div>
          <h3 className="text-[13px] font-semibold text-[#101828]">
            Desk Allocations &amp; Shift Protection
          </h3>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#475467]">
            Membership, assigned seat (<strong className="font-bold text-[#101828]">A-24</strong>),
            morning shift, and branch details are managed through library desk operations. To
            request desk or shift transfers, use the Requests tab.
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Dark navy floating success toast positioned cleanly above the bottom action bar.
 */
export function EditProfileSuccessToast({
  isVisible,
  onClose,
}: {
  isVisible: boolean;
  onClose: () => void;
}) {
  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed bottom-[76px] left-0 right-0 z-40 px-4 md:left-[228px] md:px-6 lg:left-[256px] lg:px-8">
      <div className="pointer-events-auto mx-auto flex max-w-[1440px] items-center justify-between gap-2.5 rounded-[14px] bg-[#101828] px-3.5 py-2.5 text-white shadow-[0_10px_24px_rgba(16,24,40,0.28)]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#12B76A] text-white">
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
          <span className="truncate text-[12px] font-medium">
            Profile updated successfully • All changes saved.
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-full p-1 text-[#98A2B3] transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

/**
 * Fixed bottom action bar with Cancel (35%) and Save Changes (65%) pill buttons.
 */
export function EditProfileBottomBar({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#EAECF0] bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md shadow-[0_-4px_16px_rgba(16,24,40,0.06)] md:left-[228px] md:px-6 lg:left-[256px] lg:px-8">
      <div className="mx-auto flex max-w-[1440px] items-center gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="h-[44px] w-[35%] rounded-full border border-[#EAECF0] bg-white text-[12.5px] font-semibold text-[#101828] transition-colors hover:bg-[#F7F8FA] md:w-auto md:min-w-[140px] md:px-6"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={onSave}
          className="inline-flex h-[44px] w-[65%] items-center justify-center gap-2 rounded-full bg-[#101828] px-5 text-[12.5px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)] transition-colors hover:bg-[#1D2939] md:flex-1 md:max-w-[320px]"
        >
          <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
          <span>Save Changes</span>
        </button>
      </div>
    </footer>
  );
}
