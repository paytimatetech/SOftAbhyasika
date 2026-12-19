import { Building2, CheckCircle2, Lock, QrCode, ShieldCheck } from 'lucide-react';

/**
 * Desktop/Tablet left-hand presentation column highlighting AMS Library security & portal features.
 */
export function AuthBrandPanel() {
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
          Manage real-time desk occupancy, signed QR gate check-ins, locker vaults,
          automated fee reminders, and multi-branch revenue ledgers from one portal.
        </p>

        <div className="mt-6 space-y-3">
          <div className="flex items-start gap-3 rounded-[14px] border border-white/10 bg-white/5 p-3.5">
            <QrCode className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#2684E8]" />
            <div>
              <p className="text-[13px] font-semibold text-white">
                Rotating Signed QR Attendance Passes
              </p>
              <p className="text-[11.5px] text-white/65">
                HMAC-signed student passes expire every 5 minutes to prevent sharing or forgery.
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
                Live desk inventory, requests, and maintenance tickets synced via PostgreSQL.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10 pt-5">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-white/60">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-[#2684E8]" /> Login Required
          </span>
          <span className="inline-flex items-center gap-1 text-[#12B76A]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Supabase Auth
          </span>
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-white/60">
          Access to Student, Staff, and Owner portals is strictly protected by verified
          Supabase authentication and server-side RBAC.
        </p>
      </div>
    </aside>
  );
}
