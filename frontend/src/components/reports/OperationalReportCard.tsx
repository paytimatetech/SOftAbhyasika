import {
  BellRing,
  ClipboardCheck,
  Download,
  Eye,
  FileText,
  IndianRupee,
  LayoutGrid,
  Users,
} from 'lucide-react';
import type { OperationalReportIconKey, OperationalReportItem } from '../../types/dashboard';

const REPORT_ICONS: Record<OperationalReportIconKey, typeof Users> = {
  students: Users,
  seats: LayoutGrid,
  attendance: ClipboardCheck,
  fees: IndianRupee,
  renewals: BellRing,
};

export function ReportSectionHeader() {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
        OPERATIONAL LEDGERS &amp; AUDITS
      </h3>
      <span className="rounded-full border border-[#EAECF0] bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#101828]">
        5 Available
      </span>
    </div>
  );
}

export function ReportMetricBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#344054]">
      {label}
    </span>
  );
}

export function ExportFormatButton({
  label,
  exportType,
  isExporting,
  onClick,
}: {
  label: 'CSV' | 'PDF' | 'Tax PDF';
  exportType: 'csv' | 'pdf';
  isExporting: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isExporting}
      className="inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[11.5px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0] disabled:opacity-60"
    >
      {exportType === 'csv' ? (
        <Download className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.9} />
      ) : (
        <FileText className="h-3.5 w-3.5 text-[#475467]" strokeWidth={1.9} />
      )}
      <span>{isExporting ? 'Exporting...' : label}</span>
    </button>
  );
}

export function ViewReportButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3.5 py-2 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
    >
      <Eye className="h-3.5 w-3.5" strokeWidth={1.9} />
      <span>View Report</span>
    </button>
  );
}

interface OperationalReportCardProps {
  report: OperationalReportItem;
  isExporting: boolean;
  onExport: (report: OperationalReportItem) => void;
  onView: (report: OperationalReportItem) => void;
}

/**
 * Compact operational ledger/audit report card with circular icon, metric pill, export and view actions.
 */
export function OperationalReportCard({
  report,
  isExporting,
  onExport,
  onView,
}: OperationalReportCardProps) {
  const Icon = REPORT_ICONS[report.icon];

  return (
    <article className="flex flex-col justify-between rounded-[15px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EAECF0] bg-[#F7F8FA] text-[#101828]">
              <Icon className="h-4.5 w-4.5" strokeWidth={1.85} />
            </div>

            <div className="min-w-0">
              <h4 className="text-[13px] font-semibold leading-snug text-[#101828] sm:text-[13.5px]">
                {report.title}
              </h4>
              <div className="mt-1">
                <ReportMetricBadge label={report.metricBadge} />
              </div>
            </div>
          </div>
        </div>

        <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#667085]">
          {report.description}
        </p>
      </div>

      <div className="mt-3.5 flex items-center gap-2 border-t border-[#EAECF0] pt-3">
        <ExportFormatButton
          label={report.exportLabel}
          exportType={report.exportType}
          isExporting={isExporting}
          onClick={() => onExport(report)}
        />
        <ViewReportButton onClick={() => onView(report)} />
      </div>
    </article>
  );
}
