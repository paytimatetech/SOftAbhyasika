import { Bell, Building2, Calendar, User } from 'lucide-react';

interface StudentHomeHeaderProps {
  hasUnread?: boolean;
  onNotificationClick: () => void;
  onProfileClick: () => void;
}

/**
 * Compact white Student Portal header with Abhyasika brand icon, Notification bell, and Profile circle button.
 */
export function StudentHomeHeader({
  hasUnread = false,
  onNotificationClick,
  onProfileClick,
}: StudentHomeHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#EAECF0] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-3 md:px-6 lg:px-8">
        {/* Left: Brand Icon + Abhyasika Student Portal */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)]">
            <Building2 className="h-4.5 w-4.5" strokeWidth={1.9} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[16px] font-semibold leading-tight text-[#101828] sm:text-[17px]">
              Abhyasika
            </h1>
            <p className="truncate text-[10.5px] font-medium text-[#667085]">
              Student Portal
            </p>
          </div>
        </div>

        {/* Right: Notification Bell + Profile Circle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onNotificationClick}
            aria-label="Student notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:bg-[#F7F8FA]"
          >
            <Bell className="h-4 w-4" strokeWidth={1.85} />
            {hasUnread && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#F04438] ring-2 ring-white" />
            )}
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open Student Profile"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:bg-[#F7F8FA]"
          >
            <User className="h-4 w-4" strokeWidth={1.85} />
          </button>
        </div>
      </div>
    </header>
  );
}

interface WelcomeGreetingSectionProps {
  studentName: string;
  studentCode?: string;
}

/**
 * Welcome greeting section displaying the real logged-in student's name and current date.
 */
export function WelcomeGreetingSection({
  studentName,
  studentCode,
}: WelcomeGreetingSectionProps) {
  const firstName =
    studentName.trim().split(/\s+/).filter(Boolean)[0] || 'Student';
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return (
    <section
      aria-label="Student Welcome"
      className="flex items-start justify-between gap-3"
    >
      <div className="min-w-0">
        <h2 className="text-[16px] font-bold leading-snug text-[#101828] sm:text-[18px]">
          {greeting}, {firstName}
        </h2>
        <p className="mt-0.5 text-[11.5px] text-[#667085] sm:text-[12.5px]">
          {studentCode
            ? `Student ID: ${studentCode} • Here's your study space.`
            : "Here's your study space for today."}
        </p>
      </div>

      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-1 text-[10.5px] font-semibold text-[#344054]">
        <Calendar className="h-3 w-3 text-[#667085]" strokeWidth={1.9} />
        <span>{todayLabel}</span>
      </span>
    </section>
  );
}
