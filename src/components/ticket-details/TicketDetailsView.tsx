import { useState } from 'react';
import { X } from 'lucide-react';
import { INITIAL_TICKET_MESSAGES } from '../../data/mockTicketDetails';
import type { TicketStaffMessage } from '../../types/dashboard';
import { IssueTimelineCard } from './IssueTimelineCard';
import {
  FollowUpComposerCard,
  StaffResponsesCard,
} from './StaffResponsesAndFollowUp';
import {
  PriorityMaintenanceBanner,
  TicketDetailsHeader,
} from './TicketDetailsHeader';
import {
  EvidenceCard,
  LibraryAcEvidenceIllustration,
  TicketInfoCard,
} from './TicketInfoAndEvidence';

interface TicketDetailsViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Continuous single-screen Maintenance Ticket Details module (#1042) with no bottom nav bar.
 */
export function TicketDetailsView({
  onBack,
  onProfileClick,
  onToast,
}: TicketDetailsViewProps) {
  const [messages, setMessages] = useState<TicketStaffMessage[]>(
    INITIAL_TICKET_MESSAGES,
  );
  const [followUpNote, setFollowUpNote] = useState('');
  const [attachedPhotoName, setAttachedPhotoName] = useState<string | null>(null);
  const [evidenceZoomOpen, setEvidenceZoomOpen] = useState(false);

  const handleSendFollowUp = () => {
    const trimmed = followUpNote.trim();
    if (!trimmed) {
      onToast('Enter a note for the technician before sending');
      return;
    }

    const reply: TicketStaffMessage = {
      id: `msg-${Date.now()}`,
      initials: 'RS',
      senderName: 'Rahul Sharma',
      roleBadge: 'STUDENT',
      timeText: 'Just now • Today',
      message: attachedPhotoName
        ? `${trimmed} (Photo attached: ${attachedPhotoName})`
        : trimmed,
      isStudentReply: true,
    };

    setMessages((prev) => [...prev, reply]);
    setFollowUpNote('');
    setAttachedPhotoName(null);
    onToast('Follow-up message sent to Rajeev M. (HVAC Team)');
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <TicketDetailsHeader
        onBack={onBack}
        onProfileClick={onProfileClick}
        onToast={onToast}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <PriorityMaintenanceBanner />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Upper / Left Column: Ticket Info + Description & Evidence */}
          <div className="space-y-4 lg:col-span-6">
            <TicketInfoCard />
            <EvidenceCard onZoomEvidence={() => setEvidenceZoomOpen(true)} />
          </div>

          {/* Lower / Right Column: Issue Timeline + Staff Responses + Add Details */}
          <div className="space-y-4 lg:col-span-6">
            <IssueTimelineCard />
            <StaffResponsesCard messages={messages} />
            <FollowUpComposerCard
              note={followUpNote}
              onChangeNote={setFollowUpNote}
              attachedPhotoName={attachedPhotoName}
              onAttachPhoto={(name) => {
                setAttachedPhotoName(name);
                onToast(`Attached ${name}`);
              }}
              onSendMessage={handleSendFollowUp}
            />
          </div>
        </div>
      </main>

      {/* Evidence Lightbox Preview Modal */}
      {evidenceZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101828]/75 p-4 backdrop-blur-sm"
          onClick={() => setEvidenceZoomOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-[18px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] px-4 py-3">
              <div>
                <h3 className="text-[14px] font-semibold text-[#101828]">
                  Ticket #1042 • Evidence Photo
                </h3>
                <p className="text-[11px] text-[#667085]">
                  Room A • Seat A-24 (1.4 MB)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEvidenceZoomOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="aspect-[16/9] w-full bg-[#F2F4F7]">
              <LibraryAcEvidenceIllustration />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
