import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Pin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { autoTranslateBatchToFilipino } from '@/services/translateService';
import {
  CUTOUT_HIERARCHY_OPTIONS,
  resolveCutoutHierarchyTier,
} from '@/lib/cutoutHierarchy';
import type { CutoutGroup, CutoutHierarchyTier, OfficialRecord } from '@/types/tourism';
import {
  AdminLockNotice,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
} from '@/components/core/CoreUiHelpers';

const GROUP_OPTIONS: { value: CutoutGroup; label: string }[] = [
  { value: 'officials', label: 'Municipal Officials' },
  { value: 'tourism-staff', label: 'Tourism Office Staff' },
  { value: 'cso-partners', label: 'CSO & Community Partners' },
];

export function CoreCutoutsManager() {
  const { state, hasPermission, saveOfficials, saveSiteSettings } = useCms();
  const canEdit = hasPermission('manage_cutouts');

  const [officials, setOfficials] = useState<OfficialRecord[]>(() =>
    JSON.parse(JSON.stringify(state.officials))
  );
  const [showFloating, setShowFloating] = useState(
    state.settings.sectionVisibility.floatingCutouts
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setOfficials(JSON.parse(JSON.stringify(state.officials)));
    setShowFloating(state.settings.sectionVisibility.floatingCutouts);
  }, [state.officials, state.settings.sectionVisibility.floatingCutouts]);

  const pinnedCount = officials.filter((o) => o.showInFloatingCorner !== false).length;

  const updateOfficial = (idx: number, partial: Partial<OfficialRecord>) => {
    setOfficials((prev) => prev.map((item, i) => (i === idx ? { ...item, ...partial } : item)));
  };

  const addCutout = () => {
    setOfficials((prev) => [
      ...prev,
      {
        id: `cutout-${Date.now()}`,
        name: 'New Team Member',
        roleTitle: { en: 'Tourism Staff / Partner', fil: '' },
        officeBadge: { en: 'Tourism Office', fil: '' },
        welcomeQuote: {
          en: 'Welcome to Angat, Bulacan! We are glad to guide you around our hometown.',
          fil: '',
        },
        cutoutImageUrl: '/images/officials/tourism-officer-cutout.png',
        group: 'tourism-staff',
        hierarchyTier: 'staff-partner',
        showInFloatingCorner: false,
        isMayorFeatured: false,
        isPlaceholder: true,
      },
    ]);
  };

  const moveCutout = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= officials.length) return;
    setOfficials((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeCutout = (idx: number) => {
    const target = officials[idx];
    if (!target || !window.confirm(`Remove "${target.name}" from cardboard cutouts?`)) return;
    setOfficials((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      // Auto-translate any blank Filipino fields seamlessly before saving
      const hydrated: OfficialRecord[] = [];
      for (const o of officials) {
        const needs: { key: 'roleTitle' | 'officeBadge' | 'welcomeQuote'; text: string }[] = [];
        if (!o.roleTitle.fil.trim() && o.roleTitle.en.trim()) {
          needs.push({ key: 'roleTitle', text: o.roleTitle.en });
        }
        if (!o.officeBadge.fil.trim() && o.officeBadge.en.trim()) {
          needs.push({ key: 'officeBadge', text: o.officeBadge.en });
        }
        if (!o.welcomeQuote.fil.trim() && o.welcomeQuote.en.trim()) {
          needs.push({ key: 'welcomeQuote', text: o.welcomeQuote.en });
        }
        const next: OfficialRecord = {
          ...o,
          roleTitle: { ...o.roleTitle },
          officeBadge: { ...o.officeBadge },
          welcomeQuote: { ...o.welcomeQuote },
        };
        if (needs.length > 0) {
          const res = await autoTranslateBatchToFilipino(needs.map((n) => n.text));
          needs.forEach((n, i) => {
            next[n.key].fil = res.translations[i] || n.text;
          });
        }
        hydrated.push(next);
      }

      await saveOfficials(hydrated);
      if (showFloating !== state.settings.sectionVisibility.floatingCutouts) {
        await saveSiteSettings({
          ...state.settings,
          sectionVisibility: {
            ...state.settings.sectionVisibility,
            floatingCutouts: showFloating,
          },
        });
      }
      setFeedback({
        kind: 'success',
        text: `Saved ${hydrated.length} cutout standee(s) live to the website!`,
      });
      setTimeout(() => setFeedback(null), 3500);
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to save cutouts.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Cardboard Cutout Standees
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Add unlimited cutouts for Municipal Officials, Tourism Staff, and CSO Partners.
          </p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={addCutout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-ivory-100 border border-[#DDD6C7] text-xs sm:text-sm font-bold text-navy-900 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Person</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{saving ? 'Translating & Saving...' : 'Save All Cutouts'}</span>
            </button>
          </div>
        )}
      </div>

      {!canEdit && <AdminLockNotice />}

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold ${
            feedback.kind === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl p-4 sm:p-5 border border-[#E5DFD3]">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-[#B88424] shrink-0" />
          <div>
            <p className="text-sm font-bold text-navy-900">Show Floating Corner Cutouts</p>
            <p className="text-xs text-ink-500">
              Currently <strong>{pinnedCount}</strong> pinned to the corner
              {pinnedCount > 3 ? ' (tip: 3 or fewer keeps mobile screens cleanest!)' : '.'}
            </p>
          </div>
        </div>
        <input
          type="checkbox"
          disabled={!canEdit}
          checked={showFloating}
          onChange={(e) => setShowFloating(e.target.checked)}
          className="w-5 h-5 accent-navy-900"
        />
      </div>

      <div className="space-y-5">
        {officials.map((official, idx) => (
          <div
            key={official.id}
            className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-gold-300 text-[10px] font-bold">
                  #{idx + 1}
                </span>
                <h3 className="font-editorial text-xl font-semibold text-navy-900">
                  {official.name}
                </h3>
                {official.showInFloatingCorner !== false && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-400/25 text-[#8A6112] text-[10px] font-bold">
                    <Pin className="w-2.5 h-2.5" /> Floating Corner
                  </span>
                )}
              </div>

              {canEdit && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveCutout(idx, -1)}
                    className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 disabled:opacity-35 cursor-pointer"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === officials.length - 1}
                    onClick={() => moveCutout(idx, 1)}
                    className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 disabled:opacity-35 cursor-pointer"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCutout(idx)}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Remove cutout"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  Name / Display Label
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={official.name}
                  onChange={(e) => updateOfficial(idx, { name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  Group
                </label>
                <select
                  disabled={!canEdit}
                  value={official.group ?? 'officials'}
                  onChange={(e) => {
                    const nextGroup = e.target.value as CutoutGroup;
                    updateOfficial(idx, {
                      group: nextGroup,
                      ...(nextGroup !== 'officials'
                        ? { hierarchyTier: 'staff-partner', isMayorFeatured: false }
                        : {}),
                    });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
                >
                  {GROUP_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  Cutout Hierarchy Position
                </label>
                <select
                  disabled={!canEdit}
                  value={resolveCutoutHierarchyTier(official)}
                  onChange={(e) => {
                    const tier = e.target.value as CutoutHierarchyTier;
                    updateOfficial(idx, {
                      hierarchyTier: tier,
                      isMayorFeatured: tier === 'mayor',
                    });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
                >
                  {CUTOUT_HIERARCHY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 text-xs font-bold text-navy-900">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={official.showInFloatingCorner !== false}
                  onChange={(e) => updateOfficial(idx, { showInFloatingCorner: e.target.checked })}
                />
                <span>Pin to Floating Corner</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={Boolean(official.isMayorFeatured)}
                  onChange={(e) => updateOfficial(idx, { isMayorFeatured: e.target.checked })}
                />
                <span>Gold Elevated Highlight</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!canEdit}
                  checked={Boolean(official.isPlaceholder)}
                  onChange={(e) => updateOfficial(idx, { isPlaceholder: e.target.checked })}
                />
                <span>Placeholder Silhouette</span>
              </label>
            </div>

            <LocalizedInput
              label="Office / Organization Badge"
              value={official.officeBadge}
              disabled={!canEdit}
              onChange={(officeBadge) => updateOfficial(idx, { officeBadge })}
            />

            <LocalizedInput
              label="Role Title"
              value={official.roleTitle}
              disabled={!canEdit}
              onChange={(roleTitle) => updateOfficial(idx, { roleTitle })}
            />

            <LocalizedTextarea
              label="Welcome Quote"
              value={official.welcomeQuote}
              disabled={!canEdit}
              onChange={(welcomeQuote) => updateOfficial(idx, { welcomeQuote })}
              rows={2}
            />

            <ImageUploadField
              label="Transparent Cutout PNG"
              value={official.cutoutImageUrl}
              onChange={(cutoutImageUrl) => updateOfficial(idx, { cutoutImageUrl })}
              folder="officials"
              accept="image/png,image/webp"
              checkerboard
              helperText="Upload a transparent PNG cutout for the realistic standee effect."
              disabled={!canEdit}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
