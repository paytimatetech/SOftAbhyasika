import { ArrowLeft, User } from 'lucide-react';

interface CreateFacilityHeaderProps {
  onBack: () => void;
  onProfileClick: () => void;
}

/**
 * Compact header with Create Facility Ticket title, Report An Issue heading, profile button, and #402 draft strip.
 */
export function CreateFacilityHeader({
  onBack,
  onProfileClick,
}: CreateFacilityHeaderProps) {
  return (
    <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md">
      {/* Small breadcrumb title */}
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center px-5 py-1.5 md:px-6 lg:px-8">
          <span className="text-[11px] font-medium text-[#667085]">
            Create Facility Ticket
          </span>
        </div>
      </div>

      {/* Main Header */}
      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-5 py-3 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <ArrowLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
            </button>

            <h1 className="truncate text-[18px] font-semibold leading-tight text-[#101828] sm:text-[19px]">
              Report An Issue
            </h1>
          </div>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open Student Profile"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </div>

        {/* Small Information Row */}
        <div className="border-t border-[#F2F4F7] bg-[#F7F8FA]">
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-5 py-2 md:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-[11px] font-medium text-[#344054]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A]" />
              <span>Ground Floor • Hall A Desk Services</span>
            </div>

            <div className="flex items-center gap-1.5 text-[10.5px]">
              <span className="rounded-full border border-[#EAECF0] bg-white px-2 py-0.5 font-medium text-[#667085]">
                Ticket Draft
              </span>
              <span className="font-bold text-[#101828]">#402</span>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}
