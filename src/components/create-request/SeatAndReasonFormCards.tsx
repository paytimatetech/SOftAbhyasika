import {
  AlertCircle,
  CheckCircle2,
  Info,
  LayoutGrid,
  Lock,
  MapPin,
} from 'lucide-react';
import { REQUEST_TYPE_OPTIONS } from '../../data/mockCreateRequest';
import type { StudentRequestTypeId } from '../../types/dashboard';

export function SeatChangeDetailsSection({
  selectedType,
}: {
  selectedType: StudentRequestTypeId;
}) {
  const meta =
    REQUEST_TYPE_OPTIONS.find((o) => o.id === selectedType) ??
    REQUEST_TYPE_OPTIONS[2];

  return (
    <section aria-label="Request Details Context" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D9F000] ring-2 ring-[#D9F000]/30" />
          <h3 className="text-[13.5px] font-semibold text-[#101828]">
            {meta.sectionTitle}
          </h3>
        </div>

        <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#667085]">
          {meta.categoryBadge}
        </span>
      </div>

      {/* Current Seat Information Card */}
      <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[#F2F4F7] text-[#101828]">
            <LayoutGrid className="h-4.5 w-4.5" strokeWidth={1.85} />
          </span>

          <div className="min-w-0">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
              CURRENT SEAT
            </p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
              <span className="text-[16px] font-bold text-[#101828]">A-24</span>
              <span className="text-[10.5px] text-[#667085]">
                Study Hall A • Morning Shift
              </span>
            </div>
          </div>
        </div>

        <span
          title="Current seat is locked"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]"
        >
          <Lock className="h-3.5 w-3.5" strokeWidth={1.9} />
        </span>
      </div>
    </section>
  );
}

interface DesiredSeatCardProps {
  desiredSeatLabel: string;
  onOpenMatrix: () => void;
}

/**
 * Desired Seat selector card with MapPin icon and dark-navy Matrix picker button.
 */
export function DesiredSeatCard({
  desiredSeatLabel,
  onOpenMatrix,
}: DesiredSeatCardProps) {
  return (
    <section
      aria-label="Desired Seat Selection"
      className="rounded-[15px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#101828]">
          DESIRED SEAT <span className="text-[#F04438]">*</span>
        </label>
        <span className="text-[10px] font-medium text-[#667085]">Step 1 of 2</span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[12px] border border-[#EAECF0] bg-[#F2F4F7] p-1.5 pl-3">
        <div className="flex min-w-0 items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-[#667085]" strokeWidth={1.9} />
          <span className="truncate text-[12px] font-semibold text-[#101828]">
            {desiredSeatLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenMatrix}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[9px] bg-[#101828] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
        >
          <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span>Matrix</span>
        </button>
      </div>

      <p className="mt-2.5 flex items-start gap-1.5 text-[10.5px] text-[#667085]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F79009]" strokeWidth={2} />
        <span>Requires desk staff vacancy verification &amp; live hall audit.</span>
      </p>
    </section>
  );
}

interface ReasonForRequestCardProps {
  reason: string;
  onChangeReason: (value: string) => void;
}

/**
 * Reason textarea card with dynamic character counter and 15-character validation bar.
 */
export function ReasonForRequestCard({
  reason,
  onChangeReason,
}: ReasonForRequestCardProps) {
  const maxChars = 300;
  const isValid = reason.trim().length >= 15;

  return (
    <section
      aria-label="Reason for Request"
      className="rounded-[15px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#101828]">
          REASON FOR REQUEST <span className="text-[#F04438]">*</span>
        </label>
        <span className="text-[10.5px] font-medium tabular-nums text-[#667085]">
          {reason.length} / {maxChars}
        </span>
      </div>

      <textarea
        rows={3}
        maxLength={maxChars}
        value={reason}
        onChange={(e) => onChangeReason(e.target.value)}
        placeholder="Explain your relocation, shift adjustment, or pause reason..."
        className="mt-2.5 h-[96px] w-full resize-none rounded-[12px] border border-[#EAECF0] bg-[#F2F4F7] p-3 text-[12px] leading-relaxed text-[#101828] placeholder:text-[#98A2B3] focus:border-[#2684E8] focus:bg-white focus:outline-none"
      />

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
        <span
          className={`inline-flex items-center gap-1 font-semibold ${
            isValid ? 'text-[#12B76A]' : 'text-[#F79009]'
          }`}
        >
          {isValid ? (
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
          ) : (
            <AlertCircle className="h-3.5 w-3.5" strokeWidth={2} />
          )}
          <span>
            {isValid ? 'Min. 15 characters met.' : 'Enter at least 15 characters.'}
          </span>
        </span>

        <span className="text-[#667085]">Clear reasons expedite review.</span>
      </div>
    </section>
  );
}
