import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import {
  FACILITY_CATEGORIES,
  FACILITY_LOCATION_PRESETS,
} from '../../data/mockCreateFacilityTicket';
import {
  createMyFacilityTicket,
  fetchMyFacilityTickets,
} from '../../services/studentApi';
import type {
  FacilityPhotoAttachment,
  FacilityTicketCategoryId,
  FacilityUrgencyId,
} from '../../types/dashboard';
import {
  CategorySelectorGrid,
  LocationDetailsCard,
} from './CategoryAndLocationCards';
import { CreateFacilityHeader } from './CreateFacilityHeader';
import {
  IssueDescriptionCard,
  PrioritySelectorSection,
} from './DescriptionAndPriorityCards';
import { PhotoAttachmentSection } from './PhotoAttachmentSection';

interface CreateFacilityTicketViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onTicketSubmitted: (summary: {
    id?: string;
    category: string;
    location: string;
    urgency: string;
  }) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Create Facility Ticket / Report an Issue screen (Live PostgreSQL).
 */
export function CreateFacilityTicketView({
  onBack,
  onProfileClick,
  onTicketSubmitted,
  onToast,
}: CreateFacilityTicketViewProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<FacilityTicketCategoryId>('ac');
  const [room, setRoom] = useState('Main Branch');
  const [seat, setSeat] = useState('Common Area');
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<FacilityUrgencyId>('medium');
  const [attachments, setAttachments] = useState<FacilityPhotoAttachment[]>([]);

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<{
    id: string;
    ticketCode: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchMyFacilityTickets()
      .then((res) => {
        if (!active) return;
        setRoom(res.defaultHall);
        setSeat(res.defaultSeat);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categoryLabel =
    FACILITY_CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? 'Other';

  const handleSubmitTicket = async () => {
    if (description.trim().length < 10) {
      onToast('Issue description must be at least 10 characters');
      return;
    }
    setSubmitting(true);
    try {
      const apiCat = selectedCategory.toUpperCase() as
        | 'AC'
        | 'ELECTRICAL'
        | 'WIFI'
        | 'CLEANING'
        | 'FURNITURE'
        | 'OTHER';
      const apiPriority = urgency.toUpperCase() as 'LOW' | 'MEDIUM' | 'HIGH';
      const res = await createMyFacilityTicket({
        category: apiCat,
        priority: apiPriority,
        title: `${categoryLabel} issue at ${seat}`,
        location: `${room} • ${seat}`,
        description: description.trim(),
      });
      setCreatedTicket({ id: res.ticket.id, ticketCode: res.ticket.ticketCode });
      onToast(`Ticket ${res.ticket.ticketCode} dispatched to Floor Operations`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to submit facility ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <CreateFacilityHeader onBack={onBack} onProfileClick={onProfileClick} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-5 pt-5 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="space-y-5 lg:col-span-6">
            <CategorySelectorGrid
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />

            <LocationDetailsCard
              room={room}
              seat={seat}
              onChangeLocation={() => setLocationModalOpen(true)}
            />

            <IssueDescriptionCard
              description={description}
              onChangeDescription={setDescription}
            />
          </div>

          <div className="space-y-5 lg:col-span-6">
            <PrioritySelectorSection
              selectedUrgency={urgency}
              onSelectUrgency={setUrgency}
            />

            <PhotoAttachmentSection
              attachments={attachments}
              onAddPhoto={(item) => setAttachments((prev) => [...prev, item])}
              onRemovePhoto={(id) =>
                setAttachments((prev) => prev.filter((a) => a.id !== id))
              }
            />

            <section aria-label="Submit Ticket" className="pt-2 text-center">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmitTicket()}
                className="inline-flex h-[56px] w-full items-center justify-center gap-2 rounded-full bg-black px-6 text-[14px] font-semibold text-white shadow-[0_6px_18px_rgba(0,0,0,0.2)] transition-colors hover:bg-[#101828] disabled:opacity-60"
              >
                <span>{submitting ? 'Submitting Ticket…' : 'Submit Ticket'}</span>
                <ArrowRight className="h-4.5 w-4.5" strokeWidth={2} />
              </button>

              <p className="mt-3 text-[11px] text-[#667085]">
                Our floor operations manager will be notified immediately.
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Location Selector Modal */}
      {locationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setLocationModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  SELECT HALL &amp; DESK
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Change Issue Location
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {FACILITY_LOCATION_PRESETS.map((loc) => {
                const isSelected = loc.room === room && loc.seat === seat;
                return (
                  <button
                    key={loc.seat}
                    type="button"
                    onClick={() => {
                      setRoom(loc.room);
                      setSeat(loc.seat);
                      setLocationModalOpen(false);
                      onToast(`Updated location to ${loc.room} • ${loc.seat}`);
                    }}
                    className={`flex w-full items-center justify-between rounded-[12px] border p-3 text-left ${
                      isSelected
                        ? 'border-[#101828] bg-[#101828] text-white'
                        : 'border-[#EAECF0] bg-[#F7F8FA] text-[#101828]'
                    }`}
                  >
                    <span className="text-[12.5px] font-semibold">{loc.room}</span>
                    <span className="text-[11.5px] font-bold">{loc.seat}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Ticket Submitted Confirmation Modal */}
      {createdTicket && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <div className="w-full max-w-sm rounded-t-[20px] bg-white p-5 text-center shadow-2xl sm:rounded-[18px]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF8F0] text-[#12B76A]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-[16px] font-semibold text-[#101828]">
              Ticket {createdTicket.ticketCode} Dispatched!
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">
              {categoryLabel} issue at {room} ({seat}) has been assigned to your branch
              maintenance crew.
            </p>
            <button
              type="button"
              onClick={() => {
                const id = createdTicket.id;
                setCreatedTicket(null);
                onTicketSubmitted({
                  id,
                  category: categoryLabel,
                  location: `${room} • ${seat}`,
                  urgency,
                });
              }}
              className="mt-4 w-full rounded-full bg-black py-2.5 text-[12.5px] font-semibold text-white"
            >
              View Facility Tickets
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
