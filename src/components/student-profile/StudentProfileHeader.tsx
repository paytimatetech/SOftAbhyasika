import { ArrowLeft } from 'lucide-react';

interface StudentProfileHeaderProps {
  onBack: () => void;
}

/**
 * Light-grey breadcrumb strip paired with a clean 56px white navigation header.
 */
export function StudentProfileHeader({ onBack }: StudentProfileHeaderProps) {
  return (
    <div className="sticky top-0 z-20">
      {/* Breadcrumb strip */}
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center px-4 py-1.5 md:px-6 lg:px-8">
          <span className="text-[11px] font-medium text-[#667085]">Student Profile</span>
        </div>
      </div>

      {/* Main 56px white header */}
      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex h-[56px] w-full max-w-[1440px] items-center gap-3 px-4 md:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <ArrowLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
          </button>

          <h1 className="text-[17px] font-semibold leading-tight text-[#101828] sm:text-[18px]">
            Profile
          </h1>
        </div>
      </header>
    </div>
  );
}
