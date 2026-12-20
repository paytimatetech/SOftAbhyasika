import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Fingerprint,
  Printer,
  User,
  X,
} from 'lucide-react';
import { BILLING_CYCLES, type BillingCycleId } from '../../data/mockAdmission';
import {
  checkDuplicateStudentPhone,
  fetchAdmissionOptions,
  submitStudentAdmission,
} from '../../services/staffApi';
import { AccordionSection } from './AccordionSection';
import {
  DeskAllocationStep,
  type LiveAdmissionShift,
  type LiveAdmissionZone,
} from './DeskAllocationStep';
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
import {
  type LiveAdmissionPlan,
  MembershipPlanStep,
} from './MembershipPlanStep';
import { ProgressStepper, type StepDefinition } from './ProgressStepper';
import { ReviewAndConfirmStep } from './ReviewAndConfirmStep';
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
  onAdmissionCompleted?: (payload: {
    fullName: string;
    seatCode: string;
    planName: string;
    amountCollected: number;
    paymentMode: 'UPI' | 'Cash' | 'Pending';
  }) => void;
}

/**
 * Full-screen responsive 4-step Student Admission workflow (Steps 1–4 interactive).
 */
export function AddStudentView({
  onBack,
  onClose,
  onProfileClick,
  onReviewExistingProfile,
  onToast,
  onCompleteStep1,
  onAdmissionCompleted,
}: AddStudentViewProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [duplicateMatch, setDuplicateMatch] = useState<{
    name: string;
    studentCode: string;
    phone: string;
    seatCode: string;
    branchName: string;
  } | null>(null);
  const [duplicateIgnored, setDuplicateIgnored] = useState(false);

  // Live backend admission options
  const [plans, setPlans] = useState<LiveAdmissionPlan[]>([]);
  const [shifts, setShifts] = useState<LiveAdmissionShift[]>([]);
  const [zones, setZones] = useState<LiveAdmissionZone[]>([]);
  const [lockerOptions, setLockerOptions] = useState<string[]>([]);
  const [registrationFee, setRegistrationFee] = useState(250);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Core Identity & Contact
  const [fullName, setFullName] = useState('');
  const [primaryCode, setPrimaryCode] = useState('+91');
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [guardianCode, setGuardianCode] = useState('+91');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [email, setEmail] = useState('');

  // Step 1: Personal & Study Profile
  const [dob, setDob] = useState('14/08/2002');
  const [gender, setGender] = useState('Male');
  const [examStream, setExamStream] = useState(EXAM_STREAM_OPTIONS[0]);
  const [address, setAddress] = useState('');

  // Step 1: Desk Context & Joining
  const [joiningDate, setJoiningDate] = useState(
    new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
  );
  const [biometricEnrolled, setBiometricEnrolled] = useState(false);
  const [deskNotes, setDeskNotes] = useState('');

  // Step 2: Membership Plan & Pricing
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [billingCycle, setBillingCycle] = useState<BillingCycleId>('monthly');
  const [includeLocker, setIncludeLocker] = useState(false);
  const [includeRegFee, setIncludeRegFee] = useState(true);
  const [concessionAmount, setConcessionAmount] = useState(0);

  // Step 3: Desk & Shift Allocation
  const [selectedShiftId, setSelectedShiftId] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState<'hall-a' | 'hall-b' | 'silent'>('hall-a');
  const [selectedSeatCode, setSelectedSeatCode] = useState('');
  const [selectedLocker, setSelectedLocker] = useState('');

  // Step 4: Review & Initial Fee Payment
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'Cash' | 'Pending'>('UPI');
  const [paymentRef, setPaymentRef] = useState('');
  const [rulesConfirmed, setRulesConfirmed] = useState(true);

  const [completedReceipt, setCompletedReceipt] = useState<{
    studentId: string;
    receiptId: string;
    amount: number;
    seat: string;
    shift: string;
    plan: string;
    loginEmail?: string | null;
    tempPassword?: string | null;
    supabaseProvisioned?: boolean;
    supabaseMode?: 'admin' | 'signup_email' | 'none';
    supabaseError?: string | null;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const opts = await fetchAdmissionOptions();
        if (cancelled) return;
        const mappedPlans: LiveAdmissionPlan[] = opts.plans.map((p) => ({
          id: p.id,
          name: p.name,
          monthlyRate: p.monthlyRate,
          tag: p.categoryLabel,
          features: p.amenities,
        }));
        const mappedShifts: LiveAdmissionShift[] = opts.shifts.map((s) => ({
          id: s.id,
          name: s.name,
          timing: s.timing,
          availabilityLabel: `Cap ${s.maxCapacity}`,
        }));

        const zoneGroups: LiveAdmissionZone[] = [
          {
            id: 'hall-a',
            label: 'Study Hall A',
            floorText: 'Ground Floor • AC Zone',
            seats: opts.seats
              .filter((s) => s.hallName.toLowerCase().includes('hall a'))
              .map((s) => ({
                id: s.id,
                code: s.code,
                status: s.status,
                tag: s.hasPower ? 'Power Desk' : undefined,
              })),
          },
          {
            id: 'hall-b',
            label: 'Study Hall B',
            floorText: '1st Floor • General Wing',
            seats: opts.seats
              .filter((s) => s.hallName.toLowerCase().includes('hall b'))
              .map((s) => ({
                id: s.id,
                code: s.code,
                status: s.status,
                tag: s.hasPower ? 'Power Desk' : undefined,
              })),
          },
          {
            id: 'silent',
            label: 'Silent Cubicles',
            floorText: '1st Floor • Quiet Corner',
            seats: opts.seats
              .filter((s) => s.hallName.toLowerCase().includes('silent'))
              .map((s) => ({
                id: s.id,
                code: s.code,
                status: s.status,
                tag: 'Silent Desk',
              })),
          },
        ];

        const lkOpts = opts.lockers.map((l) => l.code);
        const firstAvailSeat = opts.seats.find((s) => s.status === 'available');

        setPlans(mappedPlans);
        setShifts(mappedShifts);
        setZones(zoneGroups);
        setLockerOptions(lkOpts);
        setRegistrationFee(opts.registrationFee);
        if (mappedPlans[0]) setSelectedPlanId(mappedPlans[0].id);
        if (mappedShifts[0]) setSelectedShiftId(mappedShifts[0].id);
        if (firstAvailSeat) setSelectedSeatCode(firstAvailSeat.code);
        if (lkOpts[0]) setSelectedLocker(lkOpts[0]);
      } catch (err) {
        if (!cancelled) {
          onToast(err instanceof Error ? err.message : 'Unable to load admission options');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onToast]);

  // Live duplicate phone lookup in PostgreSQL when 10 digits are entered
  useEffect(() => {
    const digits = primaryPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setDuplicateMatch(null);
      setDuplicateIgnored(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const res = await checkDuplicateStudentPhone(digits);
        if (cancelled) return;
        setDuplicateMatch(res.found && res.match ? res.match : null);
      } catch {
        // Ignore silent background duplicate probe failure
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [primaryPhone]);

  const showDuplicateWarning = Boolean(duplicateMatch && !duplicateIgnored);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) ?? plans[0],
    [plans, selectedPlanId],
  );

  const activeBadgeText =
    currentStep === 1
      ? 'Student Details Active'
      : currentStep === 2
        ? 'Membership Plan Active'
        : currentStep === 3
          ? 'Desk Allocation Active'
          : 'Final Review Active';

  const computeNetPayable = () => {
    const cycle = BILLING_CYCLES.find((c) => c.id === billingCycle) ?? BILLING_CYCLES[0];
    const baseTotal = (selectedPlan?.monthlyRate ?? 0) * cycle.months;
    const cycleDiscount = Math.round((baseTotal * cycle.discountPct) / 100);
    const lockerTotal = includeLocker ? 200 * cycle.months : 0;
    const regFee = includeRegFee ? registrationFee : 0;
    return Math.max(0, baseTotal - cycleDiscount + lockerTotal + regFee - concessionAmount);
  };

  const handleContinue = async () => {
    if (!fullName.trim() || primaryPhone.replace(/\D/g, '').length < 10) {
      onToast('Enter student full name and valid 10-digit mobile number');
      return;
    }

    if (currentStep === 1) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      onCompleteStep1({ fullName: fullName.trim(), phone: `${primaryCode} ${primaryPhone}` });
      return;
    }

    if (currentStep < 4) {
      if (currentStep === 3 && !selectedSeatCode) {
        onToast('Select an available study desk to proceed');
        return;
      }
      const next = currentStep + 1;
      setCurrentStep(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      onToast(
        next === 3
          ? 'Plan locked — choose Desk & Shift'
          : 'Desk reserved — verify final review & fee',
      );
      return;
    }

    if (!rulesConfirmed) {
      onToast('Confirm ID verification & library discipline rules before finishing');
      return;
    }
    if (!selectedPlanId || !selectedShiftId || !selectedSeatCode) {
      onToast('Missing plan, shift, or seat selection');
      return;
    }

    const cycle = BILLING_CYCLES.find((c) => c.id === billingCycle) ?? BILLING_CYCLES[0];
    const netAmount = computeNetPayable();

    setSubmitting(true);
    try {
      const created = await submitStudentAdmission({
        fullName: fullName.trim(),
        phone: `${primaryCode}${primaryPhone.replace(/\D/g, '').slice(-10)}`,
        guardianPhone: guardianPhone.trim()
          ? `${guardianCode}${guardianPhone.replace(/\D/g, '')}`
          : undefined,
        email: email.trim() || undefined,
        dateOfBirth: dob,
        gender,
        examGoal: examStream,
        planId: selectedPlanId,
        shiftId: selectedShiftId,
        seatCode: selectedSeatCode,
        lockerCode: includeLocker && selectedLocker ? selectedLocker : undefined,
        billingCycleMonths: cycle.months,
        netAmount,
        paymentMode,
        paymentRef: paymentRef.trim() || undefined,
      });

      setCompletedReceipt({
        studentId: created.studentCode,
        receiptId: created.receiptId,
        amount: created.amount,
        seat: created.seat,
        shift: created.shift,
        plan: created.plan,
        loginEmail: created.loginEmail,
        tempPassword: created.tempPassword,
        supabaseProvisioned: created.supabaseProvisioned,
        supabaseMode: created.supabaseMode,
        supabaseError: created.supabaseError,
      });

      onAdmissionCompleted?.({
        fullName: fullName.trim(),
        seatCode: selectedSeatCode,
        planName: created.plan,
        amountCollected: paymentMode === 'Pending' ? 0 : created.amount,
        paymentMode,
      });

      onToast(`Admission completed for ${fullName.trim()} (${created.studentCode})`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save student admission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleHeaderOrFooterBack = () => {
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    onBack();
  };

  return (
    <div className="flex w-full flex-col pb-[88px] md:pb-[92px]">
      {/* 2. Compact Header */}
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 px-4 py-3 backdrop-blur-md md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={handleHeaderOrFooterBack}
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
                {currentStep === 1
                  ? 'Register a new member'
                  : currentStep === 2
                    ? 'Step 2 • Membership Plan & Pricing'
                    : currentStep === 3
                      ? 'Step 3 • Desk & Shift Allocation'
                      : 'Step 4 • Final Review & Payment'}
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

        {currentStep === 1 ? (
          <>
            {/* 4. Duplicate Record Warning */}
            {showDuplicateWarning && (
              <WarningCard
                match={duplicateMatch}
                onReviewExisting={onReviewExistingProfile}
                onIgnore={() => {
                  setDuplicateIgnored(true);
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
                  <SectionHeader
                    title="Desk Context & Joining"
                    rightText="Immediate Access"
                    rightBadge
                  />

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
                    isUnlocked={false}
                    isExpanded={false}
                    onToggle={() =>
                      onToast('Complete Step 1 or click Continue to Membership')
                    }
                  />
                  <AccordionSection
                    stepNumber={3}
                    title="Step 3 – Desk & Shift"
                    subtitle="Allocate seat and shift."
                    isUnlocked={false}
                    isExpanded={false}
                    onToggle={() =>
                      onToast('Complete Step 2 (Membership Plan) first')
                    }
                  />
                  <AccordionSection
                    stepNumber={4}
                    title="Step 4 – Review"
                    subtitle="Confirm registration details."
                    isUnlocked={false}
                    isExpanded={false}
                    onToggle={() =>
                      onToast('Complete Steps 1–3 before final review')
                    }
                  />
                </section>
              </div>
            </div>
          </>
        ) : currentStep === 2 ? (
          <MembershipPlanStep
            plans={plans}
            registrationFee={registrationFee}
            selectedPlanId={selectedPlanId}
            onSelectPlanId={setSelectedPlanId}
            billingCycle={billingCycle}
            onChangeBillingCycle={setBillingCycle}
            includeLocker={includeLocker}
            onToggleLocker={() => setIncludeLocker((v) => !v)}
            includeRegFee={includeRegFee}
            onToggleRegFee={() => setIncludeRegFee((v) => !v)}
            concessionAmount={concessionAmount}
            onChangeConcession={setConcessionAmount}
            joiningDate={joiningDate}
          />
        ) : currentStep === 3 ? (
          <DeskAllocationStep
            shifts={shifts}
            zones={zones}
            lockerOptions={lockerOptions}
            selectedShiftId={selectedShiftId}
            onSelectShiftId={setSelectedShiftId}
            selectedZoneId={selectedZoneId}
            onSelectZoneId={setSelectedZoneId}
            selectedSeatCode={selectedSeatCode}
            onSelectSeatCode={setSelectedSeatCode}
            includeLocker={includeLocker}
            selectedLocker={selectedLocker}
            onSelectLocker={setSelectedLocker}
            deskNotes={deskNotes}
          />
        ) : (
          <ReviewAndConfirmStep
            plans={plans}
            shifts={shifts}
            zones={zones}
            registrationFee={registrationFee}
            fullName={fullName}
            primaryPhone={primaryPhone}
            email={email}
            examStream={examStream}
            joiningDate={joiningDate}
            biometricEnrolled={biometricEnrolled}
            selectedPlanId={selectedPlanId}
            billingCycle={billingCycle}
            includeLocker={includeLocker}
            includeRegFee={includeRegFee}
            concessionAmount={concessionAmount}
            selectedShiftId={selectedShiftId}
            selectedZoneId={selectedZoneId}
            selectedSeatCode={selectedSeatCode}
            selectedLocker={selectedLocker}
            paymentMode={paymentMode}
            onChangePaymentMode={setPaymentMode}
            paymentRef={paymentRef}
            onChangePaymentRef={setPaymentRef}
            rulesConfirmed={rulesConfirmed}
            onToggleRulesConfirmed={() => setRulesConfirmed((v) => !v)}
            onEditStep={(step) => setCurrentStep(step)}
          />
        )}
      </main>

      {/* 9. Fixed Bottom Action Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#EAECF0] bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md shadow-[0_-4px_16px_rgba(16,24,40,0.06)] md:left-[228px] md:px-6 lg:left-[256px] lg:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <SecondaryButton
            onClick={currentStep > 1 ? handleHeaderOrFooterBack : onClose}
            className="flex-1 md:flex-none md:min-w-[130px]"
          >
            {currentStep > 1 ? 'Back' : 'Cancel'}
          </SecondaryButton>

          <PrimaryButton
            onClick={() => {
              if (!submitting) void handleContinue();
            }}
            className="flex-[2.2] md:flex-none md:min-w-[240px]"
          >
            <span>
              {submitting
                ? 'Saving Admission...'
                : currentStep === 1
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

      {/* Admission Completed & Digital Pass Modal */}
      {completedReceipt && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-2xl sm:rounded-[18px]">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF5EF] text-[#12B76A]">
                <BadgeCheck className="h-6 w-6" strokeWidth={2} />
              </div>
              <h3 className="mt-3 text-[17px] font-semibold text-[#101828]">
                Admission Confirmed!
              </h3>
              <p className="mt-0.5 text-[12px] text-[#667085]">
                {fullName} registered as {completedReceipt.studentId}
              </p>
            </div>

            <div className="mt-4 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px]">
              <div className="flex justify-between">
                <span className="text-[#667085]">Assigned Desk</span>
                <span className="font-semibold text-[#101828]">{completedReceipt.seat}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Shift</span>
                <span className="font-semibold text-[#101828]">{completedReceipt.shift}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#667085]">Plan</span>
                <span className="font-semibold text-[#101828]">{completedReceipt.plan}</span>
              </div>
              <div className="flex justify-between border-t border-[#EAECF0] pt-2">
                <span className="font-semibold text-[#101828]">
                  {paymentMode === 'Pending' ? 'Invoice Issued' : 'Amount Collected'}
                </span>
                <span className="font-bold text-[#12B76A]">
                  ₹{completedReceipt.amount.toLocaleString('en-IN')} ({completedReceipt.receiptId})
                </span>
              </div>
            </div>

            {completedReceipt.supabaseProvisioned && completedReceipt.loginEmail ? (
              <div className="mt-3 rounded-[12px] border border-[#B2DDFF] bg-[#EFF8FF] p-3 text-[11.5px] text-[#175CD3]">
                <p className="font-semibold text-[#101828]">Student Portal Login Created</p>
                <p className="mt-1">
                  Email: <strong className="select-all">{completedReceipt.loginEmail}</strong>
                </p>
                {completedReceipt.tempPassword && (
                  <p className="mt-0.5">
                    Temp Password:{' '}
                    <strong className="select-all">{completedReceipt.tempPassword}</strong>
                  </p>
                )}
                {completedReceipt.supabaseMode === 'signup_email' && (
                  <p className="mt-1 text-[#1849A9]">
                    Verification email sent — student must click the email link once before logging in.
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-3 rounded-[12px] border border-[#FEC84B] bg-[#FFFAEB] p-3 text-[11.5px] text-[#93370D]">
                <p className="font-semibold">Student Login Not Activated</p>
                <p className="mt-0.5">
                  {completedReceipt.supabaseError ||
                    'Add a valid student email address so the student can log in to the Student Portal.'}
                </p>
              </div>
            )}

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onToast(`POS Receipt ${completedReceipt.receiptId} sent to WhatsApp & Printer`);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#101828]"
              >
                <Printer className="h-4 w-4" />
                <span>Print Pass</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompletedReceipt(null);
                  onClose();
                }}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
