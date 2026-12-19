import {
  Armchair,
  Check,
  CheckCircle2,
  Fan,
  HelpCircle,
  MapPin,
  Plug,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { FACILITY_CATEGORIES } from '../../data/mockCreateFacilityTicket';
import type { FacilityTicketCategoryId } from '../../types/dashboard';

const CATEGORY_ICONS: Record<FacilityTicketCategoryId, typeof Fan> = {
  ac: Fan,
  electrical: Plug,
  wifi: Wifi,
  cleaning: Sparkles,
  furniture: Armchair,
  other: HelpCircle,
};

interface CategorySelectorGridProps {
  selectedCategory: FacilityTicketCategoryId;
  onSelectCategory: (id: FacilityTicketCategoryId) => void;
}

/**
 * 3-column selectable category grid with pale green (#F4F9E8) selected state and dark check indicator.
 */
export function CategorySelectorGrid({
  selectedCategory,
  onSelectCategory,
}: CategorySelectorGridProps) {
  return (
    <section aria-label="Select Category" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-[#101828]">
          Select Category <span className="text-[#F04438]">*</span>
        </h2>
        <span className="text-[11px] font-medium text-[#667085]">Tap to choose</span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {FACILITY_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id];
          const isSelected = cat.id === selectedCategory;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              aria-pressed={isSelected}
              className={`relative flex flex-col items-center justify-center rounded-[15px] border px-2 py-3.5 text-center transition-all ${
                isSelected
                  ? 'border-[#12B76A]/50 bg-[#F4F9E8] shadow-[0_2px_6px_rgba(16,24,40,0.05)]'
                  : 'border-[#EAECF0] bg-white hover:border-[#D0D5DD]'
              }`}
            >
              {isSelected && (
                <span className="absolute right-2 top-2 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#101828] text-white">
                  <Check className="h-2.5 w-2.5" strokeWidth={2.6} />
                </span>
              )}

              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  isSelected
                    ? 'bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.06)]'
                    : 'bg-[#F2F4F7] text-[#101828]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" strokeWidth={1.85} />
              </span>

              <span className="mt-2 text-[12px] font-medium text-[#101828]">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface LocationDetailsCardProps {
  room: string;
  seat: string;
  onChangeLocation: () => void;
}

/**
 * White 16px rounded Location Details card showing room pin badge, dark navy seat badge, and auto-detected desk status.
 */
export function LocationDetailsCard({
  room,
  seat,
  onChangeLocation,
}: LocationDetailsCardProps) {
  return (
    <section aria-label="Location Details" className="space-y-2.5">
      <h2 className="text-[15px] font-semibold text-[#101828]">Location Details</h2>

      <div className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
        {/* First Row: Location Badge + Seat Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-3 py-1.5 text-[11.5px] font-semibold text-[#101828]">
            <MapPin className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.9} />
            <span>{room}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#101828] px-3 py-1.5 text-[11.5px] font-semibold text-white">
            <Armchair className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>{seat}</span>
          </span>
        </div>

        {/* Second Row: Auto-detected notice + Change */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EAECF0] pt-3 text-[11px]">
          <div className="flex min-w-0 items-center gap-1.5 text-[#667085]">
            <CheckCircle2
              className="h-3.5 w-3.5 shrink-0 text-[#12B76A]"
              strokeWidth={2}
            />
            <span className="truncate">Automatically detected from desk pass.</span>
          </div>

          <button
            type="button"
            onClick={onChangeLocation}
            className="shrink-0 font-semibold text-[#2684E8] hover:underline"
          >
            Change
          </button>
        </div>
      </div>
    </section>
  );
}
