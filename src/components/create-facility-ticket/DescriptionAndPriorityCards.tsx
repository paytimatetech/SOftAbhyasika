import { Clock, Info } from 'lucide-react';
import { FACILITY_URGENCY_OPTIONS } from '../../data/mockCreateFacilityTicket';
import type { FacilityUrgencyId } from '../../types/dashboard';

interface IssueDescriptionCardProps {
  description: string;
  onChangeDescription: (value: string) => void;
}

/**
 * Multiline Issue Description card with dynamic validation badge and 500-char counter.
 */
export function IssueDescriptionCard({
  description,
  onChangeDescription,
}: IssueDescriptionCardProps) {
  const maxChars = 500;
  const isValid = description.trim().length >= 10;

  return (
    <section aria-label="Issue Description" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-[#101828]">
          Issue Description <span className="text-[#F04438]">*</span>
        </h2>

        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
            isValid
              ? 'bg-[#EAF8F0] text-[#12B76A]'
              : 'bg-[#FFF4E5] text-[#F79009]'
          }`}
        >
          {isValid ? 'Min. 10 chars met.' : 'Min. 10 chars required'}
        </span>
      </div>

      <div className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <textarea
          rows={4}
          maxLength={maxChars}
          value={description}
          onChange={(e) => onChangeDescription(e.target.value)}
          placeholder="Describe the issue at your seat or study hall..."
          className="w-full resize-none bg-transparent text-[12.5px] leading-relaxed text-[#101828] placeholder:text-[#98A2B3] focus:outline-none"
        />

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#EAECF0] pt-2.5 text-[10.5px] text-[#667085]">
          <div className="flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>Specific details help floor crew.</span>
          </div>

          <span className="font-semibold tabular-nums text-[#344054]">
            {description.length} / {maxChars}
          </span>
        </div>
      </div>
    </section>
  );
}

interface PrioritySelectorSectionProps {
  selectedUrgency: FacilityUrgencyId;
  onSelectUrgency: (urgency: FacilityUrgencyId) => void;
}

/**
 * Horizontal three-option Urgency / Priority segmented control with SLA helper copy.
 */
export function PrioritySelectorSection({
  selectedUrgency,
  onSelectUrgency,
}: PrioritySelectorSectionProps) {
  const activeOption =
    FACILITY_URGENCY_OPTIONS.find((o) => o.id === selectedUrgency) ??
    FACILITY_URGENCY_OPTIONS[1];

  return (
    <section aria-label="Urgency and Priority" className="space-y-2.5">
      <h2 className="text-[15px] font-semibold text-[#101828]">
        Urgency / Priority
      </h2>

      <div className="grid grid-cols-3 gap-2 rounded-[14px] border border-[#EAECF0] bg-[#F2F4F7] p-1">
        {FACILITY_URGENCY_OPTIONS.map((opt) => {
          const isSelected = opt.id === selectedUrgency;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectUrgency(opt.id)}
              aria-pressed={isSelected}
              className={`inline-flex items-center justify-center gap-1.5 rounded-[11px] py-2.5 text-[12px] font-semibold transition-all ${
                isSelected
                  ? 'bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]'
                  : 'text-[#344054] hover:bg-white/60'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${opt.dotColor}`} />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      <p className="flex items-start gap-1.5 text-[10.5px] leading-relaxed text-[#667085]">
        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#667085]" strokeWidth={1.9} />
        <span>{activeOption.helperText}</span>
      </p>
    </section>
  );
}
