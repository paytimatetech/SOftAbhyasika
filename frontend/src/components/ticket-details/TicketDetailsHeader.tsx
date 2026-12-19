import {
  AlertCircle,
  ArrowLeft,
  MoreVertical,
  User,
  Zap,
} from 'lucide-react';
import { useState } from 'react';

interface TicketDetailsHeaderProps {
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Compact header with Back button, Ticket Details title, More Options menu, and Profile avatar.
 */
export function TicketDetailsHeader({
  onBack,
  onProfileClick,
  onToast,
}: TicketDetailsHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-[54px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <ArrowLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
          </button>

          <h1 className="truncate text-[17px] font-semibold leading-tight text-[#101828] sm:text-[18px]">
            Ticket Details
          </h1>
        </div>

        <div className="relative flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="More ticket options"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <MoreVertical className="h-4 w-4" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open Student Profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-11 z-40 w-48 overflow-hidden rounded-[12px] border border-[#EAECF0] bg-white py-1 shadow-[0_10px_24px_rgba(16,24,40,0.12)]">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onToast('Copied Ticket #1042 reference link');
                }}
                className="block w-full px-3.5 py-2 text-left text-[12px] font-medium text-[#101828] hover:bg-[#F7F8FA]"
              >
                Copy Ticket #1042
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onToast('Pinged Floor Lead Rajeev M. for ETA update');
                }}
                className="block w-full px-3.5 py-2 text-left text-[12px] font-medium text-[#101828] hover:bg-[#F7F8FA]"
              >
                Request ETA Update
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onToast('Ticket summary exported for Desk #01');
                }}
                className="block w-full px-3.5 py-2 text-left text-[12px] font-medium text-[#667085] hover:bg-[#F7F8FA]"
              >
                Export Ticket Log
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

/**
 * Light-blue (#EEF2FF) priority maintenance active alert banner.
 */
export function PriorityMaintenanceBanner() {
  return (
    <section
      aria-label="Priority Maintenance Active"
      className="flex items-center justify-between gap-3 rounded-[14px] border border-[#C7D2FE] bg-[#EEF2FF] p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2684E8] text-white">
          <AlertCircle className="h-4 w-4" strokeWidth={2} />
        </span>

        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#1D4ED8]">
            PRIORITY MAINTENANCE ACTIVE
          </p>
          <p className="mt-0.5 text-[12px] font-semibold text-[#101828]">
            Estimated resolution within 2 hours.
          </p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#2684E8]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
            Tech on-site
          </span>
        </div>
      </div>

      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#2684E8] shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
        <Zap className="h-4 w-4" strokeWidth={2} />
      </span>
    </section>
  );
}
