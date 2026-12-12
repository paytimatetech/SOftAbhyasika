import { Flashlight, QrCode, RefreshCw, Zap, ZoomIn } from 'lucide-react';
import type { ReactNode } from 'react';

export function ScannerStatusBadge({
  children,
  accent = 'neutral',
}: {
  children: ReactNode;
  accent?: 'neutral' | 'ready';
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold backdrop-blur-sm ${
        accent === 'ready'
          ? 'border-[#12B76A]/40 bg-[#12B76A]/15 text-[#6CE9A6]'
          : 'border-white/15 bg-white/10 text-white/90'
      }`}
    >
      {children}
    </span>
  );
}

export function ScannerCornerBrackets({ zoomLabel }: { zoomLabel: string }) {
  return (
    <div className="relative mx-auto flex h-[196px] w-[196px] items-center justify-center sm:h-[214px] sm:w-[214px]">
      {/* Four white corner brackets */}
      <span className="pointer-events-none absolute left-0 top-0 h-7 w-7 rounded-tl-[10px] border-l-[3px] border-t-[3px] border-white" />
      <span className="pointer-events-none absolute right-0 top-0 h-7 w-7 rounded-tr-[10px] border-r-[3px] border-t-[3px] border-white" />
      <span className="pointer-events-none absolute bottom-0 left-0 h-7 w-7 rounded-bl-[10px] border-b-[3px] border-l-[3px] border-white" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-7 w-7 rounded-br-[10px] border-b-[3px] border-r-[3px] border-white" />

      {/* Inner reticle frame */}
      <div className="relative flex h-[160px] w-[160px] items-center justify-center rounded-[12px] border border-white/10 bg-white/[0.03] sm:h-[172px] sm:w-[172px]">
        <QrCode
          className={`h-16 w-16 text-white/85 transition-transform duration-200 ${
            zoomLabel === '2x' ? 'scale-110' : zoomLabel === '1.5x' ? 'scale-105' : 'scale-100'
          }`}
          strokeWidth={1.35}
        />

        {/* Horizontal glowing scanning line */}
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-[#2684E8] to-transparent shadow-[0_0_12px_2px_rgba(38,132,232,0.85)]"
        />
      </div>
    </div>
  );
}

export function ScannerControlButton({
  icon,
  label,
  isActive = false,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  isActive?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition-all ${
        isActive
          ? 'border-[#2684E8] bg-[#2684E8]/25 text-white'
          : 'border-white/15 bg-white/10 text-white/85 hover:bg-white/15'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

interface QrScannerPanelProps {
  flashEnabled: boolean;
  onToggleFlash: () => void;
  cameraFacing: 'Rear' | 'Front';
  onFlipCamera: () => void;
  zoomLevel: '1x' | '1.5x' | '2x';
  onCycleZoom: () => void;
  onSimulateScan: () => void;
}

/**
 * Dominant dark QR scanner panel (#020817) with status badges, corner reticle, glowing scan line, and camera controls.
 */
export function QrScannerPanel({
  flashEnabled,
  onToggleFlash,
  cameraFacing,
  onFlipCamera,
  zoomLevel,
  onCycleZoom,
  onSimulateScan,
}: QrScannerPanelProps) {
  return (
    <section
      aria-label="QR Scanner Viewport"
      className="relative overflow-hidden rounded-[22px] bg-[#020817] p-4 text-white shadow-[0_12px_28px_rgba(2,8,23,0.28)] sm:p-5"
    >
      {/* Subtle radial ambient glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          flashEnabled ? 'opacity-100' : 'opacity-45'
        } bg-[radial-gradient(circle_at_50%_42%,rgba(38,132,232,0.18),transparent_62%)]`}
      />

      <div className="relative z-10 flex flex-col items-center">
        {/* Top Scanner Badges */}
        <div className="flex w-full items-center justify-between gap-2">
          <ScannerStatusBadge>
            <span>
              {cameraFacing === 'Rear' ? 'Real Ultra-Wide' : 'Front Lens'} • 60 FPS
            </span>
          </ScannerStatusBadge>

          <ScannerStatusBadge accent="ready">
            <Zap className="h-3 w-3 fill-current" strokeWidth={2} />
            <span>Ready</span>
          </ScannerStatusBadge>
        </div>

        {/* Viewport & Brackets (tapping triggers quick demo capture) */}
        <button
          type="button"
          onClick={onSimulateScan}
          aria-label="Tap scanner viewport to capture student QR"
          className="mt-6 cursor-pointer rounded-[16px] p-2 focus:outline-none focus:ring-2 focus:ring-[#2684E8]/60"
        >
          <ScannerCornerBrackets zoomLabel={zoomLevel} />
        </button>

        <p className="mt-4 text-center text-[12px] font-medium text-[#D0D5DD]">
          Align student QR card within brackets
        </p>

        {/* Bottom Scanner Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <ScannerControlButton
            icon={<Flashlight className="h-3.5 w-3.5" strokeWidth={1.9} />}
            label="Flash"
            isActive={flashEnabled}
            onClick={onToggleFlash}
          />
          <ScannerControlButton
            icon={<RefreshCw className="h-3.5 w-3.5" strokeWidth={1.9} />}
            label="Flip"
            isActive={cameraFacing === 'Front'}
            onClick={onFlipCamera}
          />
          <ScannerControlButton
            icon={<ZoomIn className="h-3.5 w-3.5" strokeWidth={1.9} />}
            label={zoomLevel}
            isActive={zoomLevel !== '1x'}
            onClick={onCycleZoom}
          />
        </div>
      </div>
    </section>
  );
}
