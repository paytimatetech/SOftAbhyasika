import {
  BarChart3,
  BellRing,
  ClipboardCheck,
  LayoutGrid,
  Settings,
  Wallet,
} from 'lucide-react';
import type { NavTabId } from '../../types/dashboard';

interface OwnerCommandGridProps {
  onNavigate: (tab: NavTabId) => void;
}

const COMMAND_TILES: {
  id: NavTabId;
  title: string;
  subtitle: string;
  icon: typeof Wallet;
  accentClass: string;
}[] = [
  {
    id: 'owner-fees',
    title: 'Cashflow Ledger',
    subtitle: 'UPI, Cash & Dues',
    icon: Wallet,
    accentClass: 'bg-[#101828] text-white',
  },
  {
    id: 'reports',
    title: 'Reports & Audits',
    subtitle: 'Fiscal CSV & PDF',
    icon: BarChart3,
    accentClass: 'bg-[#EFF8FF] text-[#2684E8]',
  },
  {
    id: 'owner-attendance',
    title: 'Attendance Log',
    subtitle: 'Turnstile Monitor',
    icon: ClipboardCheck,
    accentClass: 'bg-[#EAF5EF] text-[#12B76A]',
  },
  {
    id: 'reminders',
    title: 'Reminders (14)',
    subtitle: 'Renewals & Notices',
    icon: BellRing,
    accentClass: 'bg-[#FFF4DE] text-[#F79009]',
  },
  {
    id: 'seats',
    title: 'Seat Matrix',
    subtitle: 'Hall A–C Zoning',
    icon: LayoutGrid,
    accentClass: 'bg-[#F2F4F7] text-[#101828]',
  },
  {
    id: 'more',
    title: 'Owner Settings',
    subtitle: 'Rules & Access',
    icon: Settings,
    accentClass: 'bg-[#F2F4F7] text-[#475467]',
  },
];

/**
 * 6-tile quick command grid connecting every Owner Portal operational module.
 */
export function OwnerCommandGrid({ onNavigate }: OwnerCommandGridProps) {
  return (
    <section aria-label="Owner Command Shortcuts" className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
          OWNER COMMAND MODULES
        </h3>
        <span className="text-[11px] font-medium text-[#667085]">Direct Access</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {COMMAND_TILES.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigate(tile.id)}
              className="flex items-center gap-3 rounded-[14px] border border-[#EAECF0] bg-white p-3 text-left shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-all hover:border-[#2684E8] hover:bg-[#F9FAFB]"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${tile.accentClass}`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.9} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-[#101828]">
                  {tile.title}
                </p>
                <p className="truncate text-[10.5px] text-[#667085]">{tile.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
