import { ArrowLeft, QrCode, User } from 'lucide-react';

interface StudentAttendanceHeaderProps {
  onBack: () => void;
  onQrScannerClick: () => void;
  onProfileClick: () => void;
}

/**
 * Breadcrumb label and compact 46px white top navigation header for Student Attendance.
 */
export function StudentAttendanceHeader({
  onBack,
  onQrScannerClick,
  onProfileClick,
}: StudentAttendanceHeaderProps) {
  return (
    <div className="sticky top-0 z-20">
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center px-4 py-1.5 md:px-6 lg:px-8">
          <span className="text-[11px] font-medium text-[#667085]">Attendance</span>
        </div>
      </div>

      <header className="border-b border-[#EAECF0] bg-white">
        <div className="mx-auto flex h-[48px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
            </button>

            <h1 className="text-[15px] font-semibold leading-tight text-[#101828] sm:text-[16px]">
              Attendance
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onQrScannerClick}
              aria-label="Open QR Scanner"
              className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <QrCode className="h-4 w-4" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open Student Profile"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
            >
              <User className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
