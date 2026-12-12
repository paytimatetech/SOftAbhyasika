import type { OwnerAttendanceConsoleState } from '../../types/dashboard';

interface ConsoleStateSwitcherProps {
  activeState: OwnerAttendanceConsoleState;
  onSelectState: (state: OwnerAttendanceConsoleState) => void;
}

const CONSOLE_STATES: { id: OwnerAttendanceConsoleState; label: string }[] = [
  { id: 'active', label: 'Active Log' },
  { id: 'empty', label: 'Empty' },
  { id: 'no-search', label: 'No Search' },
  { id: 'sync-error', label: 'Sync Error' },
];

/**
 * Light-grey edge-state switcher card for testing Active Log, Empty, No Search, and Sync Error states.
 */
export function ConsoleStateSwitcher({
  activeState,
  onSelectState,
}: ConsoleStateSwitcherProps) {
  return (
    <section
      aria-label="Console State Switcher"
      className="rounded-[14px] border border-[#EAECF0] bg-[#F2F4F7] p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          CONSOLE STATE SWITCHER
        </span>
        <span className="text-[10.5px] font-medium text-[#667085]">
          Testing &amp; Edge QA
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {CONSOLE_STATES.map((item) => {
          const isSelected = activeState === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectState(item.id)}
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
    </section>
  );
}
