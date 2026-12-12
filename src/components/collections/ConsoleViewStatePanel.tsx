import type { ConsoleViewStateMode } from '../../types/dashboard';

interface ConsoleViewStatePanelProps {
  mode: ConsoleViewStateMode;
  onChangeMode: (mode: ConsoleViewStateMode) => void;
}

const MODES: { id: ConsoleViewStateMode; label: string }[] = [
  { id: 'active', label: 'Active Feed' },
  { id: 'skeleton', label: 'Skeleton' },
  { id: 'zero-dues', label: 'Zero Dues' },
];

/**
 * Compact console demonstration bar for toggling Active Feed, Skeleton, and Zero Dues view states.
 */
export function ConsoleViewStatePanel({
  mode,
  onChangeMode,
}: ConsoleViewStatePanelProps) {
  return (
    <section
      aria-label="Console View State Mode"
      className="rounded-[14px] border border-[#EAECF0] bg-[#F2F4F7] p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          CONSOLE VIEW STATE MODE
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          {MODES.map((item) => {
            const isSelected = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeMode(item.id)}
                className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                  isSelected
                    ? 'border-[#101828] bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.12)]'
                    : 'border-[#EAECF0] bg-white text-[#475467] hover:border-[#D0D5DD] hover:text-[#101828]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
