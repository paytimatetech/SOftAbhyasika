import { ArrowLeft, BadgeIndianRupee, Clock, Layers, ShieldCheck, User } from 'lucide-react';
import type { PlansConfigTabId } from '../../types/dashboard';

interface PlansConfigHeaderProps {
  activeTab: PlansConfigTabId;
  onSelectTab: (tab: PlansConfigTabId) => void;
  onBack: () => void;
  onProfileClick: () => void;
}

/**
 * Sticky Owner Configuration header with 3-tab operational switcher.
 */
export function PlansConfigHeader({
  activeTab,
  onSelectTab,
  onBack,
  onProfileClick,
}: PlansConfigHeaderProps) {
  const tabs: { id: PlansConfigTabId; label: string; icon: typeof Layers }[] = [
    { id: 'plans', label: 'Membership Plans', icon: Layers },
    { id: 'fees', label: 'Fee & Penalty Rules', icon: BadgeIndianRupee },
    { id: 'shifts', label: 'Shifts & Time Slots', icon: Clock },
  ];

  return (
    <div className="sticky top-0 z-20 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-1.5 md:px-6 lg:px-8">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
            OWNER PORTAL • OPERATIONS CONFIGURATION
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#027A48]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
            PIN Guarded
          </span>
        </div>
      </div>

      <header className="border-b border-[#EAECF0]">
        <div className="mx-auto flex h-[54px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Owner Settings"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-[15.5px] font-semibold leading-tight text-[#101828]">
                Plans, Fees &amp; Shifts
              </h1>
              <p className="truncate text-[11px] text-[#667085]">
                Main Branch • Enterprise Multi-Desk Config
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Open Owner Profile"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#101828] text-white transition-colors hover:bg-[#1D2939]"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </div>

        {/* 3-Tab Sub-Navigation */}
        <div className="mx-auto w-full max-w-[1440px] px-4 pb-2.5 md:px-6 lg:px-8">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-[10px] border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                    active
                      ? 'border-[#101828] bg-[#101828] text-white'
                      : 'border-[#EAECF0] bg-[#F7F8FA] text-[#475467] hover:bg-[#EAECF0]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>
    </div>
  );
}
