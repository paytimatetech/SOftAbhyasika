import { ArrowLeft, Camera, Upload } from 'lucide-react';
import { useRef } from 'react';

interface EditProfileHeaderProps {
  onBack: () => void;
}

/**
 * Breadcrumb strip and centered 54px white navigation header for Edit Profile.
 */
export function EditProfileHeader({ onBack }: EditProfileHeaderProps) {
  return (
    <div className="sticky top-0 z-20">
      <div className="border-b border-[#EAECF0] bg-[#F2F4F7]">
        <div className="mx-auto flex w-full max-w-[1440px] items-center px-4 py-1.5 md:px-6 lg:px-8">
          <span className="text-[11px] font-medium text-[#667085]">Edit Profile</span>
        </div>
      </div>

      <header className="border-b border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <div className="relative mx-auto flex h-[54px] w-full max-w-[1440px] items-center justify-center px-4 md:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Student Profile"
            className="absolute left-4 flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0] md:left-6 lg:left-8"
          >
            <ArrowLeft className="h-4.5 w-4.5" strokeWidth={1.9} />
          </button>

          <h1 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#101828] sm:text-[16px]">
            Edit Profile
          </h1>
        </div>
      </header>
    </div>
  );
}

const AVATAR_PALETTES = [
  { bg: '#DCE6FF', fg: '#101828' },
  { bg: '#EAF5EF', fg: '#027A48' },
  { bg: '#FFF4DE', fg: '#B54708' },
];

interface ProfilePhotoEditorProps {
  name: string;
  photoVariant: number;
  customPhotoUrl: string | null;
  onSelectCustomPhoto: (url: string) => void;
  onCyclePhotoVariant: () => void;
}

/**
 * Centered Profile Photo editing area with 76px avatar, camera overlay, Change Photo button, and file limits.
 */
export function ProfilePhotoEditor({
  name,
  photoVariant,
  customPhotoUrl,
  onSelectCustomPhoto,
  onCyclePhotoVariant,
}: ProfilePhotoEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const palette = AVATAR_PALETTES[photoVariant % AVATAR_PALETTES.length];

  return (
    <section
      aria-label="Profile Photo Editor"
      className="flex flex-col items-center py-2 text-center"
    >
      <div className="relative">
        <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full border-2 border-[#EAECF0] bg-white shadow-[0_4px_12px_rgba(16,24,40,0.08)]">
          {customPhotoUrl ? (
            <img
              src={customPhotoUrl}
              alt={`${name} profile`}
              className="h-full w-full object-cover"
            />
          ) : (
            <svg
              viewBox="0 0 80 80"
              className="h-full w-full"
              role="img"
              aria-label={`${name} avatar`}
            >
              <circle cx="40" cy="40" r="40" fill={palette.bg} />
              <circle cx="40" cy="31" r="13" fill={palette.fg} opacity="0.88" />
              <path
                d="M17 69c3-13 13-19 23-19s20 6 23 19"
                fill={palette.fg}
                opacity="0.92"
              />
            </svg>
          )}
        </div>

        <button
          type="button"
          onClick={onCyclePhotoVariant}
          aria-label="Quick camera capture"
          className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#101828] text-white shadow-sm transition-colors hover:bg-[#1D2939]"
        >
          <Camera className="h-3.5 w-3.5" strokeWidth={1.9} />
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.heic"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              onSelectCustomPhoto(reader.result);
            }
          };
          reader.readAsDataURL(file);
        }}
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#EAECF0] bg-white px-4 py-1.5 text-[12px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:bg-[#F2F4F7]"
      >
        <Upload className="h-3.5 w-3.5 text-[#101828]" strokeWidth={1.9} />
        <span>Change Photo</span>
      </button>

      <p className="mt-1.5 text-[10.5px] text-[#667085]">
        JPG, PNG or HEIC • Max size 5 MB
      </p>
    </section>
  );
}
