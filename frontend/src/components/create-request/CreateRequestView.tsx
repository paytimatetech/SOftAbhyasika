import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { REQUEST_TYPE_OPTIONS } from '../../data/mockCreateRequest';
import {
  createMyRequest,
  fetchMyMembership,
  type LiveStudentMembershipResponse,
} from '../../services/studentApi';
import type {
  CreateRequestAttachmentItem,
  StudentRequestTypeId,
} from '../../types/dashboard';
import {
  AdvanceNoticeCard,
  AttachmentUploadCard,
  DeskPolicyAccordion,
} from './AttachmentsAndPolicySection';
import {
  CreateRequestHeader,
  RequestProgressStrip,
} from './CreateRequestHeader';
import { RequestTypeSelectorGrid } from './RequestTypeSelectorGrid';
import {
  DesiredSeatCard,
  ReasonForRequestCard,
  SeatChangeDetailsSection,
} from './SeatAndReasonFormCards';

interface CreateRequestViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onTrackRequests: (requestId?: string) => void;
  onToast: (message: string) => void;
}

function mapTypeToApi(
  type: StudentRequestTypeId,
): 'SEAT_CHANGE' | 'SHIFT_CHANGE' | 'MEMBERSHIP_PAUSE' | 'DESK_VACATION' {
  if (type === 'pause') return 'MEMBERSHIP_PAUSE';
  if (type === 'vacate') return 'DESK_VACATION';
  if (type === 'shift-change') return 'SHIFT_CHANGE';
  return 'SEAT_CHANGE';
}

/**
 * Full-screen responsive Create Request & Student Request Submission screen (Live PostgreSQL).
 */
export function CreateRequestView({
  onBack,
  onProfileClick,
  onTrackRequests,
  onToast,
}: CreateRequestViewProps) {
  const [selectedType, setSelectedType] =
    useState<StudentRequestTypeId>('seat-change');
  const [vacantSeats, setVacantSeats] = useState<
    LiveStudentMembershipResponse['vacantSeats']
  >([]);
  const [desiredSeatLabel, setDesiredSeatLabel] = useState('');
  const [reason, setReason] = useState('');
  const [attachments, setAttachments] = useState<CreateRequestAttachmentItem[]>([]);
  const [policyExpanded, setPolicyExpanded] = useState(false);

  const [matrixOpen, setMatrixOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdInfo, setCreatedInfo] = useState<{
    id: string;
    code: string;
    typeLabel: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchMyMembership()
      .then((res) => {
        if (!active) return;
        setVacantSeats(res.vacantSeats);
        if (res.vacantSeats.length > 0) {
          setDesiredSeatLabel(res.vacantSeats[0].label);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async () => {
    if (reason.trim().length < 10) {
      onToast('Please enter at least 10 characters for your request reason');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createMyRequest({
        type: mapTypeToApi(selectedType),
        targetSeat:
          selectedType === 'seat-change' && desiredSeatLabel
            ? desiredSeatLabel
            : undefined,
        reason: reason.trim(),
      });
      setCreatedInfo({
        id: res.request.id,
        code: res.request.requestCode,
        typeLabel: res.request.typeLabel,
      });
      onToast(`Request ${res.request.requestCode} submitted for desk review`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedMeta =
    REQUEST_TYPE_OPTIONS.find((r) => r.id === selectedType) ??
    REQUEST_TYPE_OPTIONS[2];

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-12">
      <CreateRequestHeader onBack={onBack} onProfileClick={onProfileClick} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <RequestProgressStrip />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="space-y-4 lg:col-span-6">
            <RequestTypeSelectorGrid
              selectedType={selectedType}
              onSelectType={setSelectedType}
            />

            <SeatChangeDetailsSection selectedType={selectedType} />

            {selectedType === 'seat-change' && (
              <DesiredSeatCard
                desiredSeatLabel={desiredSeatLabel || 'Select a vacant seat'}
                onOpenMatrix={() => setMatrixOpen(true)}
              />
            )}

            <ReasonForRequestCard reason={reason} onChangeReason={setReason} />
          </div>

          <div className="space-y-4 lg:col-span-6">
            <AttachmentUploadCard
              attachments={attachments}
              onAddAttachment={(item) => setAttachments((prev) => [...prev, item])}
              onRemoveAttachment={(id) =>
                setAttachments((prev) => prev.filter((a) => a.id !== id))
              }
            />

            <DeskPolicyAccordion
              isExpanded={policyExpanded}
              onToggle={() => setPolicyExpanded((v) => !v)}
            />

            <AdvanceNoticeCard />

            <section aria-label="Submit Request" className="pt-2 text-center">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="inline-flex h-[46px] w-full items-center justify-center rounded-full bg-[#030B20] px-6 text-[13px] font-semibold text-white shadow-[0_3px_10px_rgba(3,11,32,0.18)] transition-colors hover:bg-[#101828] disabled:opacity-70"
              >
                {submitting ? 'Submitting Request...' : 'Submit Request'}
              </button>

              <p className="mt-2.5 text-[11px] text-[#667085]">
                You can track status and response timeline in{' '}
                <button
                  type="button"
                  onClick={() => onTrackRequests()}
                  className="font-semibold text-[#101828] underline-offset-2 hover:underline"
                >
                  Requests
                </button>
                .
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Live Vacant Seat Matrix Picker Modal */}
      {matrixOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setMatrixOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  LIVE VACANCY MATRIX
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Select Desired Seat ({vacantSeats.length} free)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMatrixOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {vacantSeats.length === 0 ? (
              <p className="py-6 text-center text-[12px] text-[#667085]">
                No vacant seats are listed right now. Submit your request and front desk
                will assign the next opening.
              </p>
            ) : (
              <div className="mt-4 grid max-h-[300px] grid-cols-2 gap-2.5 overflow-y-auto">
                {vacantSeats.map((seat) => {
                  const isSelected = desiredSeatLabel === seat.label;
                  return (
                    <button
                      key={seat.id}
                      type="button"
                      onClick={() => {
                        setDesiredSeatLabel(seat.label);
                        setMatrixOpen(false);
                        onToast(`Selected ${seat.code}`);
                      }}
                      className={`rounded-[12px] border p-3 text-left transition-all ${
                        isSelected
                          ? 'border-[#101828] bg-[#101828] text-white'
                          : 'border-[#A6F4C5] bg-[#EAF8F0]/60 text-[#101828] hover:border-[#12B76A]'
                      }`}
                    >
                      <p className="text-[13px] font-bold">{seat.code}</p>
                      <p
                        className={`mt-0.5 text-[10.5px] ${
                          isSelected ? 'text-[#D0D5DD]' : 'text-[#667085]'
                        }`}
                      >
                        {seat.hallName}
                        {seat.isAcZone ? ' • AC' : ''}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Request Submitted Confirmation Modal */}
      {createdInfo && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <div className="w-full max-w-sm rounded-t-[20px] bg-white p-5 text-center shadow-2xl sm:rounded-[18px]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF8F0] text-[#12B76A]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-[16px] font-semibold text-[#101828]">
              Request Submitted!
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">
              {selectedMeta.title} ({createdInfo.code}) has been queued for front desk
              verification.
            </p>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCreatedInfo(null);
                  onBack();
                }}
                className="flex-1 rounded-full border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = createdInfo.id;
                  setCreatedInfo(null);
                  onTrackRequests(id);
                }}
                className="flex-1 rounded-full bg-[#101828] py-2.5 text-[12px] font-semibold text-white"
              >
                Track Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
