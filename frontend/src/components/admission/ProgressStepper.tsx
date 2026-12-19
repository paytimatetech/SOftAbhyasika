import { Check } from 'lucide-react';

export interface StepDefinition {
  number: number;
  label: string;
}

interface ProgressStepperProps {
  currentStep: number;
  steps: StepDefinition[];
  activeStatusBadge: string;
}

/**
 * Horizontal 4-step registration stepper with numbered circles, progress track, and active badge.
 */
export function ProgressStepper({
  currentStep,
  steps,
  activeStatusBadge,
}: ProgressStepperProps) {
  return (
    <section
      aria-label="Registration Progress"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] md:p-5"
    >
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          STEP {currentStep} OF {steps.length}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B2DDFF] bg-[#EFF8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#175CD3]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2684E8]" />
          {activeStatusBadge}
        </span>
      </div>

      <div className="flex items-start justify-between">
        {steps.map((step, index) => {
          const isActive = step.number === currentStep;
          const isCompleted = step.number < currentStep;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.number} className="flex flex-1 items-start">
              <div className="flex flex-col items-center text-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-[12px] font-semibold tabular-nums transition-colors ${
                    isActive
                      ? 'border-[#101828] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.18)]'
                      : isCompleted
                        ? 'border-[#12B76A] bg-[#12B76A] text-white'
                        : 'border-[#EAECF0] bg-[#F2F4F7] text-[#667085]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : step.number}
                </div>
                <span
                  className={`mt-1.5 text-[11px] font-semibold leading-[14px] ${
                    isActive
                      ? 'text-[#101828]'
                      : isCompleted
                        ? 'text-[#027A48]'
                        : 'text-[#667085]'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {!isLast && (
                <div className="mx-1.5 mt-3.5 h-[2px] flex-1 rounded-full bg-[#EAECF0]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isCompleted ? 'w-full bg-[#12B76A]' : isActive ? 'w-1/2 bg-[#101828]' : 'w-0'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
