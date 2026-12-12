import {
  ArrowLeftRight,
  Check,
  Clock,
  IndianRupee,
  Radio,
} from 'lucide-react';
import type {
  StaffNotificationItem,
  StaffNotificationPriority,
} from '../../types/dashboard';

interface StaffNotificationCardProps {
  item: StaffNotificationItem;
  onPrimaryAction: (item: StaffNotificationItem) => void;
  onSnooze: (item: StaffNotificationItem) => void;
  onMarkDone: (item: StaffNotificationItem) => void;
}

const PRIORITY_STYLES: Record<
  StaffNotificationPriority,
  { badge: string; label: string; iconWrap: string }
> = {
  urgent: {
    badge: 'border-[#FECDCA] bg-[#FCEBEC] text-[#F04438]',
    label: 'Urgent',
    iconWrap: 'bg-[#FCEBEC] text-[#F04438]',
  },
  reminder: {
    badge: 'border-[#FEDF89] bg-[#FFF4DE] text-[#B54708]',
    label: 'Reminder',
    iconWrap: 'bg-[#FFF4DE] text-[#F79009]',
  },
  system: {
    badge: 'border-[#B2DDFF] bg-[#EFF8FF] text-[#175CD3]',
    label: 'System',
    iconWrap: 'bg-[#EFF8FF] text-[#2684E8]',
  },
};

/**
 * Staff alert & follow-up card with snooze, completion, and deep-link action buttons.
 */
export function StaffNotificationCard({
  item,
  onPrimaryAction,
  onSnooze,
  onMarkDone,
}: StaffNotificationCardProps) {
  const tone = PRIORITY_STYLES[item.priority];

  const CategoryIcon =
    item.category === 'fee-followup'
      ? IndianRupee
      : item.category === 'seat-locker'
        ? ArrowLeftRight
        : Radio;

  return (
    <article
      className={`flex flex-col justify-between rounded-[16px] border p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] transition-all ${
        item.isCompleted
          ? 'border-[#EAECF0] bg-[#F7F8FA]/80 opacity-75'
          : item.isUnread
            ? 'border-[#D0D5DD] bg-white'
            : 'border-[#EAECF0] bg-white'
      }`}
    >
      <div>
        {/* Top Row: Icon + Title + Unread Dot + Time */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${tone.iconWrap}`}
            >
              <CategoryIcon className="h-4 w-4" strokeWidth={2} />
              {item.isUnread && !item.isCompleted && (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#2684E8]" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${tone.badge}`}
                >
                  {tone.label}
                </span>
                {item.isSnoozed && (
                  <span className="rounded-full border border-[#EAECF0] bg-[#F2F4F7] px-2 py-0.5 text-[9.5px] font-semibold text-[#475467]">
                    Snoozed 1h
                  </span>
                )}
                {item.isCompleted && (
                  <span className="rounded-full border border-[#A6F4C5] bg-[#EAF5EF] px-2 py-0.5 text-[9.5px] font-semibold text-[#027A48]">
                    Done
                  </span>
                )}
              </div>

              <h3 className="mt-1 text-[13.5px] font-semibold leading-snug text-[#101828]">
                {item.title}
              </h3>
            </div>
          </div>

          <span className="shrink-0 text-[10.5px] font-medium text-[#667085]">
            {item.timeAgo}
          </span>
        </div>

        {/* Context Chip + Message */}
        <div className="mt-2.5 rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3">
          <p className="text-[11px] font-semibold text-[#101828]">{item.contextChip}</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#475467]">
            {item.message}
          </p>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-3 flex items-center gap-2 border-t border-[#EAECF0] pt-3">
        <button
          type="button"
          onClick={() => onPrimaryAction(item)}
          className="flex-1 rounded-[10px] bg-[#101828] px-3 py-2 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#1D2939]"
        >
          {item.primaryActionLabel}
        </button>

        {!item.isCompleted && (
          <>
            <button
              type="button"
              onClick={() => onSnooze(item)}
              title="Snooze 1 hour"
              className="inline-flex items-center gap-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-2.5 py-2 text-[11.5px] font-semibold text-[#475467] transition-colors hover:bg-[#EAECF0]"
            >
              <Clock className="h-3.5 w-3.5" strokeWidth={1.9} />
              <span>1h</span>
            </button>

            <button
              type="button"
              onClick={() => onMarkDone(item)}
              aria-label="Mark completed"
              title="Mark completed"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#A6F4C5] bg-[#EAF5EF] text-[#027A48] transition-colors hover:bg-[#D1FADF]"
            >
              <Check className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
