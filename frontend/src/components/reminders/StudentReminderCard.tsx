import type { StudentReminderItem } from '../../types/dashboard';
import {
  EditScheduleButton,
  FeeDuePanel,
  ManualNoticeButton,
  PrepareNoticeButton,
  ReminderAvatar,
  ReminderCompletionIcon,
  ReminderStatusBadge,
  RenewalDetailsPanel,
} from './ReminderParts';

interface StudentReminderCardProps {
  item: StudentReminderItem;
  onViewPrimary: (item: StudentReminderItem) => void;
  onNoticeAction: (item: StudentReminderItem) => void;
  onToggleTrailingIcon: (item: StudentReminderItem) => void;
}

/**
 * Three-section Student Reminder Card:
 * Section A – Student Information, Section B – Reminder Details, Section C – Actions.
 */
export function StudentReminderCard({
  item,
  onViewPrimary,
  onNoticeAction,
  onToggleTrailingIcon,
}: StudentReminderCardProps) {
  const isCompleted = item.status === 'completed';
  const isPaused = item.status === 'paused';

  return (
    <article className="flex h-full flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
      <div className="space-y-3">
        {/* SECTION A – Student Information */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 items-start gap-3">
            <ReminderAvatar initials={item.initials} status={item.status} />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="truncate text-[14px] font-semibold leading-[19px] text-[#101828]">
                  {item.name}
                </h3>
                <span className="text-[10px] font-semibold tracking-tight text-[#667085]">
                  {item.studentId}
                </span>
              </div>

              <p className="mt-0.5 text-[11px] text-[#667085]">
                Desk <span className="font-semibold text-[#101828]">{item.desk}</span>
                {item.location ? ` • ${item.location}` : ''}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <ReminderStatusBadge status={item.status} />
          </div>
        </div>

        {/* SECTION B – Reminder Details */}
        {item.category === 'fee-dues' ? (
          <FeeDuePanel item={item} />
        ) : (
          <RenewalDetailsPanel item={item} />
        )}
      </div>

      {/* SECTION C – Actions */}
      <div className="mt-3.5 flex items-center gap-2 border-t border-[#F2F4F7] pt-3">
        <button
          type="button"
          onClick={() => onViewPrimary(item)}
          className="rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[12px] font-semibold text-[#101828] transition-colors hover:bg-[#EAECF0]"
        >
          {item.primaryButtonLabel}
        </button>

        {item.noticeButtonType === 'prepare' && (
          <PrepareNoticeButton onClick={() => onNoticeAction(item)} />
        )}

        {item.noticeButtonType === 'manual' && (
          <ManualNoticeButton onClick={() => onNoticeAction(item)} />
        )}

        {item.noticeButtonType === 'edit-schedule' && (
          <EditScheduleButton onClick={() => onNoticeAction(item)} />
        )}

        <ReminderCompletionIcon
          mode={item.trailingIcon}
          isCompleted={isCompleted}
          isPaused={isPaused}
          onClick={() => onToggleTrailingIcon(item)}
        />
      </div>
    </article>
  );
}
