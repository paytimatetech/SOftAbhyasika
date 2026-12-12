import { ArrowLeft, Lock, Plus, ShieldCheck, User } from 'lucide-react';

interface RolesPermissionsHeaderProps {
  onBack: () => void;
  onCreateRole: () => void;
  onProfileClick: () => void;
}

/**
 * Sticky Owner Governance header and RBAC security strip for Staff Roles & Permissions.
 */
export function RolesPermissionsHeader({
  onBack,
  onCreateRole,
  onProfileClick,
}: RolesPermissionsHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md">
      <div className="border-b border-[#EAECF0]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2.5 px-4 py-3 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Owner Settings"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <ArrowLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
            </button>

            <div className="min-w-0">
              <p className="text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#2684E8]">
                OWNER GOVERNANCE
              </p>
              <h1 className="truncate text-[16px] font-semibold leading-tight text-[#101828] sm:text-[18px]">
                Staff Roles &amp; Permissions
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onCreateRole}
              className="inline-flex items-center gap-1 rounded-[10px] bg-[#101828] px-3 py-2 text-[11.5px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.1} />
              <span>Create Role</span>
            </button>

            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open Owner Profile"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] text-[#101828] transition-colors hover:border-[#2684E8]"
            >
              <User className="h-4 w-4" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </div>

      {/* Slim RBAC Banner */}
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]/90">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 md:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#344054]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#12B76A] ring-2 ring-[#EAF5EF]" />
            <span className="font-semibold text-[#101828]">
              Role-Based Access Control (RBAC) Active
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475467]">
            <Lock className="h-3 w-3 text-[#667085]" />
            <span>Owner PIN Required for High-Risk Rules</span>
            <ShieldCheck className="h-3.5 w-3.5 text-[#12B76A]" />
          </span>
        </div>
      </div>
    </header>
  );
}
