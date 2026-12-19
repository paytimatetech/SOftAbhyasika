import { Laptop, Router, Wifi } from 'lucide-react';
import type { ConnectivityStatus } from '../types/dashboard';
import { StatusBadge } from './StatusBadge';

interface ConnectivityCardProps {
  connectivity: ConnectivityStatus;
}

/**
 * System-status card displaying WiFi health, router name, connected devices, and speed.
 */
export function ConnectivityCard({ connectivity }: ConnectivityCardProps) {
  return (
    <section
      aria-label="Internet Connectivity"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] md:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#ECFDF3] text-[#12B76A]">
            <Wifi className="h-[22px] w-[22px]" strokeWidth={1.9} />
          </span>
          <div className="min-w-0">
            <h4 className="truncate text-[15px] font-semibold leading-[20px] text-[#101828]">
              {connectivity.statusText}
            </h4>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] leading-[17px] text-[#667085]">
              <Router className="h-3.5 w-3.5 text-[#98A2B3]" strokeWidth={1.85} />
              <span>{connectivity.networkName}</span>
            </p>
          </div>
        </div>

        <StatusBadge
          label={connectivity.isActive ? 'Online' : 'Offline'}
          variant={connectivity.isActive ? 'success' : 'danger'}
          dot
          pulse={connectivity.isActive}
        />
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2.5 border-t border-[#EAECF0] pt-3">
        <div className="rounded-[12px] bg-[#F7F8FA] px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#667085]">
            <Laptop className="h-3.5 w-3.5 shrink-0 text-[#667085]" strokeWidth={1.85} />
            <span>Connected Devices</span>
          </div>
          <p className="mt-1 tabular-nums text-[15px] font-semibold text-[#101828]">
            {connectivity.connectedDevices}
          </p>
        </div>

        <div className="rounded-[12px] bg-[#F7F8FA] px-3 py-2.5">
          <div className="text-[11.5px] font-medium text-[#667085]">Internet Speed</div>
          <p className="mt-1 tabular-nums text-[15px] font-semibold text-[#12B76A]">
            {connectivity.internetSpeed}
          </p>
        </div>
      </div>
    </section>
  );
}
