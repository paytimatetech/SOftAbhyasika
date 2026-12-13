import { ArrowLeft, User } from 'lucide-react';

interface CreateRequestHeaderProps {
  onBack: () => void;
  onProfileClick: () => void;
}

/**
 * Breadcrumb strip and compact 50px white header for Create Request.
 */
export function CreateRequestHeader({
  onBack,
  onProfileClick,
}: CreateRequestHeaderProps) {
  return (
    <div className="sticky top-0 z-20">
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center px-4 py-1.5 md:px-6 lg:px-8">
          <span className="text-[11px] font-medium text-[#667085]">Create Request</span>
        </div>
      </div>

      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex h-[50px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
            </button>

            <h1 className="truncate text-[15px] font-semibold leading-tight text-[#101828] sm:text-[16px]">
              New Request
            </h1>
          </div>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open Student Profile"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </div>
      </header>
    </div>
  );
}

/**
 * Compact horizontal step & Active Member status bar below the header.
 */
export function RequestProgressStrip() {
  return (
    <section
      aria-label="Request Progress and Membership Status"
      className="flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#101828] text-[10px] font-bold text-white">
          1
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          STEP 1 OF 1 • DESK SERVICES
        </span>
      </div>

      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#101828]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
        <span>Active Member</span>
      </span>
    </section>
  );
}
