import { ArrowLeft } from 'lucide-react';

interface MembershipHeaderProps {
  onBack: () => void;
}

/**
 * Breadcrumb strip and compact 50px white header for My Membership.
 */
export function MembershipHeader({ onBack }: MembershipHeaderProps) {
  return (
    <div className="sticky top-0 z-20">
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center px-4 py-1.5 md:px-6 lg:px-8">
          <span className="text-[11px] font-medium text-[#667085]">Membership details</span>
        </div>
      </div>

      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex h-[50px] w-full max-w-[1440px] items-center gap-3 px-4 md:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
          </button>

          <h1 className="text-[15px] font-semibold leading-tight text-[#101828] sm:text-[16px]">
            My Membership
          </h1>
        </div>
      </header>
    </div>
  );
}
