import { AlertCircle, ArrowLeftRight, Lock } from 'lucide-react';
import type { TaskActionButton, UrgentTaskItem } from '../types/dashboard';
import { StatusBadge } from './StatusBadge';

interface TaskCardProps {
  task: UrgentTaskItem;
  onAction: (task: UrgentTaskItem, action: TaskActionButton) => void;
}

const CATEGORY_ICON = {
  swap: ArrowLeftRight,
  locker: Lock,
  overdue: AlertCircle,
};

const CATEGORY_STYLE = {
  swap: 'bg-[#EFF8FF] text-[#2684E8]',
  locker: 'bg-[#FFFAEB] text-[#F79009]',
  overdue: 'bg-[#FEF3F2] text-[#F04438]',
};

const BUTTON_STYLES: Record<TaskActionButton['style'], string> = {
  primary: 'bg-[#101828] text-white border-[#101828] hover:bg-[#1D2939]',
  secondary: 'bg-white text-[#101828] border-[#EAECF0] hover:bg-[#F7F8FA]',
  success: 'bg-[#12B76A] text-white border-[#12B76A] hover:bg-[#0E9F5A]',
  'danger-outline': 'bg-[#FEF3F2] text-[#B42318] border-[#FECDCA] hover:bg-[#FEE4E2]',
};

/**
 * Reusable urgent task card with larger category icon, student metadata, and crisp action buttons.
 */
export function TaskCard({ task, onAction }: TaskCardProps) {
  const Icon = CATEGORY_ICON[task.category];

  return (
    <article className="flex h-full flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] ${CATEGORY_STYLE[task.category]}`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.85} />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-[15px] font-semibold leading-[20px] text-[#101828]">
                {task.studentName}
              </h4>
              <StatusBadge
                label={task.codeLabel ? `${task.codeLabel}: ${task.codeOrDesk}` : task.codeOrDesk}
                variant={task.statusVariant}
              />
            </div>

            <p className="mt-1.5 text-[13.5px] leading-[19px] text-[#475467]">
              {task.description}
            </p>

            {(task.metaText || task.amountDue) && (
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                {task.metaText && (
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#667085]">
                    <span className="h-2 w-2 rounded-full bg-[#2684E8]" />
                    {task.metaText}
                  </span>
                )}
                {task.amountDue && (
                  <span className="text-[13px] font-semibold tabular-nums text-[#F04438]">
                    {task.amountDue}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2.5 border-t border-[#F2F4F7] pt-3">
        {task.actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => onAction(task, action)}
            className={`rounded-[10px] border px-4 py-2 text-[12.5px] font-semibold leading-[16px] transition-colors active:scale-[0.98] ${BUTTON_STYLES[action.style]}`}
          >
            {action.label}
          </button>
        ))}
      </div>
    </article>
  );
}
