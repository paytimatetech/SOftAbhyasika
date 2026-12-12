import { Bell, CalendarClock, Check, Pause, Play, Send } from 'lucide-react';
import type { ReminderStatus, StudentReminderItem } from '../../types/dashboard';

const AVATAR_TONES: Record<ReminderStatus, string> = {
  'due-soon': 'bg-[#FFF4DE] text-[#B54708] ring-[#FCE1AE]',
  overdue: 'bg-[#FCEBEC] text-[#B42318] ring-[#F8D0D3]',
  scheduled: 'bg-[#F2F4F7] text-[#344054] ring-[#EAECF0]',
  completed: 'bg-[#EAF5EF] text-[#027A48] ring-[#C6EBD8]',
  paused: 'bg-[#F2F4F7] text-[#667085] ring-[#EAECF0]',
};

export function ReminderAvatar({
  initials,
  status,
}: {
  initials: string;
  status: ReminderStatus;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tracking-tight ring-2 ${AVATAR_TONES[status]}`}
    >
      {initials}
    </div>
  );
}

const BADGE_STYLES: Record<ReminderStatus, { label: string; pill: string; dot: string }> = {
  'due-soon': {
    label: 'Due Soon',
    pill: 'border-[#FCE1AE] bg-[#FFF4DE] text-[#B54708]',
    dot: 'bg-[#F79009]',
  },
  overdue: {
    label: 'Overdue',
    pill: 'border-[#F8D0D3] bg-[#FCEBEC] text-[#B42318]',
    dot: 'bg-[#F04438]',
  },
  scheduled: {
    label: 'Scheduled',
    pill: 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]',
    dot: 'bg-[#667085]',
  },
  completed: {
    label: 'Completed',
    pill: 'border-[#C6EBD8] bg-[#EAF5EF] text-[#027A48]',
    dot: 'bg-[#12B76A]',
  },
  paused: {
    label: 'Paused',
    pill: 'border-[#EAECF0] bg-[#F2F4F7] text-[#667085]',
    dot: 'bg-[#98A2B3]',
  },
};

/**
 * Reusable status badge supporting Due Soon, Overdue, Scheduled, Completed, and Paused variants.
 */
export function ReminderStatusBadge({ status }: { status: ReminderStatus }) {
  const s = BADGE_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold leading-[14px] ${s.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      <span>{s.label}</span>
    </span>
  );
}

/**
 * Light-grey details panel for membership renewal and scheduled reminder records.
 */
export function RenewalDetailsPanel({ item }: { item: StudentReminderItem }) {
  return (
    <div className="space-y-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[11.5px]">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[#667085]">{item.dateInfoLabel}</span>
        <span
          className={`text-right font-semibold ${
            item.status === 'due-soon' ? 'text-[#B54708]' : 'text-[#101828]'
          }`}
        >
          {item.dateInfoText}
        </span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <span className="text-[#667085]">Shift</span>
        <span className="text-right font-medium text-[#101828]">{item.shift}</span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <span className="text-[#667085]">{item.planOrInvoiceLabel}</span>
        <span className="text-right font-medium text-[#101828]">{item.planOrInvoiceValue}</span>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#EAECF0] pt-1.5">
        <span className="text-[#667085]">{item.amountLabel}</span>
        <span className="tabular-nums text-[13.5px] font-semibold text-[#101828]">
          {item.amountValue}
        </span>
      </div>
    </div>
  );
}

/**
 * Light-grey details panel tailored to overdue fee invoice reminders.
 */
export function FeeDuePanel({ item }: { item: StudentReminderItem }) {
  return (
    <div className="space-y-1.5 rounded-[12px] border border-[#F8D0D3] bg-[#FCEBEC]/45 p-3 text-[11.5px]">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[#667085]">{item.dateInfoLabel}</span>
        <span className="text-right font-semibold text-[#B42318]">{item.dateInfoText}</span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <span className="text-[#667085]">Shift</span>
        <span className="text-right font-medium text-[#101828]">{item.shift}</span>
      </div>

      <div className="flex items-start justify-between gap-2">
        <span className="text-[#667085]">{item.planOrInvoiceLabel}</span>
        <span className="text-right font-semibold text-[#101828]">{item.planOrInvoiceValue}</span>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#F8D0D3] pt-1.5">
        <span className="text-[#667085]">{item.amountLabel}</span>
        <span className="tabular-nums text-[14px] font-semibold text-[#F04438]">
          {item.amountValue}
        </span>
      </div>
    </div>
  );
}

export function PrepareNoticeButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939] active:scale-[0.99]"
    >
      <Bell className="h-3.5 w-3.5" strokeWidth={1.85} />
      <span>Prepare Notice</span>
    </button>
  );
}

export function ManualNoticeButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#F04438] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#D92D20] active:scale-[0.99]"
    >
      <Send className="h-3.5 w-3.5" strokeWidth={1.85} />
      <span>Manual Notice</span>
    </button>
  );
}

export function EditScheduleButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#101828] px-3 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#1D2939] active:scale-[0.99]"
    >
      <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.85} />
      <span>Edit Schedule</span>
    </button>
  );
}

export function ReminderCompletionIcon({
  mode,
  isCompleted,
  isPaused,
  onClick,
}: {
  mode: 'check' | 'pause';
  isCompleted?: boolean;
  isPaused?: boolean;
  onClick: () => void;
}) {
  if (mode === 'pause') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={isPaused ? 'Resume scheduled reminder' : 'Pause scheduled reminder'}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
          isPaused
            ? 'border-[#2684E8] bg-[#EFF8FF] text-[#2684E8]'
            : 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054] hover:bg-[#EAECF0]'
        }`}
      >
        {isPaused ? (
          <Play className="h-4 w-4" strokeWidth={1.9} />
        ) : (
          <Pause className="h-4 w-4" strokeWidth={1.9} />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isCompleted ? 'Mark reminder active' : 'Mark reminder completed'}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
        isCompleted
          ? 'border-[#A6F4C5] bg-[#EAF5EF] text-[#12B76A]'
          : 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054] hover:border-[#A6F4C5] hover:bg-[#EAF5EF] hover:text-[#12B76A]'
      }`}
    >
      <Check className="h-4 w-4" strokeWidth={2.1} />
    </button>
  );
}
