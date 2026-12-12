import { Building2 } from 'lucide-react';
import type { BranchSummaryItem } from '../../types/dashboard';

interface BranchPerformanceSectionProps {
  branches: BranchSummaryItem[];
  selectedBranchFilter: string;
  onSelectBranch: (branchName: string) => void;
}

/**
 * Multi-branch performance list showing revenue, seat occupancy bar, and on-duty staff lead.
 */
export function BranchPerformanceSection({
  branches,
  selectedBranchFilter,
  onSelectBranch,
}: BranchPerformanceSectionProps) {
  return (
    <section aria-label="Branch Performance" className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          BRANCH PERFORMANCE ({branches.length})
        </h3>
        <span className="text-[11px] font-medium text-[#2684E8]">Tap to filter</span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {branches.map((br) => {
          const isSelected = selectedBranchFilter === br.name;

          return (
            <button
              key={br.id}
              type="button"
              onClick={() =>
                onSelectBranch(isSelected ? 'All Branches (3)' : br.name)
              }
              className={`flex flex-col justify-between rounded-[16px] border p-4 text-left shadow-[0_1px_3px_rgba(16,24,40,0.04)] transition-all ${
                isSelected
                  ? 'border-[#101828] bg-[#F7F8FA] ring-1 ring-[#101828]'
                  : 'border-[#EAECF0] bg-white hover:border-[#2684E8]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#F2F4F7] text-[#101828]">
                      <Building2 className="h-4 w-4" strokeWidth={1.85} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="truncate text-[13px] font-semibold text-[#101828]">
                        {br.name}
                      </h4>
                      <p className="text-[10px] font-medium text-[#667085]">{br.code}</p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                      br.statusTone === 'green'
                        ? 'bg-[#EAF5EF] text-[#12B76A]'
                        : 'bg-[#FFF4DE] text-[#B54708]'
                    }`}
                  >
                    {br.statusLabel}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="text-[17px] font-bold tracking-[-0.02em] text-[#101828]">
                    {br.revenue}
                  </span>
                  <span className="text-[11px] font-medium text-[#667085]">
                    {br.occupancyText}
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAECF0]">
                  <div
                    style={{ width: `${br.occupancyPct}%` }}
                    className={`h-full rounded-full ${
                      br.occupancyPct > 85 ? 'bg-[#12B76A]' : 'bg-[#101828]'
                    }`}
                  />
                </div>
              </div>

              <p className="mt-3 border-t border-[#EAECF0] pt-2.5 text-[11px] font-medium text-[#475467]">
                {br.dutyLead}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
