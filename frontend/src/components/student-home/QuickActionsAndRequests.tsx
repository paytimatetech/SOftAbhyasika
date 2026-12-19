import {
  Armchair,
  ArrowLeftRight,
  ArrowRight,
  CalendarCheck,
  ClipboardCheck,
  Home,
  Plus,
  Receipt,
  SlidersHorizontal,
} from 'lucide-react';
import {
  STUDENT_HOME_BOTTOM_ITEMS,
  STUDENT_HOME_QUICK_ACTIONS,
} from '../../data/mockStudentHome';
import type { NavTabId, StudentHomeRequestItem } from '../../types/dashboard';

const QUICK_ICONS = {
  'my-seat': Armchair,
  'fees-ledger': Receipt,
  attendance: ClipboardCheck,
  'new-requests': ArrowLeftRight,
};

interface StudentQuickActionsGridProps {
  onSelectAction: (id: 'my-seat' | 'fees-ledger' | 'attendance' | 'new-requests', targetNav?: NavTabId) => void;
}

/**
 * 2-column grid of compact white Quick Action cards for students.
 */
export function StudentQuickActionsGrid({
  onSelectAction,
}: StudentQuickActionsGridProps) {
  return (
    <section aria-label="Quick Actions" className="space-y-2.5">
      <h3 className="px-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
        QUICK ACTIONS
      </h3>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
        {STUDENT_HOME_QUICK_ACTIONS.map((item) => {
          const Icon = QUICK_ICONS[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectAction(item.id, item.targetNav)}
              className="flex items-center gap-2.5 rounded-[14px] border border-[#EAECF0] bg-white p-3 text-left shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all hover:border-[#2684E8] hover:bg-[#F9FAFB]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#F2F4F7] text-[#101828]">
                <Icon className="h-4 w-4" strokeWidth={1.9} />
              </span>

              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-[#101828]">
                  {item.title}
                </p>
                <p className="truncate text-[10px] text-[#667085]">{item.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface RecentRequestCardProps {
  request: StudentHomeRequestItem;
  onCreateRequest: () => void;
  onInspectRequest: () => void;
}

/**
 * White Recent Request section card with light-grey clickable request item and right arrow button.
 */
export function RecentRequestCard({
  request,
  onCreateRequest,
  onInspectRequest,
}: RecentRequestCardProps) {
  return (
    <section
      aria-label="Recent Request"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-semibold text-[#101828]">Recent Request</h3>
        <button
          type="button"
          onClick={onCreateRequest}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#101828] hover:text-[#2684E8]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>Create Request</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onInspectRequest}
        className="mt-3 flex w-full items-center justify-between gap-3 rounded-[13px] border border-[#EAECF0] bg-[#F2F4F7] p-3 text-left transition-colors hover:bg-[#EAECF0]/80"
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
            <ArrowLeftRight className="h-3.5 w-3.5" strokeWidth={1.9} />
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="text-[12px] font-semibold text-[#101828]">{request.title}</p>
              <span className="rounded-full bg-[#FFF4DE] px-2 py-0.5 text-[9.5px] font-semibold text-[#F79009]">
                {request.statusLabel}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] font-medium text-[#344054]">
              {request.description}
            </p>
            <p className="mt-0.5 text-[9.5px] text-[#667085]">{request.submittedAt}</p>
          </div>
        </div>

        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.06)]">
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
      </button>
    </section>
  );
}

interface StudentHomeBottomNavProps {
  activeTab: 'home' | 'attendance' | 'fees' | 'requests' | 'more';
  onSelectTab: (id: 'home' | 'attendance' | 'fees' | 'requests' | 'more') => void;
}

const BOTTOM_ICONS = {
  home: Home,
  attendance: CalendarCheck,
  fees: Receipt,
  requests: ArrowLeftRight,
  more: SlidersHorizontal,
};

/**
 * Fixed white rounded bottom navigation container with dark navy active pill on Home.
 */
export function StudentHomeBottomNav({
  activeTab,
  onSelectTab,
}: StudentHomeBottomNavProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#EAECF0] bg-white/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_18px_rgba(16,24,40,0.07)] backdrop-blur-md md:hidden">
      <nav
        aria-label="Student Home Navigation"
        className="mx-auto flex w-full max-w-[390px] items-center justify-between gap-1 rounded-[16px]"
      >
        {STUDENT_HOME_BOTTOM_ITEMS.map((item) => {
          const Icon = BOTTOM_ICONS[item.id];
          const isSelected = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isSelected ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[12px] px-1 py-2 transition-all ${
                isSelected
                  ? 'bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.18)]'
                  : 'text-[#667085] hover:bg-[#F7F8FA] hover:text-[#101828]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={isSelected ? 2.1 : 1.85} />
              <span className="text-[10px] font-semibold leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
