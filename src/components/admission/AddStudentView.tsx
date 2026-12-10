import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Fingerprint,
  User,
  X,
} from 'lucide-react';
import { AccordionSection } from './AccordionSection';
import {
  DatePickerField,
  DropdownSelect,
  EmailInput,
  MultilineTextArea,
  PhoneInput,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  SegmentedGenderSelector,
  TextInput,
  ValidationBadge,
} from './FormElements';
import { ProgressStepper, type StepDefinition } from './ProgressStepper';
import { WarningCard } from './WarningCard';

const ADMISSION_STEPS: StepDefinition[] = [
  { number: 1, label: 'Personal' },
  { number: 2, label: 'Plan' },
  { number: 3, label: 'Desk' },
  { number: 4, label: 'Review' },
];

const EXAM_STREAM_OPTIONS = [
  'UPSC Civil Services / MPSC',
  'NEET / Medical Entrance',
  'JEE / Engineering',
  'CA / CS / Banking Exams',
  'GATE / Postgraduate Study',
];

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'N/A'];

interface AddStudentViewProps {
  onBack: () => void;
  onClose: () => void;
  onProfileClick: () => void;
  onReviewExistingProfile: () => void;
  onToast: (message: string) => void;
  onCompleteStep1: (studentSummary: { fullName: string; phone: string }) => void;
}

/**
 * Full-screen responsive 4-step Student Admission workflow (Step 1 active by default).
 */
export function AddStudentView({
  onBack,
  onClose,
  onProfileClick,
  onReviewExistingProfile,
  onToast,
  onCompleteStep1,
}: AddStudentViewProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(true);

  // Core Identity & Contact
  const [fullName, setFullName] = useState('Aditya Vikram Shinde');
  const [primaryCode, setPrimaryCode] = useState('+91');
  const [primaryPhone, setPrimaryPhone] = useState('9820412910');
  const [guardianCode, setGuardianCode] = useState('+91');
  const [guardianPhone, setGuardianPhone] = useState('91422088761');
  const [email, setEmail] = useState('aditya.shinde@gmail.com');

  // Personal & Study Profile
  const [dob, setDob] = useState('14/08/2002');
  const [gender, setGender] = useState('Male');
  const [examStream, setExamStream] = useState(EXAM_STREAM_OPTIONS[0]);
  const [address, setAddress] = useState('Flat 402, Shree Heights, Karve Road, Pune - 411038');

  // Desk Context & Joining
  const [joiningDate, setJoiningDate] = useState('25 Oct 2026');
  const [biometricEnrolled, setBiometricEnrolled] = useState(false);
  const [deskNotes, setDeskNotes] = useState(
    'Silent zone corner preferred. Morning 6 AM availability.',
  );

  // Accordion & Step 2/3 state for interactive testing
  const [expandedAccordion, setExpandedAccordion] = useState<number | null>(null);
  const [selectedPlan, setSelectedPlan] = useState('Reserved Desk Monthly AC (₹2,200/mo)');
  const [selectedSeat, setSelectedSeat] = useState('Seat B-07 • Morning Shift (06:00 – 12:00)');

  const activeBadgeText =
    currentStep === 1
      ? 'Student Details Active'
      : currentStep === 2
        ? 'Membership Plan Active'
        : currentStep === 3
          ? 'Desk Allocation Active'
          : 'Final Review Active';

  const handleContinue = () => {
    if (!fullName.trim() || !primaryPhone.trim()) {
      onToast('Please complete required Core Identity fields');
      return;
    }

    if (currentStep === 1) {
      setCurrentStep(2);
      setExpandedAccordion(2);
      onCompleteStep1({ fullName, phone: `${primaryCode} ${primaryPhone}` });
      return;
    }

    if (currentStep < 4) {
      const next = currentStep + 1;
      setCurrentStep(next);
      setExpandedAccordion(next);
      onToast(`Moved to Step ${next} of 4`);
      return;
    }

    onToast(`Admission registered for ${fullName}`);
    onClose();
  };

  return (
    <div className="flex w-full flex-col pb-[88px] md:pb-[92px]">
      {/* 2. Compact Header */}
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA]"
            >
              <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-[17px] font-semibold leading-[22px] tracking-[-0.015em] text-[#101828] md:text-[19px]">
                Add Student
              </h1>
              <p className="truncate text-[12px] leading-[16px] text-[#667085]">
                Register a new member
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Staff profile"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admission form"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA]"
            >
              <X className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:space-y-5 md:px-6 md:pt-6 lg:px-8">
        {/* 3. Registration Progress Indicator */}
        <ProgressStepper
          currentStep={currentStep}
          steps={ADMISSION_STEPS}
          activeStatusBadge={activeBadgeText}
        />

        {/* 4. Duplicate Record Warning */}
        {showDuplicateWarning && (
          <WarningCard
            onReviewExisting={onReviewExistingProfile}
            onIgnore={() => {
              setShowDuplicateWarning(false);
              onToast('Duplicate check acknowledged — continuing registration');
            }}
          />
        )}

        {/* Responsive Form Layout: 1-column Mobile/Tablet, 2-column Laptop/Desktop */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: Core Identity + Personal & Study Profile */}
          <div className="space-y-4 lg:col-span-7 lg:space-y-5">
            {/* 5. Section: Core Identity & Contact */}
            <section
              aria-label="Core Identity and Contact"
              className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5"
            >
              <SectionHeader title="Core Identity & Contact" rightText="Required (*)" />

              <div className="mt-4 space-y-3.5">
                <TextInput
                  label="Full Name"
                  required
                  value={fullName}
                  onChange={setFullName}
                  validationLabel={fullName.trim().length > 3 ? 'Verified' : undefined}
                  isValid={fullName.trim().length > 3}
                  helperText="Matches Govt. Identity Proof (Formatting)."
                />

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <PhoneInput
                    label="Primary Mobile Number"
                    required
                    countryCode={primaryCode}
                    onCountryCodeChange={setPrimaryCode}
                    number={primaryPhone}
                    onNumberChange={setPrimaryPhone}
                    validationLabel={primaryPhone.length >= 10 ? 'Digi-verified' : undefined}
                    isValid={primaryPhone.length >= 10}
                    helperText="Used as AMS Master Passcode ID & Attendance Key."
                  />

                  <PhoneInput
                    label="Guardian / Emergency Phone"
                    optionalTag
                    countryCode={guardianCode}
                    onCountryCodeChange={setGuardianCode}
                    number={guardianPhone}
                    onNumberChange={setGuardianPhone}
                    helperText="For emergency notifications, late alerts, and billing SMS."
                  />
                </div>

                <EmailInput
                  label="Email Address"
                  value={email}
                  onChange={setEmail}
                  isValid={email.includes('@') && email.includes('.')}
                  helperText="Digital fee invoices, shift confirmations & test portal."
                />
              </div>
            </section>

            {/* 6. Section: Personal & Study Profile */}
            <section
              aria-label="Personal and Study Profile"
              className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5"
            >
              <SectionHeader title="Personal & Study Profile" rightText="Academic Details" />

              <div className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <DatePickerField
                    label="Date of Birth"
                    value={dob}
                    onChange={setDob}
                    rightChip="Age: 24 Yrs."
                  />

                  <SegmentedGenderSelector
                    value={gender}
                    options={GENDER_OPTIONS}
                    onChange={setGender}
                  />
                </div>

                <DropdownSelect
                  label="Exam Preparation Stream"
                  value={examStream}
                  options={EXAM_STREAM_OPTIONS}
                  onChange={setExamStream}
                  helperText="Recommended for seat zoning."
                />

                <MultilineTextArea
                  label="Residential / Hostel Address"
                  value={address}
                  onChange={setAddress}
                  withLocationIcon
                  rows={2}
                />
              </div>
            </section>
          </div>

          {/* Right Column: Desk Context & Joining + Remaining Steps Accordions */}
          <div className="space-y-4 lg:col-span-5 lg:space-y-5">
            {/* 7. Section: Desk Context & Joining */}
            <section
              aria-label="Desk Context and Joining"
              className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5"
            >
              <SectionHeader title="Desk Context & Joining" rightText="Immediate Access" rightBadge />

              <div className="mt-4 space-y-4">
                <DatePickerField
                  label="Effective Joining Date"
                  value={joiningDate}
                  onChange={setJoiningDate}
                  rightChip="Batch 2026-04"
                  rightChipTone="blue"
                />

                {/* Dedicated Biometric Fingerprint Enrollment Card */}
                <div
                  className={`rounded-[12px] border p-3.5 transition-colors ${
                    biometricEnrolled
                      ? 'border-[#A6F4C5] bg-[#ECFDF3]'
                      : 'border-[#FEDF89] bg-[#FFFAEB]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                          biometricEnrolled
                            ? 'bg-[#D1FADF] text-[#027A48]'
                            : 'bg-[#FEF0C7] text-[#B54708]'
                        }`}
                      >
                        {biometricEnrolled ? (
                          <CheckCircle2 className="h-5 w-5" strokeWidth={1.9} />
                        ) : (
                          <Fingerprint className="h-5 w-5" strokeWidth={1.9} />
                        )}
                      </span>

                      <div>
                        <h4 className="text-[13px] font-semibold leading-[18px] text-[#101828]">
                          Biometric Fingerprint Enrollment
                        </h4>
                        <p
                          className={`mt-0.5 text-[11.5px] font-medium leading-[15px] ${
                            biometricEnrolled ? 'text-[#027A48]' : 'text-[#B54708]'
                          }`}
                        >
                          {biometricEnrolled
                            ? 'Enrolled • Template #BIO-409 synced'
                            : 'Pending scan on Reader #3 (Desk Front)'}
                        </p>
                      </div>
                    </div>

                    <ValidationBadge
                      label={biometricEnrolled ? 'Ready' : 'Pending'}
                      tone={biometricEnrolled ? 'success' : 'warning'}
                      showCheck={biometricEnrolled}
                    />
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setBiometricEnrolled((prev) => !prev);
                        onToast(
                          !biometricEnrolled
                            ? 'Fingerprint captured on Reader #3'
                            : 'Biometric scan reset',
                        );
                      }}
                      className={`rounded-[8px] px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                        biometricEnrolled
                          ? 'border border-[#A6F4C5] bg-white text-[#027A48] hover:bg-[#F2F4F7]'
                          : 'bg-[#101828] text-white hover:bg-[#1D2939]'
                      }`}
                    >
                      {biometricEnrolled ? 'Re-scan' : 'Scan Now'}
                    </button>
                  </div>
                </div>

                <MultilineTextArea
                  label="Desk Notes / Reader Preference"
                  rightLabel="Staff Internal Only"
                  value={deskNotes}
                  onChange={setDeskNotes}
                  placeholder="Silent zone corner preferred. Morning 6 AM availability."
                  rows={3}
                />
              </div>
            </section>

            {/* 8. Remaining Admission Steps (Collapsed Accordions) */}
            <section aria-label="Remaining Admission Steps" className="space-y-2.5">
              <AccordionSection
                stepNumber={2}
                title="Step 2 – Membership Plan"
                subtitle="Select membership and pricing."
                isUnlocked={currentStep >= 2}
                isExpanded={expandedAccordion === 2}
                onToggle={() => {
                  if (currentStep < 2) {
                    onToast('Complete Step 1 (Personal) to unlock Membership Plan');
                    return;
                  }
                  setExpandedAccordion((prev) => (prev === 2 ? null : 2));
                }}
              >
                <DropdownSelect
                  label="Select Membership Plan"
                  value={selectedPlan}
                  options={[
                    'Reserved Desk Monthly AC (₹2,200/mo)',
                    'Dedicated Hall Pass (₹1,800/mo)',
                    'Standard Reading Desk (₹1,400/mo)',
                  ]}
                  onChange={setSelectedPlan}
                />
              </AccordionSection>

              <AccordionSection
                stepNumber={3}
                title="Step 3 – Desk & Shift"
                subtitle="Allocate seat and shift."
                isUnlocked={currentStep >= 3}
                isExpanded={expandedAccordion === 3}
                onToggle={() => {
                  if (currentStep < 3) {
                    onToast('Complete Step 2 (Membership Plan) to unlock Desk & Shift');
                    return;
                  }
                  setExpandedAccordion((prev) => (prev === 3 ? null : 3));
                }}
              >
                <DropdownSelect
                  label="Allocate Seat & Shift"
                  value={selectedSeat}
                  options={[
                    'Seat B-07 • Morning Shift (06:00 – 12:00)',
                    'Seat A-15 • Full Day Shift (07:00 – 22:00)',
                    'Seat C-04 • Evening Shift (14:00 – 20:00)',
                  ]}
                  onChange={setSelectedSeat}
                />
              </AccordionSection>

              <AccordionSection
                stepNumber={4}
                title="Step 4 – Review"
                subtitle="Confirm registration details."
                isUnlocked={currentStep >= 4}
                isExpanded={expandedAccordion === 4}
                onToggle={() => {
                  if (currentStep < 4) {
                    onToast('Complete Steps 1–3 before final review');
                    return;
                  }
                  setExpandedAccordion((prev) => (prev === 4 ? null : 4));
                }}
              >
                <div className="space-y-1.5 text-[12px] text-[#475467]">
                  <div className="flex justify-between">
                    <span>Student</span>
                    <span className="font-semibold text-[#101828]">{fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Plan</span>
                    <span className="font-semibold text-[#101828]">{selectedPlan}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Allocation</span>
                    <span className="font-semibold text-[#101828]">{selectedSeat}</span>
                  </div>
                </div>
              </AccordionSection>
            </section>
          </div>
        </div>
      </main>

      {/* 9. Fixed Bottom Action Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#EAECF0] bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md shadow-[0_-4px_16px_rgba(16,24,40,0.06)] md:left-[228px] md:px-6 lg:left-[256px] lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <SecondaryButton onClick={onClose} className="flex-1 md:flex-none md:min-w-[130px]">
            Cancel
          </SecondaryButton>

          <PrimaryButton
            onClick={handleContinue}
            className="flex-[2.2] md:flex-none md:min-w-[240px]"
          >
            <span>
              {currentStep === 1
                ? 'Continue to Membership'
                : currentStep === 2
                  ? 'Continue to Desk & Shift'
                  : currentStep === 3
                    ? 'Continue to Review'
                    : 'Confirm & Complete Admission'}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} />
          </PrimaryButton>
        </div>
      </footer>
    </div>
  );
}
