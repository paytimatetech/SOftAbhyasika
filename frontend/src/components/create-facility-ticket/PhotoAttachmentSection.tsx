import { Camera, Fan, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import type { FacilityPhotoAttachment } from '../../types/dashboard';

interface PhotoAttachmentSectionProps {
  attachments: FacilityPhotoAttachment[];
  onAddPhoto: (item: FacilityPhotoAttachment) => void;
  onRemovePhoto: (id: string) => void;
}

/**
 * Photo upload card paired with file attachment preview rows.
 */
export function PhotoAttachmentSection({
  attachments,
  onAddPhoto,
  onRemovePhoto,
}: PhotoAttachmentSectionProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <section aria-label="Attach Photo" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-[#101828]">
          Attach Photo <span className="text-[12px] font-normal text-[#667085]">(Recommended)</span>
        </h2>
        <span className="text-[11px] font-medium text-[#667085]">
          {attachments.length} {attachments.length === 1 ? 'attachment' : 'attachments'}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.heic"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const sizeMb = Math.max(0.1, file.size / (1024 * 1024)).toFixed(1);
          onAddPhoto({
            id: `fpa-${Date.now()}`,
            fileName: file.name,
            fileSize: `${sizeMb} MB`,
            statusText: 'Uploaded just now',
          });
        }}
      />

      {/* White Upload Dropzone Card */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full flex-col items-center justify-center rounded-[16px] border border-dashed border-[#D0D5DD] bg-white px-4 py-5 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors hover:border-[#2684E8] hover:bg-[#F9FAFB]"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2F4F7] text-[#101828]">
          <Camera className="h-5 w-5" strokeWidth={1.85} />
        </span>

        <p className="mt-2.5 text-[12.5px] font-semibold text-[#101828]">
          Add photo or snap inspection image.
        </p>
        <p className="mt-0.5 text-[10.5px] text-[#667085]">
          Supports PNG, JPG, HEIC up to 10MB.
        </p>
      </button>

      {/* Attachment Preview Cards */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EAECF0] bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F4F9E8] text-[#101828]">
                  <Fan className="h-4.5 w-4.5" strokeWidth={1.85} />
                </span>

                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold text-[#101828]">
                    {file.fileName}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-[#667085]">
                    {file.fileSize} •{' '}
                    <span className="font-semibold text-[#12B76A]">
                      {file.statusText}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRemovePhoto(file.id)}
                aria-label={`Delete ${file.fileName}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#667085] transition-colors hover:bg-[#FEE4E2] hover:text-[#F04438]"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.9} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
