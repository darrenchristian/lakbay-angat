import { useState } from 'react';
import { CheckCircle2, EyeOff, Lock, MapPin, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { resolveFeatureToggleStatus } from '@/services/cmsStorage';
import { autoTranslateBatchToFilipino } from '@/services/translateService';
import { AngatMap } from '@/components/AngatMap';
import { CoreMediaAttachmentsEditor } from '@/components/core/CoreMediaAttachmentsEditor';
import type { LocalProduct, PublishStatus } from '@/types/tourism';
import {
  AdminLockNotice,
  BarangaySelect,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
  StatusBadge,
  slugify,
} from '@/components/core/CoreUiHelpers';

function createEmptyProduct(): LocalProduct {
  return {
    id: `prod-${Date.now()}`,
    slug: '',
    name: { en: '', fil: '' },
    description: { en: '', fil: '' },
    categoryLabel: { en: 'Pasalubong', fil: '' },
    priceRange: '₱150 – ₱350',
    sellerName: 'Local Cooperative',
    barangay: 'Brgy. Sto. Cristo',
    imageUrl: '/images/destinations/dragon-fruit-depot.jpg',
    featured: false,
    status: 'draft',
  };
}

export function CoreProductsManager() {
  const { state, categories, publishedDestinations, canPublish, hasPermission, saveProduct, deleteProduct } =
    useCms();
  const canEdit = hasPermission('manage_products');

  const [editing, setEditing] = useState<LocalProduct | null>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [inlineSaved, setInlineSaved] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const isExistingEditing = Boolean(editing && state.products.some((p) => p.id === editing.id));

  const autoSaveExistingProduct = async (patch: Partial<LocalProduct>, label: string) => {
    if (!editing || !isExistingEditing) return;
    const nextItem: LocalProduct = { ...editing, ...patch };
    const nextStatus = patch.featured
      ? resolveFeatureToggleStatus(nextItem.status, true, canPublish)
      : nextItem.status;
    const saved = await saveProduct(nextItem, nextStatus);
    setEditing(saved);
    setInlineSaved(label);
    setTimeout(() => setInlineSaved(null), 2500);
  };

  const notify = (msg: string, kind: 'success' | 'error' = 'success') => {
    setFeedback({ kind, text: msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSave = async (status: PublishStatus) => {
    if (!editing || !editing.name.en.trim()) return;
    setSaving(true);
    try {
      const copy: LocalProduct = JSON.parse(JSON.stringify(editing));
      const pending: Array<{ assign: (v: string) => void; text: string }> = [];
      const enqueue = (field: { en: string; fil: string }, assign: (v: string) => void) => {
        if (!field.fil.trim() && field.en.trim()) pending.push({ assign, text: field.en.trim() });
      };
      enqueue(copy.name, (v) => (copy.name.fil = v));
      enqueue(copy.description, (v) => (copy.description.fil = v));
      enqueue(copy.categoryLabel, (v) => (copy.categoryLabel.fil = v));

      if (pending.length > 0) {
        const res = await autoTranslateBatchToFilipino(pending.map((p) => p.text));
        pending.forEach((p, idx) => p.assign(res.translations[idx] || p.text));
      }

      const saved = await saveProduct(
        {
          ...copy,
          slug: copy.slug || slugify(copy.name.en) || copy.id,
          name: { en: copy.name.en.trim(), fil: copy.name.fil.trim() || copy.name.en.trim() },
        },
        status
      );
      setEditing(null);
      notify(
        saved.status === 'published'
          ? `Published "${saved.name.en}".`
          : `Saved "${saved.name.en}" as Draft.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (prod: LocalProduct) => {
    if (!canPublish) return;
    setTogglingId(prod.id);
    try {
      const next = !prod.featured;
      const nextStatus = resolveFeatureToggleStatus(prod.status, next, canPublish);
      const wasDraft = prod.status === 'draft' && nextStatus === 'published';
      await saveProduct({ ...prod, featured: next }, nextStatus);
      notify(
        next
          ? wasDraft
            ? `⭐ Published & featured "${prod.name.en}" live on the homepage!`
            : `⭐ "${prod.name.en}" is now featured on the Homepage & Top Strip.`
          : `Removed "${prod.name.en}" from featured.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Local Products &amp; Pasalubong
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Click ⭐ Feature to promote any product right into the Homepage Featured Carousel.
            Filipino auto-translates on save.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setEditing(createEmptyProduct())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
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

      {editing && (
        <div className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-7 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EFEAE0]">
            <h3 className="font-editorial text-xl font-semibold text-navy-900">
              {state.products.some((p) => p.id === editing.id) ? 'Edit Product' : 'New Product'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-lg hover:bg-ivory-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <LocalizedInput
            label="Product Name"
            value={editing.name}
            onChange={(name) => setEditing({ ...editing, name })}
            required
          />

          <LocalizedTextarea
            label="Description"
            value={editing.description}
            onChange={(description) => setEditing({ ...editing, description })}
            rows={2}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LocalizedInput
              label="Category Badge"
              value={editing.categoryLabel}
              onChange={(categoryLabel) => setEditing({ ...editing, categoryLabel })}
            />
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Price Range
              </label>
              <input
                type="text"
                value={editing.priceRange}
                onChange={(e) => setEditing({ ...editing, priceRange: e.target.value })}
                placeholder="₱120 – ₱250"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Seller / Producer
              </label>
              <input
                type="text"
                value={editing.sellerName}
                onChange={(e) => setEditing({ ...editing, sellerName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
            </div>
            <BarangaySelect
              label="Barangay"
              value={editing.barangay}
              onChange={(barangay) => setEditing({ ...editing, barangay })}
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
                placeholder="auto-generated from name"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Availability / Contact Note
              </label>
              <input
                type="text"
                value={editing.contactNote ?? ''}
                onChange={(e) => setEditing({ ...editing, contactNote: e.target.value })}
                placeholder="e.g. Open daily 8 AM – 6 PM"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
            </div>
          </div>

          {/* Location Coordinates + Expandable Map Pin Picker */}
          <div className="rounded-2xl border border-[#E5DFD3] bg-ivory-50/75 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
                <MapPin className="w-3.5 h-3.5 text-[#0F6B4A]" />
                <span>Shop / Farm Location Coordinates</span>
              </span>
              <div className="flex items-center gap-2">
                {editing.coordinates && (
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, coordinates: undefined })}
                    className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Clear Coordinates
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowMapPicker((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{showMapPicker ? 'Hide Map Picker' : 'Pick Location on Map'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  Latitude
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={editing.coordinates?.lat ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      setEditing({ ...editing, coordinates: undefined });
                      return;
                    }
                    setEditing({
                      ...editing,
                      coordinates: {
                        lat: Number(val),
                        lng: editing.coordinates?.lng ?? 121.022,
                      },
                    });
                  }}
                  placeholder="14.927880"
                  className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] bg-white text-sm font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  Longitude
                </label>
                <input
                  type="number"
                  step="0.000001"
                  value={editing.coordinates?.lng ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      setEditing({ ...editing, coordinates: undefined });
                      return;
                    }
                    setEditing({
                      ...editing,
                      coordinates: {
                        lat: editing.coordinates?.lat ?? 14.928,
                        lng: Number(val),
                      },
                    });
                  }}
                  placeholder="121.028920"
                  className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] bg-white text-sm font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  Google Maps Query (Optional)
                </label>
                <input
                  type="text"
                  value={editing.googleMapsQuery ?? ''}
                  onChange={(e) => setEditing({ ...editing, googleMapsQuery: e.target.value })}
                  placeholder="Seller name Angat Bulacan"
                  className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] bg-white text-sm"
                />
              </div>
            </div>

            {showMapPicker && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] text-ink-500">
                  Click anywhere on the Angat map below to drop a gold pin and auto-fill Latitude
                  and Longitude.
                </p>
                <AngatMap
                  destinations={publishedDestinations}
                  categories={categories}
                  pickerMode
                  pickerCoords={editing.coordinates ?? null}
                  heightClass="h-[280px]"
                  interactiveScrollWheel
                  onMapCoordinatePick={(coords) =>
                    setEditing((prev) => (prev ? { ...prev, coordinates: coords } : prev))
                  }
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-navy-900 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => {
                  const next = e.target.checked;
                  setEditing({ ...editing, featured: next });
                  if (isExistingEditing && canPublish) {
                    void autoSaveExistingProduct({ featured: next }, 'Featured status saved ✓');
                  }
                }}
              />
              <span>⭐ Feature in Homepage Carousel &amp; Top Strip</span>
            </label>
            {inlineSaved && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                {inlineSaved}
              </span>
            )}
          </div>

          <ImageUploadField
            label="Product Photo"
            value={editing.imageUrl}
            onChange={(imageUrl) => setEditing({ ...editing, imageUrl })}
            folder="products"
          />

          <CoreMediaAttachmentsEditor
            folder="products"
            gallery={editing.gallery ?? []}
            videos={editing.videos ?? []}
            defaultTitle={editing.name.en}
            onChangeGallery={(gallery) => setEditing({ ...editing, gallery })}
            onChangeVideos={(videos) => setEditing({ ...editing, videos })}
            onAutoSaveMedia={
              isExistingEditing && canPublish
                ? (patch) => autoSaveExistingProduct(patch, 'Media feature saved ✓')
                : undefined
            }
          />

          <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap justify-end gap-2.5">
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
              onClick={() => handleSave('draft')}
              className="px-4 py-2 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Translating & Saving...' : 'Save as Draft'}
            </button>
            {canPublish ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave('published')}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{saving ? 'Publishing...' : 'Publish Live'}</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EFEAE0] text-ink-500 text-xs font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>Publish (Requires Permission)</span>
              </span>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E5DFD3] divide-y divide-[#F3EFE6]">
        {state.products.map((prod) => (
          <div key={prod.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src={prod.imageUrl}
              alt={prod.name.en}
              className="w-20 h-14 rounded-xl object-cover shrink-0 bg-navy-900"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-editorial text-base font-semibold text-navy-900 truncate">
                  {prod.name.en}
                </h3>
                <StatusBadge status={prod.status} />
                <span className="text-xs font-bold text-[#B88424]">{prod.priceRange}</span>
                {prod.featured && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-400/25 text-[#8A6112] text-[10px] font-bold uppercase">
                    <Star className="w-2.5 h-2.5 fill-current" /> Featured
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-500 mt-0.5 truncate">
                {prod.sellerName} · {prod.barangay}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {canPublish && (
                <button
                  type="button"
                  disabled={togglingId === prod.id}
                  onClick={() => handleToggleFeatured(prod)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-60 ${
                    prod.featured
                      ? 'bg-gold-400/20 border-gold-400 text-[#8A6112]'
                      : 'border-[#DDD6C7] text-ink-500 hover:text-[#8A6112]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${prod.featured ? 'fill-current' : ''}`} />
                  <span>
                    {togglingId === prod.id ? 'Saving...' : prod.featured ? 'Featured' : 'Feature'}
                  </span>
                </button>
              )}

              {canEdit && (canPublish || prod.status === 'draft') ? (
                <button
                  type="button"
                  onClick={() => setEditing(JSON.parse(JSON.stringify(prod)))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold text-navy-900 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFEAE0] text-ink-500 text-xs font-bold cursor-not-allowed">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Locked</span>
                </span>
              )}
              {canPublish && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      saveProduct(prod, prod.status === 'published' ? 'draft' : 'published').catch(
                        (err) =>
                          notify(err instanceof Error ? err.message : 'Status update failed.', 'error')
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                  >
                    {prod.status === 'published' ? (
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
                    onClick={() => {
                      if (window.confirm(`Delete "${prod.name.en}"?`)) {
                        deleteProduct(prod.id).catch((err) =>
                          notify(err instanceof Error ? err.message : 'Delete failed.', 'error')
                        );
                      }
                    }}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
