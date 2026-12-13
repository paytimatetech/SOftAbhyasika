import { Armchair, Clock, DoorOpen, PauseCircle } from 'lucide-react';
import { REQUEST_TYPE_OPTIONS } from '../../data/mockCreateRequest';
import type { StudentRequestTypeId } from '../../types/dashboard';

const TYPE_ICONS: Record<StudentRequestTypeId, typeof Armchair> = {
  pause: PauseCircle,
  vacate: DoorOpen,
  'seat-change': Armchair,
  'shift-change': Clock,
};

interface RequestTypeSelectorGridProps {
  selectedType: StudentRequestTypeId;
  onSelectType: (type: StudentRequestTypeId) => void;
}

/**
 * 2-column selectable Request Type grid with yellow-green (#D9F000) active highlight.
 */
export function RequestTypeSelectorGrid({
  selectedType,
  onSelectType,
}: RequestTypeSelectorGridProps) {
  return (
    <section aria-label="Select Request Type" className="space-y-3">
      <div>
        <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#101828] sm:text-[17px]">
          Select Request Type
        </h2>
        <p className="mt-0.5 text-[11.5px] text-[#667085]">
          Submit desk changes, membership freezes, or seat relocations.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {REQUEST_TYPE_OPTIONS.map((option) => {
          const Icon = TYPE_ICONS[option.id];
          const isSelected = option.id === selectedType;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectType(option.id)}
              aria-pressed={isSelected}
              className={`flex flex-col justify-between rounded-[15px] border p-3.5 text-left transition-all ${
                isSelected
                  ? 'border-[#D9F000] bg-white ring-2 ring-[#D9F000]/75 shadow-[0_2px_8px_rgba(16,24,40,0.06)]'
                  : 'border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:border-[#D0D5DD]'
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    isSelected
                      ? 'bg-[#D9F000] text-[#101828]'
                      : 'bg-[#F2F4F7] text-[#101828]'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.9} />
                </span>

                {isSelected && (
                  <span className="rounded-full bg-[#D9F000] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.05em] text-[#101828]">
                    SELECTED
                  </span>
                )}
              </div>

              <div className="mt-3">
                <h3 className="text-[13px] font-semibold text-[#101828]">
                  {option.title}
                </h3>
                <p className="mt-0.5 text-[10.5px] leading-snug text-[#667085]">
                  {option.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
