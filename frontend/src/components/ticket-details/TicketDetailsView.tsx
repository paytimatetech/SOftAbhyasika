import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Wrench } from 'lucide-react';
import {
  fetchMyFacilityTicketDetail,
  fetchMyFacilityTickets,
  postMyFacilityTicketReply,
  type LiveStudentFacilityTicketDetail,
} from '../../services/studentApi';
import type { TicketStaffMessage } from '../../types/dashboard';
import {
  FollowUpComposerCard,
  StaffResponsesCard,
} from './StaffResponsesAndFollowUp';
import {
  PriorityMaintenanceBanner,
  TicketDetailsHeader,
} from './TicketDetailsHeader';

interface TicketDetailsViewProps {
  selectedTicketId?: string | null;
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Live Maintenance Ticket Details screen connected to PostgreSQL.
 */
export function TicketDetailsView({
  selectedTicketId,
  onBack,
  onProfileClick,
  onToast,
}: TicketDetailsViewProps) {
  const [ticket, setTicket] = useState<LiveStudentFacilityTicketDetail | null>(null);
  const [messages, setMessages] = useState<TicketStaffMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [followUpNote, setFollowUpNote] = useState('');
  const [attachedPhotoName, setAttachedPhotoName] = useState<string | null>(null);

  const loadTicket = useCallback(async () => {
    setLoading(true);
    try {
      let targetId = selectedTicketId ?? null;
      if (!targetId) {
        const list = await fetchMyFacilityTickets();
        targetId = list.tickets[0]?.id ?? null;
      }
      if (!targetId) {
        setTicket(null);
        setMessages([]);
        return;
      }
      const res = await fetchMyFacilityTicketDetail(targetId);
      setTicket(res.ticket);
      setMessages(res.ticket.messages);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load ticket details');
    } finally {
      setLoading(false);
    }
  }, [selectedTicketId, onToast]);

  useEffect(() => {
    void loadTicket();
  }, [loadTicket]);

  const handleSendFollowUp = async () => {
    if (!ticket || sending) return;
    const trimmed = followUpNote.trim();
    if (!trimmed) {
      onToast('Enter a note for the technician before sending');
      return;
    }

    const fullMsg = attachedPhotoName
      ? `${trimmed} (Attachment noted: ${attachedPhotoName})`
      : trimmed;

    setSending(true);
    try {
      const res = await postMyFacilityTicketReply(ticket.id, fullMsg);
      setMessages((prev) => [...prev, res.message]);
      setFollowUpNote('');
      setAttachedPhotoName(null);
      onToast('Follow-up message sent to maintenance team');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to send reply');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <TicketDetailsHeader
        onBack={onBack}
        onProfileClick={onProfileClick}
        onToast={onToast}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {loading ? (
          <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center text-[13px] text-[#667085]">
            Loading ticket thread…
          </div>
        ) : !ticket ? (
          <div className="rounded-[16px] border border-[#EAECF0] bg-white p-8 text-center">
            <Wrench className="mx-auto h-7 w-7 text-[#98A2B3]" strokeWidth={1.75} />
            <p className="mt-2.5 text-[14px] font-semibold text-[#101828]">
              No Ticket Selected
            </p>
            <p className="mt-1 text-[12px] text-[#667085]">
              Report an issue from Facilities to view live technician replies here.
            </p>
          </div>
        ) : (
          <>
            <PriorityMaintenanceBanner />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
              {/* Left Column: Ticket Info + Description */}
              <div className="space-y-4 lg:col-span-6">
                <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAECF0] pb-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#2684E8]">
                        Ticket {ticket.ticketCode} • {ticket.categoryLabel}
                      </p>
                      <h2 className="mt-0.5 text-[16px] font-semibold text-[#101828]">
                        {ticket.title}
                      </h2>
                    </div>
                    <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#3538CD]">
                      {ticket.status}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
                    <div>
                      <p className="text-[10.5px] text-[#667085]">Location</p>
                      <p className="font-semibold text-[#101828]">{ticket.location}</p>
                    </div>
                    <div>
                      <p className="text-[10.5px] text-[#667085]">Submitted</p>
                      <p className="font-semibold text-[#101828]">{ticket.submittedAt}</p>
                    </div>
                  </div>

                  <div className="mt-3 rounded-[10px] bg-[#F7F8FA] p-3 text-[12.5px] text-[#344054]">
                    {ticket.description}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                        ticket.priority === 'High'
                          ? 'bg-[#FEE4E2] text-[#F04438]'
                          : ticket.priority === 'Low'
                            ? 'bg-[#EAF8F0] text-[#12B76A]'
                            : 'bg-[#FFF4E5] text-[#B54708]'
                      }`}
                    >
                      {ticket.priority} Priority
                    </span>
                    <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#475467]">
                      Updated {ticket.updatedAt}
                    </span>
                  </div>
                </section>

                <section className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-5">
                  <h3 className="text-[13.5px] font-semibold text-[#101828]">
                    Resolution Timeline
                  </h3>
                  <div className="mt-3 space-y-3 text-[12px]">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" />
                      <div>
                        <p className="font-semibold text-[#101828]">Ticket Logged</p>
                        <p className="text-[11px] text-[#667085]">{ticket.submittedAt}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2684E8]" />
                      <div>
                        <p className="font-semibold text-[#101828]">
                          Current Status: {ticket.status}
                        </p>
                        <p className="text-[11px] text-[#667085]">
                          {messages.length} conversation update(s)
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column: Live Staff Responses + Follow-up */}
              <div className="space-y-4 lg:col-span-6">
                <StaffResponsesCard messages={messages} />
                <FollowUpComposerCard
                  note={followUpNote}
                  onChangeNote={setFollowUpNote}
                  attachedPhotoName={attachedPhotoName}
                  onAttachPhoto={(name) => {
                    setAttachedPhotoName(name);
                    onToast(`Attached ${name}`);
                  }}
                  onSendMessage={() => void handleSendFollowUp()}
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
