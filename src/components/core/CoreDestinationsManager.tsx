import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  FilePlus2,
  Lock,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { resolveFeatureToggleStatus } from '@/services/cmsStorage';
import { autoTranslateBatchToFilipino } from '@/services/translateService';
import { CoreCategoriesManager } from '@/components/core/CoreCategoriesManager';
import { CoreMediaAttachmentsEditor } from '@/components/core/CoreMediaAttachmentsEditor';
import type { CategorySlug, Destination, PublishStatus } from '@/types/tourism';
import {
  AdminLockNotice,
  BarangaySelect,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
  StatusBadge,
  slugify,
} from '@/components/core/CoreUiHelpers';

function createEmptyDestination(): Destination {
  return {
    id: `dest-${Date.now()}`,
    slug: '',
    categorySlug: 'heritage-religious',
    name: { en: '', fil: '' },
    tagline: { en: '', fil: '' },
    brochureDescription: { en: '', fil: '' },
    visitorNotes: { en: '', fil: '' },
    barangay: 'Brgy. Sto. Cristo',
    addressLabel: { en: 'Brgy. Sto. Cristo, Angat, Bulacan', fil: '' },
    coordinates: { lat: 14.928, lng: 121.022 },
    googleMapsQuery: 'Angat Bulacan',
    bestTimeToVisit: { en: 'Morning to late afternoon', fil: '' },
    highlights: [{ en: '', fil: '' }],
    heroImage: '/images/destinations/sta-monica-parish-church.jpg',
    gallery: [],
    featured: false,
    yearEstablished: '',
    status: 'draft',
  };
}

export function CoreDestinationsManager() {
  const { state, categories, canPublish, hasPermission, saveDestination, deleteDestination } =
    useCms();
  const canEdit = hasPermission('manage_destinations');

  const [subTab, setSubTab] = useState<'destinations' | 'categories'>('destinations');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [editing, setEditing] = useState<Destination | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [inlineSaved, setInlineSaved] = useState<string | null>(null);

  const isExistingEditing = Boolean(
    editing && state.destinations.some((d) => d.id === editing.id)
  );

  const autoSaveExistingDestination = async (patch: Partial<Destination>, label: string) => {
    if (!editing || !isExistingEditing) return;
    const nextItem: Destination = { ...editing, ...patch };
    const nextStatus = patch.featured
      ? resolveFeatureToggleStatus(nextItem.status, true, canPublish)
      : nextItem.status ?? 'published';
    const saved = await saveDestination(nextItem, nextStatus);
    setEditing(saved);
    setInlineSaved(label);
    setTimeout(() => setInlineSaved(null), 2500);
  };

  const filtered = useMemo(() => {
    return state.destinations.filter((d) => {
      const s = d.status ?? 'published';
      if (statusFilter !== 'all' && s !== statusFilter) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return `${d.name.en} ${d.name.fil} ${d.barangay} ${d.slug}`.toLowerCase().includes(q);
    });
  }, [state.destinations, statusFilter, query]);

  const notify = (msg: string, kind: 'success' | 'error' = 'success') => {
    setFeedback({ kind, text: msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSave = async (requestedStatus: PublishStatus) => {
    if (!editing) return;
    if (!editing.name.en.trim()) {
      notify('Please enter a destination name in English first.', 'error');
      return;
    }
    setSaving(true);
    try {
      const copy: Destination = JSON.parse(JSON.stringify(editing));
      // Auto-translate any blank Filipino fields in one batch call
      const pending: Array<{ assign: (val: string) => void; text: string }> = [];
      const enqueue = (field: { en: string; fil: string }, assign: (v: string) => void) => {
        if (!field.fil.trim() && field.en.trim()) pending.push({ assign, text: field.en.trim() });
      };
      enqueue(copy.name, (v) => (copy.name.fil = v));
      enqueue(copy.tagline, (v) => (copy.tagline.fil = v));
      enqueue(copy.brochureDescription, (v) => (copy.brochureDescription.fil = v));
      enqueue(copy.visitorNotes, (v) => (copy.visitorNotes.fil = v));
      enqueue(copy.addressLabel, (v) => (copy.addressLabel.fil = v));
      enqueue(copy.bestTimeToVisit, (v) => (copy.bestTimeToVisit.fil = v));
      copy.highlights.forEach((h) => enqueue(h, (v) => (h.fil = v)));

      let translatedCount = 0;
      if (pending.length > 0) {
        const res = await autoTranslateBatchToFilipino(pending.map((p) => p.text));
        pending.forEach((p, idx) => p.assign(res.translations[idx] || p.text));
        translatedCount = pending.length;
      }

      const finalSlug = copy.slug.trim() || slugify(copy.name.en) || copy.id;
      const cleanedGallery = copy.gallery.length
        ? copy.gallery
        : [
            {
              id: `${copy.id}-hero`,
              url: copy.heroImage,
              caption: copy.tagline,
              alt: copy.name,
              isPrimary: true,
            },
          ];

      const payload: Destination = {
        ...copy,
        slug: finalSlug,
        name: { en: copy.name.en.trim(), fil: copy.name.fil.trim() || copy.name.en.trim() },
        highlights: copy.highlights.filter((h) => h.en.trim() || h.fil.trim()),
        gallery: cleanedGallery,
        yearEstablished: copy.yearEstablished?.trim() || undefined,
      };
      const saved = await saveDestination(payload, requestedStatus);
      setEditing(null);
      notify(
        `${saved.status === 'published' ? 'Published' : 'Saved Draft'} "${saved.name.en}"${
          translatedCount > 0 ? ` (auto-translated ${translatedCount} field(s) to Filipino)` : ''
        }.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (dest: Destination) => {
    if (!canPublish) return;
    setTogglingId(dest.id);
    try {
      const nextFeatured = !dest.featured;
      const currentStatus = (dest.status ?? 'published') as PublishStatus;
      const nextStatus = resolveFeatureToggleStatus(currentStatus, nextFeatured, canPublish);
      const wasDraft = currentStatus === 'draft' && nextStatus === 'published';
      await saveDestination({ ...dest, featured: nextFeatured }, nextStatus);
      notify(
        nextFeatured
          ? wasDraft
            ? `⭐ Published & featured "${dest.name.en}" live on the homepage!`
            : `⭐ "${dest.name.en}" is now featured in the Homepage Carousel & Hero Strip.`
          : `Removed "${dest.name.en}" from featured.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update featured state.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleStatus = async (dest: Destination) => {
    if (!canPublish) return;
    const next: PublishStatus = (dest.status ?? 'published') === 'published' ? 'draft' : 'published';
    try {
      await saveDestination(dest, next);
      notify(
        next === 'published'
          ? `"${dest.name.en}" is now Published.`
          : `"${dest.name.en}" moved back to Draft.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Status update failed.', 'error');
    }
  };

  const handleDelete = async (dest: Destination) => {
    if (!canPublish) return;
    if (!window.confirm(`Permanently delete "${dest.name.en}"?`)) return;
    try {
      await deleteDestination(dest.id);
      notify(`Deleted "${dest.name.en}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-Tab Switcher: Destinations | Tourism Categories */}
      <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white border border-[#E5DFD3] shadow-xs">
        <button
          type="button"
          onClick={() => setSubTab('destinations')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            subTab === 'destinations'
              ? 'bg-navy-900 text-gold-300 shadow-xs'
              : 'text-ink-500 hover:text-navy-900'
          }`}
        >
          Destinations ({state.destinations.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('categories')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            subTab === 'categories'
              ? 'bg-navy-900 text-gold-300 shadow-xs'
              : 'text-ink-500 hover:text-navy-900'
          }`}
        >
          Tourism Categories ({categories.length})
        </button>
      </div>

      {subTab === 'categories' ? (
        <CoreCategoriesManager />
      ) : (
        <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">Destinations</h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Click ⭐ Feature to promote any published landmark right into the Homepage Carousel &amp;
            Hero Strip. Filipino auto-translates on save.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setEditing(createEmptyDestination())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold hover:opacity-92 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Destination</span>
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

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, barangay, or slug..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#DDD6C7] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-400"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer border ${
                statusFilter === st
                  ? 'bg-navy-900 text-gold-300 border-navy-900'
                  : 'bg-white text-ink-500 border-[#DDD6C7]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Editor Panel */}
      {editing && (
        <div className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-7 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#EFEAE0]">
            <div className="flex items-center gap-2.5">
              <FilePlus2 className="w-5 h-5 text-[#B88424]" />
              <h3 className="font-editorial text-xl font-semibold text-navy-900">
                {state.destinations.some((d) => d.id === editing.id)
                  ? `Edit: ${editing.name.en}`
                  : 'New Destination'}
              </h3>
              <StatusBadge status={editing.status} />
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-lg hover:bg-ivory-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <LocalizedInput
            label="Destination Name"
            value={editing.name}
            onChange={(name) =>
              setEditing((prev) =>
                prev ? { ...prev, name, slug: prev.slug || slugify(name.en) } : prev
              )
            }
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                URL Slug
              </label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                placeholder="auto-generated"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Tourism Category
              </label>
              <select
                value={editing.categorySlug}
                onChange={(e) =>
                  setEditing({ ...editing, categorySlug: e.target.value as CategorySlug })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name.en}
                  </option>
                ))}
              </select>
            </div>

            <BarangaySelect
              label="Barangay"
              value={editing.barangay}
              onChange={(barangay) => setEditing({ ...editing, barangay })}
            />
          </div>

          <LocalizedInput
            label="Short Tagline"
            value={editing.tagline}
            onChange={(tagline) => setEditing({ ...editing, tagline })}
          />

          <LocalizedTextarea
            label="Brochure Description"
            value={editing.brochureDescription}
            onChange={(brochureDescription) => setEditing({ ...editing, brochureDescription })}
            rows={3}
          />

          <LocalizedTextarea
            label="Extended Visitor Notes"
            value={editing.visitorNotes}
            onChange={(visitorNotes) => setEditing({ ...editing, visitorNotes })}
            rows={3}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LocalizedInput
              label="Address Label"
              value={editing.addressLabel}
              onChange={(addressLabel) => setEditing({ ...editing, addressLabel })}
            />
            <LocalizedInput
              label="Best Time to Visit"
              value={editing.bestTimeToVisit}
              onChange={(bestTimeToVisit) => setEditing({ ...editing, bestTimeToVisit })}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Latitude
              </label>
              <input
                type="number"
                step="0.000001"
                value={editing.coordinates.lat}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    coordinates: { ...editing.coordinates, lat: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Longitude
              </label>
              <input
                type="number"
                step="0.000001"
                value={editing.coordinates.lng}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    coordinates: { ...editing.coordinates, lng: Number(e.target.value) },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Year Est.
              </label>
              <input
                type="text"
                value={editing.yearEstablished ?? ''}
                onChange={(e) => setEditing({ ...editing, yearEstablished: e.target.value })}
                placeholder="Optional"
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
            </div>
            <div className="space-y-1 flex flex-col justify-end pb-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-navy-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.featured)}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setEditing({ ...editing, featured: next });
                      if (isExistingEditing && canPublish) {
                        void autoSaveExistingDestination({ featured: next }, 'Saved ✓');
                      }
                    }}
                    className="rounded"
                  />
                  <span>⭐ Feature on Homepage</span>
                </label>
                {inlineSaved && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    {inlineSaved}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Google Maps Search Query
            </label>
            <input
              type="text"
              value={editing.googleMapsQuery}
              onChange={(e) => setEditing({ ...editing, googleMapsQuery: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
            />
          </div>

          <ImageUploadField
            label="Hero Photo"
            value={editing.heroImage}
            onChange={(heroImage) => setEditing({ ...editing, heroImage })}
            folder="destinations"
          />

          <CoreMediaAttachmentsEditor
            folder="destinations"
            gallery={editing.gallery ?? []}
            videos={editing.videos ?? []}
            defaultTitle={editing.name.en}
            onChangeGallery={(gallery) => setEditing({ ...editing, gallery })}
            onChangeVideos={(videos) => setEditing({ ...editing, videos })}
            onAutoSaveMedia={
              isExistingEditing && canPublish
                ? (patch) => autoSaveExistingDestination(patch, 'Saved ✓')
                : undefined
            }
          />

          {/* Highlights */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Highlights (Auto-translated to Filipino on save)
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    highlights: [...editing.highlights, { en: '', fil: '' }],
                  })
                }
                className="text-xs font-bold text-azure-600 hover:underline cursor-pointer"
              >
                + Add Highlight
              </button>
            </div>
            {editing.highlights.map((h, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={h.en}
                  onChange={(e) => {
                    const copy = [...editing.highlights];
                    copy[idx] = { ...h, en: e.target.value };
                    setEditing({ ...editing, highlights: copy });
                  }}
                  placeholder="Describe highlight in English"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      highlights: editing.highlights.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#EFEAE0] flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 rounded-xl border border-[#DDD6C7] text-xs sm:text-sm font-bold text-ink-500 hover:bg-ivory-100 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Translating & Saving...' : 'Save as Draft'}
            </button>

            {canPublish ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('published')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-navy-900 hover:opacity-92 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? 'Publishing...' : 'Publish Live'}</span>
              </button>
            ) : (
              <span
                title="Only users with Publish permission can publish destinations live."
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EFEAE0] text-ink-500 text-xs font-bold cursor-not-allowed"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Publish (Requires Permission)</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* List Table */}
      <div className="bg-white rounded-2xl border border-[#E5DFD3] overflow-hidden divide-y divide-[#F3EFE6]">
        {filtered.map((dest) => (
          <div
            key={dest.id}
            className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-ivory-50/70 transition-colors"
          >
            <img
              src={dest.heroImage}
              alt={dest.name.en}
              className="w-20 h-14 rounded-xl object-cover bg-navy-900 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-editorial text-base font-semibold text-navy-900 truncate">
                  {dest.name.en}
                </h3>
                <StatusBadge status={dest.status} />
                {dest.featured && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-400/25 text-[#8A6112] text-[10px] font-bold uppercase">
                    <Star className="w-2.5 h-2.5 fill-current" /> Featured
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-500 truncate mt-0.5">
                {dest.barangay} · /{dest.slug}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {canPublish && (
                <button
                  type="button"
                  disabled={togglingId === dest.id}
                  onClick={() => handleToggleFeatured(dest)}
                  title={dest.featured ? 'Remove from Homepage Featured Strip & Carousel' : 'Feature on Homepage (auto-publishes Drafts)'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-60 ${
                    dest.featured
                      ? 'bg-gold-400/20 border-gold-400 text-[#8A6112]'
                      : 'border-[#DDD6C7] text-ink-500 hover:text-[#8A6112]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${dest.featured ? 'fill-current' : ''}`} />
                  <span>
                    {togglingId === dest.id ? 'Saving...' : dest.featured ? 'Featured' : 'Feature'}
                  </span>
                </button>
              )}

              {canEdit && (canPublish || (dest.status ?? 'published') === 'draft') ? (
                <button
                  type="button"
                  onClick={() => setEditing(JSON.parse(JSON.stringify(dest)))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold text-navy-900 hover:bg-ivory-100 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              ) : (
                <span
                  title="Published records require Publish permission to edit."
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFEAE0] text-ink-500 text-xs font-bold cursor-not-allowed"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Locked</span>
                </span>
              )}
              {canPublish && (
                <>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(dest)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold text-ink-500 hover:bg-ivory-100 cursor-pointer"
                  >
                    {(dest.status ?? 'published') === 'published' ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="text-emerald-700">Publish</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(dest)}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete destination"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="p-10 text-center text-sm text-ink-500">
            No destinations match your filter.
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
}
