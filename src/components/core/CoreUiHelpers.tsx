import { useState } from 'react';
import { ChevronDown, ChevronUp, Languages, Lock, Sparkles, Upload, X } from 'lucide-react';
import { ANGAT_BARANGAYS } from '@/data/barangays';
import { uploadMediaAsset } from '@/services/cmsStorage';
import { autoTranslateToFilipino } from '@/services/translateService';
import type { LocalizedText, PublishStatus, StaffPermission } from '@/types/tourism';

export const PERMISSION_META: { id: StaffPermission; label: string; description: string }[] = [
  {
    id: 'manage_destinations',
    label: 'Destinations',
    description: 'Create and edit destination drafts',
  },
  {
    id: 'manage_announcements',
    label: 'Announcements & Events',
    description: 'Create and edit advisories and fiesta notices',
  },
  {
    id: 'manage_products',
    label: 'Local Products',
    description: 'Create and edit pasalubong & MSME goods',
  },
  {
    id: 'manage_media',
    label: 'Featured Media',
    description: 'Manage custom promo banners, videos, and gallery photos',
  },
  {
    id: 'publish_content',
    label: 'Publish & Feature Live',
    description: 'Publish items live, unpublish, delete, and star-feature items',
  },
  {
    id: 'manage_hero_video',
    label: 'Hero Text & Video Trim',
    description: 'Edit homepage headlines, metrics, video trim, and default sound',
  },
  {
    id: 'manage_cutouts',
    label: 'Cardboard Cutouts',
    description: 'Add, edit, reorder, and pin officials, staff & CSO standees',
  },
  {
    id: 'manage_theme_footer',
    label: 'Theme, Logos & Footer',
    description: 'Customize colors, logos, footer info, and section visibility',
  },
  {
    id: 'manage_users_roles',
    label: 'Users, Roles & Passwords',
    description: 'Create/edit/delete staff accounts, reset passwords, and manage roles',
  },
];

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72);
}

export function formatSecondsMmSs(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function parseMmSsToSeconds(value: string): number | null {
  const clean = value.trim();
  if (/^\d+$/.test(clean)) return Number(clean);
  const match = clean.match(/^(\d{1,2}):(\d{1,2})$/);
  if (!match) return null;
  const mins = Number(match[1]);
  const secs = Number(match[2]);
  if (secs >= 60) return null;
  return mins * 60 + secs;
}

export function StatusBadge({ status }: { status?: PublishStatus }) {
  const isPublished = (status ?? 'published') === 'published';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider shrink-0 ${
        isPublished
          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          : 'bg-amber-100 text-amber-800 border border-amber-200'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${isPublished ? 'bg-emerald-600' : 'bg-amber-500'}`}
      />
      <span>{isPublished ? 'Published' : 'Draft'}</span>
    </span>
  );
}

export function AdminLockNotice({ title, message }: { title?: string; message?: string }) {
  return (
    <div className="rounded-2xl border border-amber-300/60 bg-amber-50 p-5 flex items-start gap-3.5 text-amber-950">
      <div className="w-9 h-9 rounded-xl bg-amber-200/70 flex items-center justify-center shrink-0">
        <Lock className="w-4 h-4 text-amber-800" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-bold">{title ?? 'Additional Permission Required'}</p>
        <p className="text-xs sm:text-sm text-amber-900/85 leading-relaxed">
          {message ??
            'Your current staff role does not include permission to change this area. Contact an Administrator in Users & Roles if you need access.'}
        </p>
      </div>
    </div>
  );
}

interface BarangaySelectProps {
  label?: string;
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}

export function BarangaySelect({
  label = 'Barangay (16 Official Barangays of Angat)',
  value,
  onChange,
  disabled,
}: BarangaySelectProps) {
  const isOfficial = (ANGAT_BARANGAYS as readonly string[]).includes(value);

  return (
    <div className="space-y-1">
      <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
        {label}
      </label>
      <select
        value={isOfficial ? value : ANGAT_BARANGAYS[13]}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white text-ink-900 focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:bg-[#F3EFE6]"
      >
        {ANGAT_BARANGAYS.map((brgy) => (
          <option key={brgy} value={brgy}>
            {brgy}
          </option>
        ))}
      </select>
    </div>
  );
}

interface LocalizedInputProps {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  placeholderEn?: string;
  placeholderFil?: string;
  disabled?: boolean;
  required?: boolean;
}

/**
 * Staff-Friendly English-First input with 1-click Auto AI Translate to Filipino
 * and a collapsible manual Filipino edit drawer.
 */
export function LocalizedInput({
  label,
  value,
  onChange,
  placeholderEn,
  placeholderFil,
  disabled,
  required,
}: LocalizedInputProps) {
  const [showFil, setShowFil] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [providerNote, setProviderNote] = useState<string | null>(null);

  const handleAutoTranslate = async () => {
    if (!value.en.trim() || disabled) return;
    setTranslating(true);
    setProviderNote(null);
    try {
      const res = await autoTranslateToFilipino(value.en);
      onChange({ ...value, fil: res.text });
      setShowFil(true);
      setProviderNote(
        res.provider === 'gemini'
          ? 'Translated with Gemini AI'
          : res.provider === 'mymemory'
          ? 'Auto-translated to Filipino'
          : 'Used English text (offline)'
      );
      setTimeout(() => setProviderNote(null), 3000);
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>

        <div className="flex items-center gap-2">
          {providerNote && (
            <span className="text-[10px] font-semibold text-emerald-700">{providerNote}</span>
          )}
          {!disabled && (
            <button
              type="button"
              onClick={handleAutoTranslate}
              disabled={translating || !value.en.trim()}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-navy-900/6 hover:bg-navy-900 hover:text-gold-300 text-[10px] font-bold text-navy-900 transition-colors cursor-pointer disabled:opacity-40"
              title="Auto-translate English text into natural Filipino"
            >
              <Sparkles className="w-2.5 h-2.5" />
              <span>{translating ? 'Translating...' : 'AI → Filipino'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFil((v) => !v)}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-ink-500 hover:text-navy-900 cursor-pointer"
          >
            <Languages className="w-3 h-3" />
            <span>{showFil ? 'Hide FIL' : value.fil.trim() ? 'Edit FIL' : 'Auto FIL'}</span>
            {showFil ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      <input
        type="text"
        value={value.en}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder={placeholderEn ?? 'Type in English — Filipino auto-translates on save'}
        disabled={disabled}
        required={required}
        className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] bg-white text-sm text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:bg-[#F3EFE6] disabled:cursor-not-allowed"
      />

      {showFil && (
        <div className="pl-3 border-l-2 border-gold-400/70 pt-1">
          <span className="block text-[10px] font-bold text-[#B88424] mb-1">
            Filipino (Auto-generated or custom tweak)
          </span>
          <input
            type="text"
            value={value.fil}
            onChange={(e) => onChange({ ...value, fil: e.target.value })}
            placeholder={placeholderFil ?? 'Leave blank to auto-translate from English on save'}
            disabled={disabled}
            className="w-full px-3.5 py-1.5 rounded-xl border border-[#E5DFD3] bg-ivory-50 text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:bg-[#F3EFE6]"
          />
        </div>
      )}
    </div>
  );
}

interface LocalizedTextareaProps {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  rows?: number;
  disabled?: boolean;
}

export function LocalizedTextarea({
  label,
  value,
  onChange,
  rows = 3,
  disabled,
}: LocalizedTextareaProps) {
  const [showFil, setShowFil] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [providerNote, setProviderNote] = useState<string | null>(null);

  const handleAutoTranslate = async () => {
    if (!value.en.trim() || disabled) return;
    setTranslating(true);
    setProviderNote(null);
    try {
      const res = await autoTranslateToFilipino(value.en);
      onChange({ ...value, fil: res.text });
      setShowFil(true);
      setProviderNote(
        res.provider === 'gemini'
          ? 'Translated with Gemini AI'
          : res.provider === 'mymemory'
          ? 'Auto-translated to Filipino'
          : 'Used English text (offline)'
      );
      setTimeout(() => setProviderNote(null), 3000);
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-ink-500">{label}</label>

        <div className="flex items-center gap-2">
          {providerNote && (
            <span className="text-[10px] font-semibold text-emerald-700">{providerNote}</span>
          )}
          {!disabled && (
            <button
              type="button"
              onClick={handleAutoTranslate}
              disabled={translating || !value.en.trim()}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-navy-900/6 hover:bg-navy-900 hover:text-gold-300 text-[10px] font-bold text-navy-900 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Sparkles className="w-2.5 h-2.5" />
              <span>{translating ? 'Translating...' : 'AI → Filipino'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowFil((v) => !v)}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-ink-500 hover:text-navy-900 cursor-pointer"
          >
            <Languages className="w-3 h-3" />
            <span>{showFil ? 'Hide FIL' : value.fil.trim() ? 'Edit FIL' : 'Auto FIL'}</span>
            {showFil ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      <textarea
        rows={rows}
        value={value.en}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
        placeholder="Type in English — Filipino auto-translates automatically when you save"
        disabled={disabled}
        className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] bg-white text-sm text-ink-900 placeholder:text-ink-500/60 focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:bg-[#F3EFE6] disabled:cursor-not-allowed resize-y"
      />

      {showFil && (
        <div className="pl-3 border-l-2 border-gold-400/70 pt-1">
          <span className="block text-[10px] font-bold text-[#B88424] mb-1">
            Filipino (Auto-generated or custom tweak)
          </span>
          <textarea
            rows={rows}
            value={value.fil}
            onChange={(e) => onChange({ ...value, fil: e.target.value })}
            placeholder="Leave blank to auto-translate from English on save"
            disabled={disabled}
            className="w-full px-3.5 py-1.5 rounded-xl border border-[#E5DFD3] bg-ivory-50 text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:bg-[#F3EFE6] resize-y"
          />
        </div>
      )}
    </div>
  );
}

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder?: string;
  helperText?: string;
  accept?: string;
  checkerboard?: boolean;
  disabled?: boolean;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = 'uploads',
  helperText,
  accept = 'image/*',
  checkerboard = false,
  disabled,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadMediaAsset(file, folder);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-ink-500">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className={`w-24 h-20 rounded-xl border border-[#DDD6C7] overflow-hidden shrink-0 flex items-center justify-center ${
            checkerboard
              ? 'bg-[repeating-conic-gradient(#e5e7eb_0%_25%,#f9fafb_0%_50%)_50%/16px_16px]'
              : 'bg-ivory-100'
          }`}
        >
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-contain" />
          ) : (
            <span className="text-[10px] font-semibold text-ink-500">No image</span>
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/... or https://..."
              disabled={disabled}
              className="flex-1 px-3 py-2 rounded-xl border border-[#DDD6C7] bg-white text-xs sm:text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-gold-400 disabled:bg-[#F3EFE6]"
            />
            {value && !disabled && (
              <button
                type="button"
                onClick={() => onChange('')}
                title="Clear image"
                className="p-2 rounded-xl border border-[#DDD6C7] text-ink-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                disabled || uploading
                  ? 'bg-[#F3EFE6] text-ink-500 border-[#DDD6C7] cursor-not-allowed'
                  : 'bg-navy-900 text-gold-300 hover:opacity-90 border-navy-900 cursor-pointer'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
              <input
                type="file"
                accept={accept}
                onChange={handleFile}
                disabled={disabled || uploading}
                className="hidden"
              />
            </label>
            {helperText && <span className="text-[11px] text-ink-500">{helperText}</span>}
          </div>
          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
        </div>
      </div>
    </div>
  );
}
