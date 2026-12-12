import { CheckCircle2, Download, FileSpreadsheet, FileText, ShieldCheck } from 'lucide-react';
import type { BatchExportFormatId } from '../../types/dashboard';

interface ExportFormatRadioOptionProps {
  id: BatchExportFormatId;
  title: string;
  description: string;
  isSelected: boolean;
  onSelect: (id: BatchExportFormatId) => void;
}

function ExportFormatRadioOption({
  id,
  title,
  description,
  isSelected,
  onSelect,
}: ExportFormatRadioOptionProps) {
  const Icon = id === 'csv' ? FileSpreadsheet : FileText;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={() => onSelect(id)}
      className={`flex w-full items-center justify-between gap-3 rounded-[12px] border p-3 text-left transition-all ${
        isSelected
          ? 'border-[#101828] bg-[#F7F8FA] shadow-[0_1px_2px_rgba(16,24,40,0.06)]'
          : 'border-[#EAECF0] bg-white hover:bg-[#F9FAFB]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
            isSelected ? 'bg-[#101828] text-white' : 'bg-[#F2F4F7] text-[#475467]'
          }`}
        >
          <Icon className="h-4 w-4" strokeWidth={1.9} />
        </div>

        <div className="min-w-0">
          <p className="text-[12.5px] font-semibold text-[#101828]">{title}</p>
          <p className="text-[10.5px] text-[#667085]">{description}</p>
        </div>
      </div>

      <span
        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
          isSelected ? 'border-[#101828] bg-[#101828]' : 'border-[#D0D5DD] bg-white'
        }`}
      >
        {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
    </button>
  );
}

interface QuickBatchExtractionCardProps {
  selectedFormat: BatchExportFormatId;
  onSelectFormat: (format: BatchExportFormatId) => void;
  exportTag: string;
  exportState: 'ready' | 'processing' | 'completed';
  onExportSelected: () => void;
}

/**
 * Batch extraction control card with radio format options and Cashier POS #04 audit footer.
 */
export function QuickBatchExtractionCard({
  selectedFormat,
  onSelectFormat,
  exportTag,
  exportState,
  onExportSelected,
}: QuickBatchExtractionCardProps) {
  return (
    <section
      aria-label="Quick Batch Extraction"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold text-[#101828]">Quick Batch Extraction</h3>
        <span className="rounded-full border border-[#A6F4C5] bg-[#EAF5EF] px-2.5 py-0.5 text-[10px] font-semibold text-[#12B76A]">
          Ready (5 sets)
        </span>
      </div>

      <div role="radiogroup" aria-label="Export format" className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <ExportFormatRadioOption
          id="csv"
          title="Detailed CSV Spreadsheet"
          description="Structured spreadsheet export."
          isSelected={selectedFormat === 'csv'}
          onSelect={onSelectFormat}
        />
        <ExportFormatRadioOption
          id="pdf"
          title="Official PDF Slice"
          description="Signed audit seal."
          isSelected={selectedFormat === 'pdf'}
          onSelect={onSelectFormat}
        />
      </div>

      <button
        type="button"
        onClick={onExportSelected}
        disabled={exportState === 'processing'}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[11px] bg-[#101828] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939] disabled:opacity-70"
      >
        {exportState === 'completed' ? (
          <>
            <CheckCircle2 className="h-4 w-4 text-[#12B76A]" strokeWidth={2.1} />
            <span>Exported ({exportTag})</span>
          </>
        ) : (
          <>
            <Download className="h-4 w-4" strokeWidth={2} />
            <span>
              {exportState === 'processing'
                ? 'Preparing Encrypted Archive...'
                : `Export Selected (${exportTag})`}
            </span>
          </>
        )}
      </button>

      <div className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10.5px] font-medium text-[#667085]">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#12B76A]" strokeWidth={2} />
        <span>Encrypted export log recorded under Cashier POS #04 audit trail.</span>
      </div>
    </section>
  );
}
