import { Building2, CheckCircle2, Lock, QrCode, ShieldCheck, Users } from 'lucide-react';
import type { AuthRoleId } from '../../types/dashboard';

interface AuthBrandPanelProps {
  selectedRole: AuthRoleId;
  onQuickDemoLogin: (role: AuthRoleId) => void;
}

/**
 * Desktop/Tablet left-hand presentation column highlighting AMS Library features & quick portal demo buttons.
 */
export function AuthBrandPanel({
  selectedRole,
  onQuickDemoLogin,
}: AuthBrandPanelProps) {
  return (
    <aside className="hidden flex-col justify-between rounded-[22px] bg-[#101828] p-7 text-white shadow-[0_12px_36px_rgba(16,24,40,0.16)] lg:col-span-5 lg:flex">
      <div>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#2684E8] text-[18px] font-bold text-white shadow-[0_4px_12px_rgba(38,132,232,0.35)]">
            A
          </span>
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/65">
              ABHYASIKA MANAGEMENT SYSTEM
            </p>
            <h2 className="text-[16px] font-semibold leading-tight text-white">
              Abhyasika Study &amp; Library OS
            </h2>
          </div>
        </div>

        <h3 className="mt-7 text-[26px] font-bold leading-[1.25] tracking-tight text-white">
          Unified Study Hall Operations for Students, Staff &amp; Owners.
        </h3>
        <p className="mt-3 text-[13.5px] leading-relaxed text-white/75">
          Manage real-time desk occupancy, QR gate check-ins, locker vaults,
          automated fee reminders, and multi-branch revenue ledgers from one portal.
        </p>

        <div className="mt-6 space-y-3">
          <div className="flex items-start gap-3 rounded-[14px] border border-white/10 bg-white/5 p-3.5">
            <QrCode className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#2684E8]" />
            <div>
              <p className="text-[13px] font-semibold text-white">
                Instant QR Desk Check-In &amp; Turnstile Sync
              </p>
              <p className="text-[11.5px] text-white/65">
                OTP-verified student passes with 60 FPS gate scanner support.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-[14px] border border-white/10 bg-white/5 p-3.5">
            <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#12B76A]" />
            <div>
              <p className="text-[13px] font-semibold text-white">
                Audited Fee Ledger &amp; Role-Based Access
              </p>
              <p className="text-[11.5px] text-white/65">
                UPI/Cash POS receipts, GST breakdown &amp; 4-digit Owner PIN guardrails.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-[14px] border border-white/10 bg-white/5 p-3.5">
            <Building2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#F79009]" />
            <div>
              <p className="text-[13px] font-semibold text-white">
                Multi-Branch Capacity &amp; Locker Control
              </p>
              <p className="text-[11.5px] text-white/65">
                Monitor Main Branch, FC Road Annexe &amp; Kothrud Wing live.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10 pt-5">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-white/60">
          <span>1-Tap Workspace Preview</span>
          <span className="inline-flex items-center gap-1 text-[#12B76A]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Enterprise v2.4
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              { id: 'student', label: 'Student', icon: Users },
              { id: 'staff', label: 'Staff Desk', icon: Lock },
              { id: 'owner', label: 'Owner HQ', icon: Building2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = selectedRole === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onQuickDemoLogin(item.id)}
                className={`flex flex-col items-center gap-1 rounded-[12px] border px-2.5 py-2.5 text-[11.5px] font-semibold transition-colors ${
                  active
                    ? 'border-[#2684E8] bg-[#2684E8]/20 text-white'
                    : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.9} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
