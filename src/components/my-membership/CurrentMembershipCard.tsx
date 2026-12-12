import { CalendarCheck } from 'lucide-react';

export function MembershipStatusBadge({
  status = 'ACTIVE',
}: {
  status?: 'ACTIVE' | 'EXPIRED';
}) {
  if (status === 'EXPIRED') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[10px] font-semibold text-[#667085]">
        Expired
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF8F0] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.03em] text-[#12B76A]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
      <span>{status}</span>
    </span>
  );
}

export function CircularProgressIndicator({ percent }: { percent: number }) {
  const size = 62;
  const strokeWidth = 5.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex h-[62px] w-[62px] shrink-0 items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#DCE0E8"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#101828"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span className="absolute text-[12px] font-bold text-[#101828]">{percent}%</span>
    </div>
  );
}

/**
 * Prominent Current Membership Plan card showing Monthly AC, remaining days, circular progress, and validity.
 */
export function CurrentMembershipCard() {
  return (
    <section
      aria-label="Current Membership Plan"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      {/* Header Area */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.07em] text-[#667085]">
            CURRENT PLAN
          </p>
          <h2 className="mt-0.5 text-[16px] font-bold text-[#101828]">Monthly AC</h2>
        </div>

        <MembershipStatusBadge status="ACTIVE" />
      </div>

      {/* Membership Validity Light-Grey Area */}
      <div className="mt-3.5 flex items-center justify-between gap-3 rounded-[14px] bg-[#F2F4F7] p-3.5 sm:p-4">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[26px] font-bold leading-none tracking-[-0.02em] text-[#101828] sm:text-[28px]">
              22
            </span>
            <span className="text-[12.5px] font-semibold text-[#344054]">days left</span>
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-[#667085]">
            6 of 28 days elapsed in cycle
          </p>
        </div>

        <CircularProgressIndicator percent={21} />
      </div>

      {/* Bottom Information Strip */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#667085]">
        <div className="inline-flex items-center gap-1.5 font-medium text-[#344054]">
          <CalendarCheck className="h-3.5 w-3.5 text-[#101828]" strokeWidth={1.9} />
          <span>Valid until 28 October 2026</span>
        </div>

        <span className="font-medium text-[#667085]">Auto-renew off</span>
      </div>
    </section>
  );
}
