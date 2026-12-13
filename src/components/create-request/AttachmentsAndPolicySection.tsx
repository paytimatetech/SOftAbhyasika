import {
  ChevronDown,
  CloudUpload,
  FileText,
  Info,
  Settings,
  X,
} from 'lucide-react';
import { useRef } from 'react';
import type { CreateRequestAttachmentItem } from '../../types/dashboard';

interface AttachmentUploadCardProps {
  attachments: CreateRequestAttachmentItem[];
  onAddAttachment: (item: CreateRequestAttachmentItem) => void;
  onRemoveAttachment: (id: string) => void;
}

/**
 * Optional supporting document uploader with dashed dropzone and ready-state attachment rows.
 */
export function AttachmentUploadCard({
  attachments,
  onAddAttachment,
  onRemoveAttachment,
}: AttachmentUploadCardProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  return (
    <section
      aria-label="Attachment Upload"
      className="rounded-[15px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#101828]">
          ATTACHMENT (OPTIONAL)
        </span>
        <span className="text-[10px] font-medium text-[#667085]">PDF, PNG, JPG</span>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const sizeMb = Math.max(0.1, file.size / (1024 * 1024)).toFixed(1);
          onAddAttachment({
            id: `att-${Date.now()}`,
            fileName: file.name,
            metaText: `${sizeMb} MB • Ready`,
          });
        }}
      />

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="mt-3 flex w-full flex-col items-center justify-center rounded-[13px] border border-dashed border-[#D0D5DD] bg-[#F2F4F7] px-4 py-5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#F7F8FA]"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
          <CloudUpload className="h-4.5 w-4.5" strokeWidth={1.9} />
        </span>

        <p className="mt-2.5 text-[12px] font-semibold text-[#101828]">
          Tap to upload supporting document.
        </p>
        <p className="mt-0.5 text-[10px] text-[#667085]">
          Medical slip, company shift letter, or hall photo (Max 5MB).
        </p>
      </button>

      {attachments.length > 0 && (
        <div className="mt-3 space-y-2">
          {attachments.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between gap-2.5 rounded-[11px] border border-[#EAECF0] bg-white p-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#F2F4F7] text-[#101828]">
                  <FileText className="h-4 w-4" strokeWidth={1.85} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11.5px] font-semibold text-[#101828]">
                    {file.fileName}
                  </p>
                  <p className="text-[10px] font-medium text-[#12B76A]">{file.metaText}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRemoveAttachment(file.id)}
                aria-label={`Remove ${file.fileName}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#667085] transition-colors hover:bg-[#F2F4F7] hover:text-[#101828]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Expandable Desk Policy & Requirements accordion card.
 */
export function DeskPolicyAccordion({
  isExpanded,
  onToggle,
}: {
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <section
      aria-label="Desk Policy and Requirements"
      className="overflow-hidden rounded-[13px] border border-[#EAECF0] bg-[#F2F4F7]"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-[#475467]" strokeWidth={1.9} />
          <span className="text-[12px] font-semibold text-[#101828]">
            Desk Policy &amp; Requirements
          </span>
        </div>

        <ChevronDown
          className={`h-4 w-4 text-[#667085] transition-transform ${
            isExpanded ? 'rotate-180' : ''
          }`}
          strokeWidth={2}
        />
      </button>

      {isExpanded && (
        <div className="space-y-1.5 border-t border-[#EAECF0] bg-white px-3.5 py-3 text-[11px] leading-relaxed text-[#475467]">
          <p>• Seat relocations are subject to live vacancy &amp; power socket audit.</p>
          <p>• Temporary freezes require a minimum 7-day pause window.</p>
          <p>• Desk changes take effect from the next shift cycle after approval.</p>
        </div>
      )}
    </section>
  );
}

/**
 * White Advance Notice informational card below the policy accordion.
 */
export function AdvanceNoticeCard() {
  return (
    <section
      aria-label="Advance Notice Information"
      className="rounded-[15px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF4E5] text-[#F79009]">
          <Info className="h-4 w-4" strokeWidth={2} />
        </span>

        <div>
          <h3 className="text-[12.5px] font-semibold text-[#101828]">Advance Notice</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-[#667085]">
            Desk relocations and pauses require minimum 24-hour advance notice. Dates must
            fall within your active cycle.
          </p>
        </div>
      </div>
    </section>
  );
}
