import { ArrowLeft, Building2, Plus, User } from 'lucide-react';

interface BranchesHeaderProps {
  onBack: () => void;
  onAddBranch: () => void;
  onProfileClick: () => void;
}

/**
 * Sticky Owner Multi-Branch Management Header.
 */
export function BranchesHeader({
  onBack,
  onAddBranch,
  onProfileClick,
}: BranchesHeaderProps) {
  return (
    <div className="sticky top-0 z-20 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-1.5 md:px-6 lg:px-8">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
            OWNER PORTAL • MULTI-BRANCH HQ
          </span>
          <span className="text-[10.5px] font-semibold text-[#027A48]">
            Enterprise Multi-Desk
          </span>
        </div>
      </div>

      <header className="border-b border-[#EAECF0]">
        <div className="mx-auto flex h-[56px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
            </button>

            <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#101828] text-white sm:flex">
              <Building2 className="h-4 w-4" strokeWidth={1.9} />
            </span>

            <div className="min-w-0">
              <h1 className="truncate text-[16px] font-semibold leading-tight text-[#101828]">
                Branch Management
              </h1>
              <p className="truncate text-[11px] text-[#667085]">
                Locations, opening hours, capacity &amp; branch leads
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onAddBranch}
              className="inline-flex items-center gap-1 rounded-[10px] bg-[#101828] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>Add Branch</span>
            </button>

            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open Owner Profile"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101828] text-white transition-colors hover:bg-[#1D2939]"
            >
              <User className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
