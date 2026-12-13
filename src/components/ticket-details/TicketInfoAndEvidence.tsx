import {
  Calendar,
  FileText,
  MapPin,
  Wrench,
  ZoomIn,
} from 'lucide-react';

/**
 * Ticket Information summary card for Ticket #1042.
 */
export function TicketInfoCard() {
  return (
    <section
      aria-label="Ticket Information"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      {/* Top Row */}
      <div className="flex items-start justify-between gap-2.5 border-b border-[#EAECF0] pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F2F4F7] text-[#101828]">
            <Wrench className="h-4 w-4" strokeWidth={1.9} />
          </span>
          <div className="min-w-0">
            <p className="text-[12px] font-semibold text-[#101828]">Ticket #1042</p>
            <p className="truncate text-[10.5px] font-medium text-[#667085]">
              Facilities &amp; Environment
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#2684E8]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2684E8]" />
          <span>In Progress</span>
        </span>
      </div>

      {/* Main Info */}
      <div className="mt-3.5">
        <h2 className="text-[16px] font-semibold text-[#101828]">AC not working</h2>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#667085]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#344054]">
            <MapPin className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.9} />
            <span>Room A • Seat A-24</span>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#667085]" strokeWidth={1.9} />
            <span>Submitted: 06 Oct • 08:15 AM</span>
          </span>
        </div>
      </div>

      {/* Bottom Badges */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#EAECF0] pt-3">
        <span className="rounded-full bg-[#FEE4E2] px-2.5 py-0.5 text-[10px] font-semibold text-[#F04438]">
          High Priority
        </span>
        <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#667085]">
          Read-only Tracking
        </span>
      </div>
    </section>
  );
}

/**
 * Architectural vector illustration showing modern library study tables, bookshelves, and wall-mounted AC unit.
 */
export function LibraryAcEvidenceIllustration() {
  return (
    <svg
      viewBox="0 0 640 340"
      className="h-full w-full object-cover"
      role="img"
      aria-label="Modern library study hall Room A showing study desks, bookshelves, and wall-mounted AC unit"
    >
      <defs>
        <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>

      {/* Wall & Floor */}
      <rect width="640" height="245" fill="url(#wallGrad)" />
      <rect y="245" width="640" height="95" fill="url(#floorGrad)" />

      {/* Wall-Mounted Split AC Unit */}
      <rect x="200" y="28" width="240" height="52" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="216" y="64" width="208" height="8" rx="3" fill="#475569" />
      <circle cx="418" cy="45" r="4" fill="#F79009" />
      <line x1="216" y1="45" x2="264" y2="45" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />

      {/* Left Bookshelves */}
      <rect x="28" y="88" width="128" height="162" rx="6" fill="#334155" />
      <rect x="38" y="102" width="108" height="32" fill="#475569" />
      <rect x="38" y="144" width="108" height="32" fill="#475569" />
      <rect x="38" y="186" width="108" height="32" fill="#475569" />
      {/* Books */}
      <rect x="44" y="108" width="10" height="24" rx="1" fill="#2684E8" />
      <rect x="57" y="112" width="12" height="20" rx="1" fill="#12B76A" />
      <rect x="72" y="106" width="9" height="26" rx="1" fill="#F79009" />
      <rect x="85" y="110" width="14" height="22" rx="1" fill="#E2E8F0" />
      <rect x="44" y="150" width="12" height="24" rx="1" fill="#94A3B8" />
      <rect x="60" y="152" width="10" height="22" rx="1" fill="#2684E8" />
      <rect x="74" y="148" width="13" height="26" rx="1" fill="#F04438" />

      {/* Right Window */}
      <rect x="488" y="86" width="124" height="118" rx="6" fill="#DCE6FF" stroke="#94A3B8" strokeWidth="3" />
      <line x1="550" y1="86" x2="550" y2="204" stroke="#94A3B8" strokeWidth="2" />
      <line x1="488" y1="145" x2="612" y2="145" stroke="#94A3B8" strokeWidth="2" />

      {/* Study Desks Row */}
      <rect x="190" y="185" width="260" height="16" rx="4" fill="#1E293B" />
      <rect x="206" y="201" width="12" height="62" fill="#334155" />
      <rect x="422" y="201" width="12" height="62" fill="#334155" />

      {/* Study Partition & Desk Lamp */}
      <rect x="316" y="150" width="8" height="35" fill="#64748B" />
      <rect x="225" y="162" width="52" height="23" rx="3" fill="#0F172A" />
      <rect x="234" y="180" width="34" height="5" fill="#64748B" />

      {/* Desk Badge Label A-24 */}
      <rect x="288" y="208" width="64" height="24" rx="12" fill="#101828" />
      <text
        x="320"
        y="224"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        A-24
      </text>
    </svg>
  );
}

interface EvidenceCardProps {
  onZoomEvidence: () => void;
}

/**
 * Description & Evidence card displaying problem summary and uploaded library hall AC photo.
 */
export function EvidenceCard({ onZoomEvidence }: EvidenceCardProps) {
  return (
    <section
      aria-label="Description and Evidence"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
          <h3 className="text-[13.5px] font-semibold text-[#101828]">
            Description &amp; Evidence
          </h3>
        </div>
        <span className="text-[10.5px] font-medium text-[#667085]">1 Attachment</span>
      </div>

      {/* Description Box */}
      <div className="mt-3 rounded-[11px] bg-[#F7F8FA] p-3 text-[12px] leading-relaxed text-[#101828]">
        &ldquo;AC is not cooling properly during the morning shift.&rdquo;
      </div>

      {/* Uploaded Evidence Image */}
      <div className="relative mt-3 overflow-hidden rounded-[14px] border border-[#EAECF0] aspect-[16/9]">
        <LibraryAcEvidenceIllustration />

        <button
          type="button"
          onClick={onZoomEvidence}
          aria-label="Preview evidence image"
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#101828]/75 text-white backdrop-blur-sm transition-colors hover:bg-[#101828]"
        >
          <ZoomIn className="h-4 w-4" strokeWidth={2} />
        </button>

        <div className="absolute bottom-2.5 left-2.5 rounded-full bg-[#101828]/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
          Uploaded Photo • 1.4 MB
        </div>
      </div>
    </section>
  );
}
