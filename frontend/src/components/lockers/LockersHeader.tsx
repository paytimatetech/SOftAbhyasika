import { ArrowLeft, Bell, KeyRound, MapPin, User } from 'lucide-react';

interface LockersHeaderProps {
  selectedBranch: string;
  unreadNotifications: number;
  onBack: () => void;
  onNotificationClick: () => void;
  onProfileClick: () => void;
}

/**
 * Sticky top header for Staff Locker & Key Vault Management.
 */
export function LockersHeader({
  selectedBranch,
  unreadNotifications,
  onBack,
  onNotificationClick,
  onProfileClick,
}: LockersHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#EAECF0] bg-white">
      <div className="mx-auto flex h-[56px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to dashboard"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
          </button>

          <div className="flex min-w-0 items-center gap-2">
            <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#101828] text-white sm:flex">
              <KeyRound className="h-4 w-4" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
                AMS STAFF • KEY VAULT
              </p>
              <h1 className="truncate text-[16px] font-semibold leading-tight text-[#101828]">
                Lockers &amp; Storage
              </h1>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-semibold text-[#101828] sm:inline-flex">
            <MapPin className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={2} />
            {selectedBranch}
          </span>

          <button
            type="button"
            onClick={onNotificationClick}
            aria-label="Open notifications"
            className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA]"
          >
            <Bell className="h-4 w-4" strokeWidth={1.85} />
            {unreadNotifications > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F04438] ring-2 ring-white" />
            )}
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open staff profile"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#101828] text-white transition-colors hover:bg-[#1D2939]"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </div>
      </div>
    </header>
  );
}
