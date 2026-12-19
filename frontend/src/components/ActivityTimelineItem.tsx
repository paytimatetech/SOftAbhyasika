import { ArrowLeftRight, Fingerprint, IndianRupee, UserCheck } from 'lucide-react';
import type { ActivityFeedItem } from '../types/dashboard';

interface ActivityTimelineItemProps {
  item: ActivityFeedItem;
  isLast?: boolean;
}

const TYPE_ICON = {
  checkin: Fingerprint,
  payment: IndianRupee,
  onboarding: UserCheck,
  swap: ArrowLeftRight,
};

const TYPE_STYLE = {
  checkin: 'border-[#B2DDFF] bg-[#EFF8FF] text-[#2684E8]',
  payment: 'border-[#A6F4C5] bg-[#ECFDF3] text-[#12B76A]',
  onboarding: 'border-[#D0D5DD] bg-[#F2F4F7] text-[#101828]',
  swap: 'border-[#FEDF89] bg-[#FFFAEB] text-[#F79009]',
};

/**
 * Vertical timeline activity card with larger icon node, timestamp, and secondary metadata.
 */
export function ActivityTimelineItem({ item, isLast = false }: ActivityTimelineItemProps) {
  const Icon = TYPE_ICON[item.type];

  return (
    <div className="relative flex gap-3.5">
      {/* Vertical timeline indicator rail */}
      <div className="flex flex-col items-center">
        <span
          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${TYPE_STYLE[item.type]}`}
        >
          <Icon className="h-[17px] w-[17px]" strokeWidth={1.85} />
        </span>
        {!isLast && <span className="my-1 w-[1.5px] flex-1 bg-[#EAECF0]" />}
      </div>

      {/* Activity card */}
      <article
        className={`min-w-0 flex-1 rounded-[14px] border border-[#EAECF0] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${
          isLast ? '' : 'mb-3'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="truncate text-[14.5px] font-semibold leading-[20px] text-[#101828]">
            {item.actorName}
          </h4>
          <span className="shrink-0 tabular-nums text-[12px] font-medium text-[#667085]">
            {item.time}
          </span>
        </div>

        <p className="mt-0.5 text-[13px] leading-[18px] text-[#344054]">{item.description}</p>
        <p className="mt-1 text-[12px] font-medium leading-[16px] text-[#667085]">{item.meta}</p>
      </article>
    </div>
  );
}
