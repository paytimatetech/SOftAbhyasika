import { Calendar } from 'lucide-react';
import { REPORT_PERIOD_OPTIONS } from '../../data/mockReports';
import type { ReportPeriodId } from '../../types/dashboard';

interface DateRangeInformationProps {
  rangeText: string;
  durationBadge: string;
  fiscalBadge: string;
}

/**
 * Date range summary pill bar shown directly below the period segmented control.
 */
export function DateRangeInformation({
  rangeText,
  durationBadge,
  fiscalBadge,
}: DateRangeInformationProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#EAECF0] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex items-center gap-2 text-[12px] font-semibold text-[#101828]">
        <Calendar className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.9} />
        <span>{rangeText}</span>
      </div>

      <div className="flex items-center gap-1.5 text-[10.5px] font-semibold">
        <span className="rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2 py-0.5 text-[#475467]">
          {durationBadge}
        </span>
        <span className="rounded-full border border-[#B2DDFF] bg-[#EFF8FF] px-2 py-0.5 text-[#175CD3]">
          {fiscalBadge}
        </span>
      </div>
    </div>
  );
}

interface ReportPeriodSelectorProps {
  selectedPeriod: ReportPeriodId;
  onSelectPeriod: (period: ReportPeriodId) => void;
  customStart: string;
  customEnd: string;
  onChangeCustomStart: (val: string) => void;
  onChangeCustomEnd: (val: string) => void;
}

/**
 * Segmented control for Today, 7 Days, Month (default), and Custom date slicing.
 */
export function ReportPeriodSelector({
  selectedPeriod,
  onSelectPeriod,
  customStart,
  customEnd,
  onChangeCustomStart,
  onChangeCustomEnd,
}: ReportPeriodSelectorProps) {
  const currentOption =
    REPORT_PERIOD_OPTIONS.find((o) => o.id === selectedPeriod) ?? REPORT_PERIOD_OPTIONS[2];

  const displayRange =
    selectedPeriod === 'custom' ? `${customStart} – ${customEnd}` : currentOption.rangeText;

  return (
    <section aria-label="Report Period Selector" className="space-y-2.5">
      <div className="grid grid-cols-4 gap-1.5 rounded-[13px] border border-[#EAECF0] bg-[#F2F4F7] p-1">
        {REPORT_PERIOD_OPTIONS.map((option) => {
          const isSelected = selectedPeriod === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectPeriod(option.id)}
              className={`inline-flex items-center justify-center gap-1 rounded-[10px] px-2 py-2 text-[11.5px] font-semibold transition-all sm:text-[12px] ${
                isSelected
                  ? 'bg-[#101828] text-white shadow-[0_1px_3px_rgba(16,24,40,0.18)]'
                  : 'text-[#475467] hover:bg-white/70 hover:text-[#101828]'
              }`}
            >
              {option.id === 'custom' && (
                <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
              )}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>

      {selectedPeriod === 'custom' && (
        <div className="grid grid-cols-2 gap-2.5 rounded-[12px] border border-[#EAECF0] bg-white p-3">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              From Date
            </label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => onChangeCustomStart(e.target.value)}
              className="mt-1 h-9 w-full rounded-[8px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[11.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              To Date
            </label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => onChangeCustomEnd(e.target.value)}
              className="mt-1 h-9 w-full rounded-[8px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[11.5px] font-medium text-[#101828] focus:border-[#2684E8] focus:outline-none"
            />
          </div>
        </div>
      )}

      <DateRangeInformation
        rangeText={displayRange}
        durationBadge={currentOption.durationBadge}
        fiscalBadge={currentOption.fiscalBadge}
      />
    </section>
  );
}
