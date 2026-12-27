import type { VideoQualityPreset } from '@/services/videoCompressionService';

const PRESET_OPTIONS: Array<{
  value: VideoQualityPreset;
  label: string;
  hint: string;
}> = [
  {
    value: 'hd',
    label: 'HD 1080p',
    hint: 'Recommended — crisp ~5 Mbps YouTube-grade sharpness. Smart-skips MP4s already ≤ 6.5 Mbps.',
  },
  {
    value: 'original',
    label: 'Original',
    hint: 'Uploads MP4/WebM up to 500 MB with zero re-encoding. Best for showcase films.',
  },
  {
    value: 'compact',
    label: 'Compact 720p',
    hint: 'Lighter ~2.5 Mbps HD file to save server storage and visitor mobile data.',
  },
];

export function VideoQualitySelector({
  value,
  onChange,
  disabled = false,
}: {
  value: VideoQualityPreset;
  onChange: (next: VideoQualityPreset) => void;
  disabled?: boolean;
}) {
  const active = PRESET_OPTIONS.find((o) => o.value === value) ?? PRESET_OPTIONS[0];

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mr-1">
          Quality:
        </span>
        {PRESET_OPTIONS.map((opt) => {
          const selected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              onClick={() => onChange(opt.value)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer disabled:opacity-50 ${
                selected
                  ? 'bg-navy-900 text-gold-300 border-navy-900 shadow-xs'
                  : 'bg-white text-ink-600 border-[#DDD6C7] hover:border-navy-900/40'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-ink-500">{active.hint}</p>
    </div>
  );
}
