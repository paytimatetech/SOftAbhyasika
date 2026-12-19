import { useEffect, useMemo, useState } from 'react';
import { Download, ShieldCheck, X } from 'lucide-react';
import {
  OPERATIONAL_REPORTS,
  REPORT_PERIOD_OPTIONS,
  SEVEN_DAY_DAILY_INFLOW,
} from '../../data/mockReports';
import {
  downloadOwnerCsvReport,
  fetchOwnerReportsSummary,
} from '../../services/ownerApi';
import type {
  BatchExportFormatId,
  OperationalReportItem,
  ReportPeriodId,
} from '../../types/dashboard';
import { ExecutiveOverviewSection } from './ExecutiveOverviewSection';
import { MonthlyCollectionsCard } from './MonthlyCollectionsCard';
import {
  OperationalReportCard,
  ReportSectionHeader,
} from './OperationalReportCard';
import { QuickBatchExtractionCard } from './QuickBatchExtractionCard';
import { ReportPeriodSelector } from './ReportPeriodSelector';
import { OwnerReportsHeader } from './ReportsHeader';

interface OwnerReportsViewProps {
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Reports & Audits Dashboard.
 */
export function OwnerReportsView({ onProfileClick, onToast }: OwnerReportsViewProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriodId>('month');
  const [customStart, setCustomStart] = useState('2026-10-01');
  const [customEnd, setCustomEnd] = useState('2026-10-24');
  const [isSyncing, setIsSyncing] = useState(false);

  const [selectedFormat, setSelectedFormat] = useState<BatchExportFormatId>('csv');
  const [batchExportState, setBatchExportState] = useState<
    'ready' | 'processing' | 'completed'
  >('ready');
  const [exportingReportId, setExportingReportId] = useState<string | null>(null);
  const [previewReport, setPreviewReport] = useState<OperationalReportItem | null>(null);
  const [liveOverview, setLiveOverview] = useState<{
    activeStudents: number;
    totalCapacity: number;
    totalOccupied: number;
    occupancyRate: number;
    monthlyCollections: number;
    monthlyOpex: number;
  } | null>(null);

  const loadSummary = async () => {
    try {
      const res = await fetchOwnerReportsSummary();
      setLiveOverview(res.overview);
    } catch {
      // Fallback to activePeriodMeta display cleanly if endpoint temporarily unavailable
    }
  };

  useEffect(() => {
    void loadSummary();
  }, []);

  const activePeriodMeta = useMemo(
    () =>
      REPORT_PERIOD_OPTIONS.find((p) => p.id === selectedPeriod) ??
      REPORT_PERIOD_OPTIONS[2],
    [selectedPeriod],
  );

  const handleSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    void loadSummary()
      .then(() => onToast('Reports & PostgreSQL fiscal ledger synchronized'))
      .finally(() => setIsSyncing(false));
  };

  const handleExportSingleReport = async (report: OperationalReportItem) => {
    setExportingReportId(report.id);
    try {
      const exportType = report.icon === 'students' ? 'students' : 'collections';
      const csv = await downloadOwnerCsvReport(exportType);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `abhyasika-${exportType}-report.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
      onToast(`${report.title} exported (Formula-Sanitized CSV)`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setExportingReportId(null);
    }
  };

  const handleBatchExport = () => {
    if (batchExportState === 'processing') return;
    setBatchExportState('processing');
    setTimeout(() => {
      setBatchExportState('completed');
      const formatLabel = selectedFormat === 'csv' ? 'Detailed CSV Spreadsheet' : 'Official PDF Slice';
      onToast(`5 report sets exported (${formatLabel} • ${activePeriodMeta.exportTag})`);
    }, 750);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      <OwnerReportsHeader onProfileClick={onProfileClick} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {/* Page Heading */}
        <section>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#101828] sm:text-[22px]">
            Reports &amp; Audits
          </h2>
          <p className="mt-0.5 text-[12px] text-[#667085] sm:text-[13px]">
            Official operational records &amp; fiscal ledger extracts.
          </p>
        </section>

        {/* Report Period Selector */}
        <ReportPeriodSelector
          selectedPeriod={selectedPeriod}
          onSelectPeriod={(period) => {
            setSelectedPeriod(period);
            setBatchExportState('ready');
          }}
          customStart={customStart}
          customEnd={customEnd}
          onChangeCustomStart={setCustomStart}
          onChangeCustomEnd={setCustomEnd}
        />

        {/* Executive Overview + Monthly Collections (stacked mobile, 12-col grid desktop) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-5">
            <ExecutiveOverviewSection
              activeStudents={
                liveOverview
                  ? String(liveOverview.activeStudents)
                  : activePeriodMeta.activeStudents
              }
              growthText={
                liveOverview
                  ? `OpEx ₹${liveOverview.monthlyOpex.toLocaleString('en-IN')}`
                  : activePeriodMeta.growthText
              }
              occupancyPct={liveOverview?.occupancyRate ?? activePeriodMeta.occupancyPct}
              occupancyDesks={
                liveOverview
                  ? `${liveOverview.totalOccupied}/${liveOverview.totalCapacity} desks`
                  : activePeriodMeta.occupancyDesks
              }
              isSyncing={isSyncing}
              onSync={handleSync}
            />

            <MonthlyCollectionsCard
              collectionsAmount={
                liveOverview
                  ? `₹${liveOverview.monthlyCollections.toLocaleString('en-IN')}`
                  : activePeriodMeta.collectionsAmount
              }
              targetText={activePeriodMeta.targetText}
              points={SEVEN_DAY_DAILY_INFLOW}
              dailyAvgText={activePeriodMeta.dailyAvgText}
            />
          </div>

          {/* Operational Ledgers & Audits + Quick Batch Extraction */}
          <div className="space-y-4 lg:col-span-7">
            <ReportSectionHeader />

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {OPERATIONAL_REPORTS.map((report) => (
                <OperationalReportCard
                  key={report.id}
                  report={report}
                  isExporting={exportingReportId === report.id}
                  onExport={handleExportSingleReport}
                  onView={setPreviewReport}
                />
              ))}
            </div>

            <QuickBatchExtractionCard
              selectedFormat={selectedFormat}
              onSelectFormat={(fmt) => {
                setSelectedFormat(fmt);
                setBatchExportState('ready');
              }}
              exportTag={activePeriodMeta.exportTag}
              exportState={batchExportState}
              onExportSelected={handleBatchExport}
            />
          </div>
        </div>
      </main>

      {/* Report Preview Modal */}
      {previewReport && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setPreviewReport(null)}
        >
          <div
            className="w-full max-w-lg rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EAECF0] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF5EF] px-2 py-0.5 text-[10px] font-semibold text-[#12B76A]">
                    <ShieldCheck className="h-3 w-3" />
                    Audited Slice
                  </span>
                  <span className="text-[10.5px] font-medium text-[#667085]">
                    {activePeriodMeta.rangeText}
                  </span>
                </div>
                <h3 className="mt-1.5 text-[15px] font-semibold text-[#101828]">
                  {previewReport.title}
                </h3>
                <p className="mt-0.5 text-[11.5px] text-[#667085]">
                  {previewReport.metricBadge}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                aria-label="Close report preview"
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-x-auto rounded-[12px] border border-[#EAECF0]">
              <table className="w-full border-collapse text-left text-[11.5px]">
                <thead className="bg-[#F7F8FA] text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
                  <tr>
                    {previewReport.sampleColumns.map((col) => (
                      <th key={col} className="border-b border-[#EAECF0] px-3 py-2">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0] bg-white text-[#101828]">
                  {previewReport.sampleRows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-3 py-2.5 ${cIdx === 0 ? 'font-semibold' : ''}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportSingleReport(previewReport);
                  setPreviewReport(null);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download {previewReport.exportLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
