import { ClipboardCheck, FileText, Info, UserCheck } from 'lucide-react';
import { REQUEST_TRACKING_AUDIT_ENTRIES } from '../../data/mockRequestDetails';

const AUDIT_ICONS = {
  file: FileText,
  admin: UserCheck,
  inspect: ClipboardCheck,
};

/**
 * Audit History timeline card paired with the Resolution Protocol informational panel.
 */
export function AuditHistoryCard() {
  return (
    <section
      aria-label="Audit History"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <h3 className="text-[13.5px] font-semibold text-[#101828]">Audit History</h3>

      <div className="mt-3 divide-y divide-[#EAECF0]">
        {REQUEST_TRACKING_AUDIT_ENTRIES.map((entry) => {
          const Icon = AUDIT_ICONS[entry.icon];
          const isActive = Boolean(entry.isActiveBadge);

          return (
            <div key={entry.id} className="flex items-start gap-3 py-3.5 first:pt-1">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  isActive
                    ? 'bg-[#FFF4E5] text-[#C78320]'
                    : 'bg-[#F2F4F7] text-[#475467]'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.9} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-[12.5px] font-semibold text-[#101828]">
                    {entry.title}
                  </h4>

                  {isActive ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFF4E5] px-2 py-0.5 text-[9.5px] font-semibold text-[#C78320]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C78320]" />
                      <span>{entry.timestampOrStatus}</span>
                    </span>
                  ) : (
                    <span className="shrink-0 text-[10px] font-medium text-[#667085]">
                      {entry.timestampOrStatus}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-[11px] font-medium text-[#344054]">
                  {entry.actorOrPhase}
                </p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-[#667085]">
                  {entry.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resolution Protocol Box */}
      <div className="mt-3 rounded-[12px] bg-[#F2F4F7] p-3.5">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#101828]" strokeWidth={1.9} />
          <div>
            <h4 className="text-[11.5px] font-semibold text-[#101828]">
              Resolution Protocol
            </h4>
            <p className="mt-1 text-[10.5px] leading-relaxed text-[#667085]">
              Once approved, your digital pass will update automatically with manager
              confirmation comments. If rejected, alternate open desks and feedback will
              appear directly in this panel.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
