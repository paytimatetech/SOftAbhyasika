import { AlertTriangle, CheckCircle2, LogOut, SlidersHorizontal } from 'lucide-react';
import { SCAN_FEEDBACK_PRESETS } from '../../data/mockQrScanner';
import type { ScanFeedbackPreset, ScanFeedbackStateId } from '../../types/dashboard';

export function FeedbackStatusSelector({
  presets,
  selectedId,
  onSelect,
}: {
  presets: ScanFeedbackPreset[];
  selectedId: ScanFeedbackStateId;
  onSelect: (id: ScanFeedbackStateId) => void;
}) {
  return (
    <div className="-mx-1 mt-3 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {presets.map((preset) => {
        const isActive = preset.id === selectedId;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelect(preset.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
              isActive
                ? 'bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.14)]'
                : 'border border-[#EAECF0] bg-[#F2F4F7] text-[#475467] hover:bg-[#EAECF0]'
            }`}
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}

export function AttendanceFeedbackCard({ preset }: { preset: ScanFeedbackPreset }) {
  const toneCardStyles = {
    blue: 'border-[#B2DDFF] bg-[#DCE6FF]',
    green: 'border-[#A6F4C5] bg-[#EAF5EF]',
    amber: 'border-[#FEDF89] bg-[#FFF4DE]',
  };

  const toneIconStyles = {
    blue: 'bg-[#2684E8] text-white',
    green: 'bg-[#12B76A] text-white',
    amber: 'bg-[#F79009] text-white',
  };

  const Icon =
    preset.tone === 'blue'
      ? CheckCircle2
      : preset.tone === 'green'
        ? LogOut
        : AlertTriangle;

  return (
    <div
      className={`mt-3 rounded-[14px] border p-3.5 transition-colors ${toneCardStyles[preset.tone]}`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${toneIconStyles[preset.tone]}`}
        >
          <Icon className="h-4.5 w-4.5" strokeWidth={2.1} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[13.5px] font-semibold text-[#101828]">
              {preset.heading}
            </h3>
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
              {preset.seatBadge}
            </span>
          </div>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#344054]">
            {preset.description}
          </p>
        </div>
      </div>
    </div>
  );
}

interface ScanFeedbackSimulatorProps {
  selectedState: ScanFeedbackStateId;
  onSelectState: (id: ScanFeedbackStateId) => void;
}

/**
 * White interactive Scan Feedback Simulator card with Success Check-in, Check-out, and Duplicate Entry states.
 */
export function ScanFeedbackSimulator({
  selectedState,
  onSelectState,
}: ScanFeedbackSimulatorProps) {
  const activePreset =
    SCAN_FEEDBACK_PRESETS.find((p) => p.id === selectedState) ?? SCAN_FEEDBACK_PRESETS[0];

  return (
    <section
      aria-label="Scan Feedback Simulator"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
          <h2 className="text-[14px] font-semibold text-[#101828]">
            Scan Feedback Simulator
          </h2>
        </div>

        <span className="text-[10.5px] font-medium text-[#667085]">
          Tap to inspect states
        </span>
      </div>

      <FeedbackStatusSelector
        presets={SCAN_FEEDBACK_PRESETS}
        selectedId={selectedState}
        onSelect={onSelectState}
      />

      <AttendanceFeedbackCard preset={activePreset} />
    </section>
  );
}
