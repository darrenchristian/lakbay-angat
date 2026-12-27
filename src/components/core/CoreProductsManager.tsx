import { useState } from 'react';
import { CheckCircle2, EyeOff, Lock, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { autoTranslateBatchToFilipino } from '@/services/translateService';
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
  const { state, canPublish, hasPermission, saveProduct, deleteProduct } = useCms();
  const canEdit = hasPermission('manage_products');

  const [editing, setEditing] = useState<LocalProduct | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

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
    try {
      const next = !prod.featured;
      await saveProduct({ ...prod, featured: next }, prod.status);
      notify(
        next
          ? `⭐ "${prod.name.en}" is now featured in the Homepage Carousel & top of Pasalubong.`
          : `Removed "${prod.name.en}" from featured carousel.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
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

          <label className="inline-flex items-center gap-2 text-xs font-bold text-navy-900 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(editing.featured)}
              onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
            />
            <span>⭐ Feature in Homepage Carousel &amp; Pasalubong Spotlight</span>
          </label>

          <ImageUploadField
            label="Product Photo"
            value={editing.imageUrl}
            onChange={(imageUrl) => setEditing({ ...editing, imageUrl })}
            folder="products"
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
                  onClick={() => handleToggleFeatured(prod)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    prod.featured
                      ? 'bg-gold-400/20 border-gold-400 text-[#8A6112]'
                      : 'border-[#DDD6C7] text-ink-500 hover:text-[#8A6112]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${prod.featured ? 'fill-current' : ''}`} />
                  <span>{prod.featured ? 'Featured' : 'Feature'}</span>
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
