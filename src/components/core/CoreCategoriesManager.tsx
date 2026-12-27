import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { autoTranslateBatchToFilipino } from '@/services/translateService';
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from '@/components/CategoryIcon';
import {
  AdminLockNotice,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
  slugify,
} from '@/components/core/CoreUiHelpers';
import type { Category, CategoryIconName } from '@/types/tourism';

const ACCENT_SWATCHES = [
  '#0B2259',
  '#0F6B4A',
  '#B87314',
  '#1D56B8',
  '#9E2A2B',
  '#5B4B8A',
  '#0D7C7B',
  '#8E3B46',
  '#2E6F40',
  '#B88424',
];

function createEmptyCategory(): Category {
  return {
    id: `cat-${Date.now()}`,
    slug: '',
    brochureHeading: '',
    name: { en: '', fil: '' },
    shortName: { en: '', fil: '' },
    tagline: { en: '', fil: '' },
    description: { en: '', fil: '' },
    heroImage: '/images/destinations/angat-river.jpg',
    accentHex: '#1D56B8',
    badgeClass: 'text-white',
    pinHex: '#1D56B8',
    iconName: 'Compass',
  };
}

export function CoreCategoriesManager() {
  const { state, categories, hasPermission, canPublish, saveSiteSettings, saveDestination } =
    useCms();
  const canEdit = hasPermission('manage_destinations') || hasPermission('manage_theme_footer');

  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingTarget, setDeletingTarget] = useState<Category | null>(null);
  const [reassignSlug, setReassignSlug] = useState<string>('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const notify = (text: string, kind: 'success' | 'error' = 'success') => {
    setFeedback({ kind, text });
    setTimeout(() => setFeedback(null), kind === 'error' ? 7000 : 4500);
  };

  const getUsageCount = (slug: string) =>
    state.destinations.filter((d) => d.categorySlug === slug).length;

  const persistCategories = async (next: Category[], successMsg: string) => {
    await saveSiteSettings({ ...state.settings, categories: next });
    notify(successMsg);
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!editing.name.en.trim()) {
      notify('Please enter a category name in English.', 'error');
      return;
    }

    setSaving(true);
    try {
      const copy: Category = JSON.parse(JSON.stringify(editing));
      const pending: Array<{ assign: (v: string) => void; text: string }> = [];
      const enqueue = (field: { en: string; fil: string }, assign: (v: string) => void) => {
        if (!field.fil.trim() && field.en.trim()) pending.push({ assign, text: field.en.trim() });
      };
      if (!copy.shortName.en.trim()) copy.shortName.en = copy.name.en.trim();
      enqueue(copy.name, (v) => (copy.name.fil = v));
      enqueue(copy.shortName, (v) => (copy.shortName.fil = v));
      enqueue(copy.tagline, (v) => (copy.tagline.fil = v));
      enqueue(copy.description, (v) => (copy.description.fil = v));

      let translatedCount = 0;
      if (pending.length > 0) {
        const res = await autoTranslateBatchToFilipino(pending.map((p) => p.text));
        pending.forEach((p, idx) => p.assign(res.translations[idx] || p.text));
        translatedCount = pending.length;
      }

      const finalSlug = slugify(copy.slug.trim() || copy.name.en) || copy.id;
      const existingIdx = categories.findIndex((c) => c.id === copy.id);

      const duplicateSlug = categories.find((c) => c.slug === finalSlug && c.id !== copy.id);
      if (duplicateSlug) {
        notify(`Another category already uses the slug "${finalSlug}".`, 'error');
        setSaving(false);
        return;
      }

      const normalized: Category = {
        ...copy,
        slug: finalSlug,
        pinHex: copy.accentHex,
        brochureHeading: copy.brochureHeading.trim() || copy.name.en.trim().toUpperCase(),
        name: { en: copy.name.en.trim(), fil: copy.name.fil.trim() || copy.name.en.trim() },
        shortName: {
          en: copy.shortName.en.trim() || copy.name.en.trim(),
          fil: copy.shortName.fil.trim() || copy.shortName.en.trim() || copy.name.en.trim(),
        },
        tagline: { en: copy.tagline.en.trim(), fil: copy.tagline.fil.trim() },
        description: { en: copy.description.en.trim(), fil: copy.description.fil.trim() },
      };

      const nextList =
        existingIdx === -1
          ? [...categories, normalized]
          : categories.map((c) => (c.id === normalized.id ? normalized : c));

      await persistCategories(
        nextList,
        `${existingIdx === -1 ? 'Added' : 'Updated'} category "${normalized.name.en}"${
          translatedCount > 0 ? ` (auto-translated ${translatedCount} field(s) to Filipino)` : ''
        }.`
      );
      setEditing(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save category.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    try {
      await persistCategories(next, 'Category display order updated.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Reorder failed.', 'error');
    }
  };

  const startDelete = (cat: Category) => {
    if (categories.length <= 1) {
      notify('You must keep at least one tourism category.', 'error');
      return;
    }
    const usage = getUsageCount(cat.slug);
    const fallbackTarget = categories.find((c) => c.id !== cat.id)?.slug || '';
    if (usage === 0) {
      if (!window.confirm(`Delete category "${cat.name.en}"?`)) return;
      persistCategories(
        categories.filter((c) => c.id !== cat.id),
        `Deleted category "${cat.name.en}".`
      ).catch((err) => notify(err instanceof Error ? err.message : 'Delete failed.', 'error'));
      return;
    }
    setReassignSlug(fallbackTarget);
    setDeletingTarget(cat);
  };

  const confirmDeleteWithReassign = async () => {
    if (!deletingTarget || !reassignSlug) return;
    setSaving(true);
    try {
      const affected = state.destinations.filter((d) => d.categorySlug === deletingTarget.slug);
      for (const dest of affected) {
        await saveDestination(
          { ...dest, categorySlug: reassignSlug },
          (dest.status ?? 'published')
        );
      }
      await persistCategories(
        categories.filter((c) => c.id !== deletingTarget.id),
        `Reassigned ${affected.length} destination(s) and deleted "${deletingTarget.name.en}".`
      );
      setDeletingTarget(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not reassign and delete.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-editorial text-xl font-semibold text-navy-900">
            Tourism Categories ({categories.length})
          </h3>
          <p className="text-xs sm:text-sm text-ink-500">
            Add, customize, or reorder categories. Updates flow automatically to the homepage Bento
            grid, directory filters, map pins, and footer.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setEditing(createEmptyCategory())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold hover:opacity-92 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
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

      {/* Safe Delete + Reassign Modal Banner */}
      {deletingTarget && (
        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <p className="text-sm font-bold text-amber-950">
                Reassign destinations before deleting &ldquo;{deletingTarget.name.en}&rdquo;
              </p>
              <p className="text-xs text-amber-900">
                {getUsageCount(deletingTarget.slug)} destination(s) currently belong to this
                category. Move them to another category first so nothing is lost.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
            <select
              value={reassignSlug}
              onChange={(e) => setReassignSlug(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-amber-300 bg-white text-sm"
            >
              {categories
                .filter((c) => c.id !== deletingTarget.id)
                .map((c) => (
                  <option key={c.id} value={c.slug}>
                    Move to: {c.name.en}
                  </option>
                ))}
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeletingTarget(null)}
                className="px-4 py-2 rounded-xl border border-amber-300 bg-white text-xs font-bold text-ink-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || !canPublish}
                onClick={confirmDeleteWithReassign}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Moving & Deleting...' : 'Move & Delete'}
              </button>
            </div>
          </div>
          {!canPublish && (
            <p className="text-[11px] font-semibold text-amber-900">
              Note: Publish permission is required to reassign and delete existing destinations’
              categories.
            </p>
          )}
        </div>
      )}

      {/* Inline Editor */}
      {editing && (
        <div className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-7 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EFEAE0]">
            <div className="flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
                style={{ backgroundColor: editing.accentHex }}
              >
                <CategoryIcon iconName={editing.iconName} className="w-4 h-4 text-[#F2D28B]" />
              </span>
              <h4 className="font-editorial text-lg font-semibold text-navy-900">
                {categories.some((c) => c.id === editing.id)
                  ? `Edit Category: ${editing.name.en}`
                  : 'New Tourism Category'}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-lg hover:bg-ivory-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LocalizedInput
              label="Category Name"
              value={editing.name}
              onChange={(name) =>
                setEditing((prev) =>
                  prev ? { ...prev, name, slug: prev.slug || slugify(name.en) } : prev
                )
              }
              required
            />
            <LocalizedInput
              label="Short Chip Label (Filters & Pills)"
              value={editing.shortName}
              onChange={(shortName) => setEditing({ ...editing, shortName })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                URL Slug
              </label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                placeholder="eco-adventure"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Category Eyebrow Heading
              </label>
              <input
                type="text"
                value={editing.brochureHeading}
                onChange={(e) => setEditing({ ...editing, brochureHeading: e.target.value })}
                placeholder="ECO-ADVENTURE & OUTDOORS"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
            </div>
          </div>

          <LocalizedInput
            label="Short Tagline"
            value={editing.tagline}
            onChange={(tagline) => setEditing({ ...editing, tagline })}
          />

          <LocalizedTextarea
            label="Category Page Description"
            value={editing.description}
            onChange={(description) => setEditing({ ...editing, description })}
            rows={2}
          />

          {/* Icon Picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Icon
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {CATEGORY_ICON_OPTIONS.map((opt) => {
                const selected = editing.iconName === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setEditing({ ...editing, iconName: opt.value as CategoryIconName })
                    }
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      selected
                        ? 'bg-navy-900 text-gold-300 border-navy-900 shadow-xs'
                        : 'bg-ivory-50 text-ink-700 border-[#E5DFD3] hover:border-navy-900/40'
                    }`}
                  >
                    <CategoryIcon iconName={opt.value} className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Color Swatches */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Badge &amp; Map Pin Color
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setEditing({ ...editing, accentHex: hex, pinHex: hex })}
                  aria-label={`Use color ${hex}`}
                  className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                    editing.accentHex.toLowerCase() === hex.toLowerCase()
                      ? 'border-navy-900 scale-110 ring-2 ring-gold-400'
                      : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#DDD6C7] bg-white text-xs font-mono cursor-pointer">
                <input
                  type="color"
                  value={editing.accentHex}
                  onChange={(e) =>
                    setEditing({ ...editing, accentHex: e.target.value, pinHex: e.target.value })
                  }
                  className="w-5 h-5 rounded border-0 cursor-pointer"
                />
                <span>{editing.accentHex}</span>
              </label>
            </div>
          </div>

          <ImageUploadField
            label="Cover Photo"
            value={editing.heroImage}
            onChange={(heroImage) => setEditing({ ...editing, heroImage })}
            folder="destinations"
          />

          <div className="pt-3 border-t border-[#EFEAE0] flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 rounded-xl border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{saving ? 'Translating & Saving...' : 'Save Category'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Categories List */}
      <div className="bg-white rounded-2xl border border-[#E5DFD3] divide-y divide-[#F3EFE6] overflow-hidden">
        {categories.map((cat, idx) => {
          const usage = getUsageCount(cat.slug);
          return (
            <div
              key={cat.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-ivory-50/70 transition-colors"
            >
              <div className="relative w-20 h-14 rounded-xl overflow-hidden bg-navy-900 shrink-0">
                <img
                  src={cat.heroImage}
                  alt={cat.name.en}
                  className="w-full h-full object-cover"
                />
                <span
                  className="absolute bottom-1 left-1 w-6 h-6 rounded-lg flex items-center justify-center shadow"
                  style={{ backgroundColor: cat.accentHex }}
                >
                  <CategoryIcon iconName={cat.iconName} className="w-3.5 h-3.5 text-[#F2D28B]" />
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-editorial text-base font-semibold text-navy-900 truncate">
                    {cat.name.en}
                  </h4>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                    style={{ backgroundColor: cat.accentHex }}
                  >
                    {usage} {usage === 1 ? 'destination' : 'destinations'}
                  </span>
                </div>
                <p className="text-xs text-ink-500 truncate mt-0.5">
                  /categories/{cat.slug} · Chip: {cat.shortName.en}
                </p>
              </div>

              {canEdit && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Move category up"
                    className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-600 hover:bg-ivory-100 disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move category down"
                    className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-600 hover:bg-ivory-100 disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(JSON.parse(JSON.stringify(cat)))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold text-navy-900 hover:bg-ivory-100 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startDelete(cat)}
                    aria-label={`Delete ${cat.name.en}`}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
