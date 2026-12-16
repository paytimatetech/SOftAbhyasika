import { AlertTriangle } from 'lucide-react';

interface WarningCardProps {
  match?: {
    name: string;
    studentCode: string;
    phone: string;
    seatCode: string;
    branchName: string;
  } | null;
  onReviewExisting: () => void;
  onIgnore: () => void;
}

/**
 * Potential duplicate member warning card with subtle orange border and soft warning background.
 */
export function WarningCard({ match, onReviewExisting, onIgnore }: WarningCardProps) {
  return (
    <section
      role="alert"
      aria-label="Potential Duplicate Record Found"
      className="rounded-[14px] border border-[#FEDF89] bg-[#FFFAEB] p-3.5 shadow-[0_1px_2px_rgba(247,144,9,0.08)] md:p-4"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#FEF0C7] text-[#D97706]">
          <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={1.9} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[13.5px] font-semibold leading-[18px] text-[#7A2E0E]">
              Potential Duplicate Record Found
            </h3>
            <span className="rounded-full border border-[#FECD80] bg-[#FEF0C7] px-2 py-0.5 text-[10px] font-semibold text-[#B54708]">
              Branch Match
            </span>
          </div>

          <p className="mt-1.5 text-[12px] leading-[17px] text-[#93370D]">
            1 registered member with mobile no.{' '}
            <span className="font-semibold tabular-nums">
              {match?.phone ?? '+91 9820144521'}
            </span>{' '}
            ({match?.name ?? 'Member'}, Seat {match?.seatCode ?? 'A-12'}) already exists in{' '}
            {match?.branchName ?? 'Main Branch'} records.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onReviewExisting}
              className="rounded-[8px] border border-[#F59E0B]/40 bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#93370D] shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:bg-[#FEF0C7]"
            >
              Review Existing Profile
            </button>
            <button
              type="button"
              onClick={onIgnore}
              className="rounded-[8px] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#B54708] hover:bg-[#FEF0C7]"
            >
              Ignore &amp; Proceed
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
