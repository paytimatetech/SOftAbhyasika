import {
  MessageCircle,
  MessageSquare,
  Paperclip,
  Send,
  Wrench,
} from 'lucide-react';
import { useRef } from 'react';
import type { TicketStaffMessage } from '../../types/dashboard';

export function StaffResponsesCard({
  messages,
}: {
  messages: TicketStaffMessage[];
}) {
  return (
    <section
      aria-label="Staff Responses and Updates"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#EAECF0] pb-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
          <h3 className="text-[13.5px] font-semibold text-[#101828]">
            Staff Responses &amp; Updates
          </h3>
        </div>
        <span className="text-[10.5px] font-medium text-[#667085]">
          {messages.length} {messages.length === 1 ? 'Message' : 'Messages'}
        </span>
      </div>

      <div className="mt-3.5 space-y-3">
        {messages.map((msg) => (
          <article
            key={msg.id}
            className={`rounded-[13px] border p-3.5 ${
              msg.isStudentReply
                ? 'border-[#B2DDFF] bg-[#EFF8FF]/70'
                : 'border-[#EAECF0] bg-[#F2F4F7]'
            }`}
          >
            {/* Sender Meta */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                    msg.isStudentReply ? 'bg-[#2684E8]' : 'bg-[#101828]'
                  }`}
                >
                  {msg.initials}
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[12.5px] font-semibold text-[#101828]">
                      {msg.senderName}
                    </span>
                    {msg.roleBadge && (
                      <span className="rounded bg-[#101828] px-1.5 py-0.5 text-[9px] font-bold tracking-[0.04em] text-white">
                        {msg.roleBadge}
                      </span>
                    )}
                    {msg.officialBadge && (
                      <span className="rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[9.5px] font-semibold text-[#2684E8]">
                        {msg.officialBadge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[10px] text-[#667085]">{msg.timeText}</p>
                </div>
              </div>
            </div>

            {/* Message Content */}
            <p className="mt-2.5 border-t border-[#EAECF0] pt-2.5 text-[12px] leading-relaxed text-[#101828]">
              {msg.message}
            </p>

            {msg.technicianFooter && (
              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-semibold text-[#475467]">
                <Wrench className="h-3.5 w-3.5 text-[#2684E8]" strokeWidth={1.9} />
                <span>{msg.technicianFooter}</span>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

interface FollowUpComposerCardProps {
  note: string;
  onChangeNote: (val: string) => void;
  attachedPhotoName: string | null;
  onAttachPhoto: (name: string) => void;
  onSendMessage: () => void;
}

/**
 * Add Details or Follow-up card with multiline light-grey textarea, Add Photo trigger, and Send Message action.
 */
export function FollowUpComposerCard({
  note,
  onChangeNote,
  attachedPhotoName,
  onAttachPhoto,
  onSendMessage,
}: FollowUpComposerCardProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  return (
    <section
      aria-label="Add Details or Follow-up"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
        <h3 className="text-[13.5px] font-semibold text-[#101828]">
          Add Details or Follow-up
        </h3>
      </div>

      <p className="mt-1 text-[11px] text-[#667085]">
        Have more details or an update? You can message facility staff directly.
      </p>

      <textarea
        rows={3}
        value={note}
        onChange={(e) => onChangeNote(e.target.value)}
        placeholder="Write a note for the technician (e.g., 'Compressor makes buzzing sound')..."
        className="mt-3 w-full resize-none rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12px] leading-relaxed text-[#101828] placeholder:text-[#98A2B3] focus:border-[#2684E8] focus:bg-white focus:outline-none"
      />

      {attachedPhotoName && (
        <p className="mt-1.5 text-[10.5px] font-medium text-[#12B76A]">
          Attached: {attachedPhotoName}
        </p>
      )}

      <input
        ref={fileRef}
        type="file"
        accept=".png,.jpg,.jpeg,.heic"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onAttachPhoto(file.name);
        }}
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[11.5px] font-semibold text-[#344054] transition-colors hover:bg-[#EAECF0]"
        >
          <Paperclip className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span>Add Photo</span>
        </button>

        <button
          type="button"
          onClick={onSendMessage}
          className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white shadow-[0_2px_6px_rgba(16,24,40,0.14)] transition-colors hover:bg-[#1D2939]"
        >
          <Send className="h-3.5 w-3.5" strokeWidth={1.9} />
          <span>Send Message</span>
        </button>
      </div>
    </section>
  );
}
