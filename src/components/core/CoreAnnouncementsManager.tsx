import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  EyeOff,
  Lock,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { resolveFeatureToggleStatus } from '@/services/cmsStorage';
import { autoTranslateBatchToFilipino } from '@/services/translateService';
import { CoreMediaAttachmentsEditor } from '@/components/core/CoreMediaAttachmentsEditor';
import {
  OFFICIAL_FB_PAGE_URL,
  isValidFacebookPostUrl,
  syncFacebookPosts,
} from '@/services/facebookSyncService';
import type { Announcement, PublishStatus } from '@/types/tourism';
import {
  AdminLockNotice,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
  StatusBadge,
  slugify,
} from '@/components/core/CoreUiHelpers';

function createEmptyAnnouncement(): Announcement {
  return {
    id: `ann-${Date.now()}`,
    slug: '',
    title: { en: '', fil: '' },
    body: { en: '', fil: '' },
    tag: { en: 'Advisory', fil: '' },
    eventDate: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
    ctaLabel: { en: 'Learn More', fil: '' },
    ctaUrl: '/plan-your-visit',
    imageUrl: '/images/media/cinema-festival-dance.jpg',
    pinned: false,
    featured: false,
    source: 'manual',
    status: 'draft',
  };
}

export function CoreAnnouncementsManager() {
  const {
    state,
    canPublish,
    hasPermission,
    saveAnnouncement,
    deleteAnnouncement,
    saveSiteSettings,
    refreshStaffSession,
  } = useCms();
  const canEdit = hasPermission('manage_announcements');
  const canToggleFeed = hasPermission('manage_theme_footer') || canPublish;

  const [editing, setEditing] = useState<Announcement | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error' | 'info'; text: string } | null>(
    null
  );

  // Facebook Sync Panel state
  const [showFbPanel, setShowFbPanel] = useState(false);
  const [showTokenGuide, setShowTokenGuide] = useState(false);
  const [syncLimit, setSyncLimit] = useState(10);
  const [autoPublishSync, setAutoPublishSync] = useState(false);
  const [oneTimePageId, setOneTimePageId] = useState('');
  const [oneTimeToken, setOneTimeToken] = useState('');
  const [syncing, setSyncing] = useState(false);

  const fbSettings = state.settings.facebookIntegration ?? {
    pageUrl: OFFICIAL_FB_PAGE_URL,
    pageHandle: '@angat.tourism',
    showEmbedFeed: true,
  };

  const notify = (msg: string, kind: 'success' | 'error' | 'info' = 'success') => {
    setFeedback({ kind, text: msg });
    setTimeout(() => setFeedback(null), 5000);
  };

  const handleToggleEmbedFeed = async (next: boolean) => {
    try {
      await saveSiteSettings({
        ...state.settings,
        facebookIntegration: { ...fbSettings, showEmbedFeed: next },
      });
      notify(
        next
          ? 'Live @angat.tourism Facebook feed card is now visible on the homepage.'
          : 'Live @angat.tourism Facebook feed card hidden from the homepage.'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update feed setting.', 'error');
    }
  };

  const handleSyncFacebook = async () => {
    setSyncing(true);
    try {
      const res = await syncFacebookPosts({
        limit: syncLimit,
        autoPublish: canPublish && autoPublishSync,
        pageId: oneTimePageId,
        accessToken: oneTimeToken,
      });

      if (res.needsSetup) {
        setShowTokenGuide(true);
        notify(res.message || 'Add Meta Page ID & Page Access Token to sync.', 'info');
        return;
      }

      if (res.error) {
        notify(res.error, 'error');
        return;
      }

      // Clear one-time token from memory immediately after successful sync
      setOneTimeToken('');
      await refreshStaffSession();
      notify(
        `Synced from Facebook: imported ${res.imported ?? 0} new post(s) as ${
          res.statusUsed ?? 'draft'
        } (${res.skipped ?? 0} already present).`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Facebook sync failed.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleSave = async (status: PublishStatus) => {
    if (!editing || !editing.title.en.trim()) return;
    setSaving(true);
    try {
      const copy: Announcement = JSON.parse(JSON.stringify(editing));
      const pending: Array<{ assign: (v: string) => void; text: string }> = [];
      const enqueue = (
        field: { en: string; fil: string } | undefined,
        assign: (v: string) => void
      ) => {
        if (field && !field.fil.trim() && field.en.trim()) {
          pending.push({ assign, text: field.en.trim() });
        }
      };
      enqueue(copy.title, (v) => (copy.title.fil = v));
      enqueue(copy.body, (v) => (copy.body.fil = v));
      enqueue(copy.tag, (v) => (copy.tag.fil = v));
      enqueue(copy.ctaLabel, (v) => {
        if (copy.ctaLabel) copy.ctaLabel.fil = v;
      });

      if (pending.length > 0) {
        const res = await autoTranslateBatchToFilipino(pending.map((p) => p.text));
        pending.forEach((p, idx) => p.assign(res.translations[idx] || p.text));
      }

      const saved = await saveAnnouncement(
        {
          ...copy,
          slug: copy.slug || slugify(copy.title.en) || copy.id,
          title: { en: copy.title.en.trim(), fil: copy.title.fil.trim() || copy.title.en.trim() },
        },
        status
      );
      setEditing(null);
      notify(
        saved.status === 'published'
          ? `Published "${saved.title.en}".`
          : `Saved "${saved.title.en}" as Draft.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (item: Announcement) => {
    if (!canPublish) return;
    try {
      const currentlyFeatured = Boolean(item.featured || item.pinned);
      const next = !currentlyFeatured;
      const nextStatus = resolveFeatureToggleStatus(item.status, next, canPublish);
      const wasDraft = item.status === 'draft' && nextStatus === 'published';
      await saveAnnouncement(
        {
          ...item,
          featured: next,
          pinned: next ? item.pinned : false,
        },
        nextStatus
      );
      notify(
        next
          ? wasDraft
            ? `⭐ Published & featured "${item.title.en}" live on the homepage!`
            : `⭐ "${item.title.en}" added to Homepage Featured Strip & Carousel.`
          : `Removed "${item.title.en}" from featured.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const autoSaveExistingAnnouncement = async (patch: Partial<Announcement>) => {
    if (!editing || !state.announcements.some((a) => a.id === editing.id) || !canPublish) return;
    const nextItem: Announcement = { ...editing, ...patch };
    const nextStatus = patch.featured
      ? resolveFeatureToggleStatus(nextItem.status, true, canPublish)
      : nextItem.status;
    const saved = await saveAnnouncement(nextItem, nextStatus);
    setEditing(saved);
    notify('Saved announcement feature setting live ✓');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Announcements &amp; Events
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Sync posts from <strong>@angat.tourism</strong> or create advisories manually. Filipino
            auto-translates on save.
          </p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setShowFbPanel((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#1465D1] text-white text-xs sm:text-sm font-bold cursor-pointer shadow-xs"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>Sync from Facebook</span>
            </button>

            <button
              type="button"
              onClick={() => setEditing(createEmptyAnnouncement())}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Announcement</span>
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
              : feedback.kind === 'info'
              ? 'bg-blue-50 border-blue-200 text-blue-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Facebook Page Integration & Sync Panel */}
      {showFbPanel && canEdit && (
        <div className="bg-white rounded-3xl border-2 border-[#1877F2]/40 p-5 sm:p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
            <div>
              <h3 className="font-editorial text-lg font-semibold text-navy-900">
                Facebook Page Sync — Municipal Tourism Office ({fbSettings.pageHandle})
              </h3>
              <a
                href={fbSettings.pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1877F2] hover:underline"
              >
                <span>{fbSettings.pageUrl}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <button
              type="button"
              onClick={() => setShowFbPanel(false)}
              className="p-1 rounded-lg hover:bg-ivory-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-ivory-50 border border-[#E5DFD3] cursor-pointer">
            <div>
              <p className="text-xs sm:text-sm font-bold text-navy-900">
                Show &quot;Live from {fbSettings.pageHandle}&quot; Feed Box on Homepage
              </p>
              <p className="text-[11px] text-ink-500">
                Works right away with zero API setup — displays the live page timeline beside your
                curated cards.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={!canToggleFeed}
              checked={fbSettings.showEmbedFeed}
              onChange={(e) => handleToggleEmbedFeed(e.target.checked)}
              className="w-5 h-5 accent-[#1877F2] shrink-0"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Posts to Pull
              </label>
              <select
                value={syncLimit}
                onChange={(e) => setSyncLimit(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
              >
                <option value={5}>Latest 5 posts</option>
                <option value={10}>Latest 10 posts</option>
                <option value={20}>Latest 20 posts</option>
              </select>
            </div>

            <label className="flex items-center gap-2 p-2.5 rounded-xl bg-ivory-50 border border-[#E5DFD3] text-xs font-bold text-navy-900 cursor-pointer">
              <input
                type="checkbox"
                disabled={!canPublish}
                checked={canPublish && autoPublishSync}
                onChange={(e) => setAutoPublishSync(e.target.checked)}
                className="accent-navy-900"
              />
              <span>Auto-publish immediately (default: Drafts)</span>
            </label>

            <button
              type="button"
              disabled={syncing}
              onClick={handleSyncFacebook}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#1465D1] text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing Posts...' : 'Sync Posts Now'}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[#EFEAE0]">
            <button
              type="button"
              onClick={() => setShowTokenGuide((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-500 hover:text-navy-900 cursor-pointer"
            >
              {showTokenGuide ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
              <span>Meta Graph API Setup Guide &amp; One-Time Test Token</span>
            </button>

            {showTokenGuide && (
              <div className="mt-3 space-y-3 rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4 text-xs text-[#2D3B55]">
                <ol className="list-decimal list-inside space-y-1 leading-relaxed">
                  <li>
                    An admin of <strong>@angat.tourism</strong> creates a free Meta Developer app
                    and enables <code>pages_read_engagement</code>.
                  </li>
                  <li>
                    Generate a <strong>Page Access Token</strong> for the{' '}
                    <strong>Municipal Tourism Office - Angat</strong> Page and copy the numeric{' '}
                    <strong>Page ID</strong>.
                  </li>
                  <li>
                    For permanent automatic access, set <code>FB_PAGE_ID</code> and{' '}
                    <code>FB_PAGE_ACCESS_TOKEN</code> in Supabase Edge Function secrets (never in
                    frontend <code>.env</code>).
                  </li>
                  <li>
                    Or enter them below for a one-time instant sync (sent straight to the Edge
                    Function and cleared from memory right after — never saved in the browser).
                  </li>
                </ol>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <input
                    type="text"
                    value={oneTimePageId}
                    onChange={(e) => setOneTimePageId(e.target.value)}
                    placeholder="Numeric Facebook Page ID (optional)"
                    className="px-3 py-2 rounded-xl border border-[#DDD6C7] bg-white text-xs font-mono"
                  />
                  <input
                    type="password"
                    value={oneTimeToken}
                    onChange={(e) => setOneTimeToken(e.target.value)}
                    placeholder="One-time Page Access Token (optional)"
                    className="px-3 py-2 rounded-xl border border-[#DDD6C7] bg-white text-xs font-mono"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {editing && (
        <div className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-7 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#EFEAE0]">
            <h3 className="font-editorial text-xl font-semibold text-navy-900">
              {state.announcements.some((a) => a.id === editing.id)
                ? 'Edit Announcement'
                : 'New Announcement'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-lg hover:bg-ivory-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="rounded-2xl bg-[#1877F2]/6 border border-[#1877F2]/25 p-3.5 space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#1877F2]">
              Facebook Post Link (Optional — quick cross-post)
            </label>
            <input
              type="url"
              value={editing.facebookPostUrl ?? ''}
              onChange={(e) => {
                const url = e.target.value;
                const valid = isValidFacebookPostUrl(url);
                setEditing({
                  ...editing,
                  facebookPostUrl: url,
                  ...(valid
                    ? {
                        source: 'facebook',
                        ctaUrl: url,
                        ctaLabel: { en: 'View on Facebook', fil: 'Tingnan sa Facebook' },
                        tag: editing.tag.en === 'Advisory' ? { en: 'Facebook Update', fil: 'Update sa Facebook' } : editing.tag,
                      }
                    : {}),
                });
              }}
              placeholder="Paste https://www.facebook.com/angat.tourism/posts/..."
              className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] bg-white text-xs sm:text-sm"
            />
          </div>

          <LocalizedInput
            label="Headline"
            value={editing.title}
            onChange={(title) => setEditing({ ...editing, title })}
            required
          />

          <LocalizedTextarea
            label="Announcement Details"
            value={editing.body}
            onChange={(body) => setEditing({ ...editing, body })}
            rows={3}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LocalizedInput
              label="Tag Label"
              value={editing.tag}
              onChange={(tag) => setEditing({ ...editing, tag })}
            />
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Date / Schedule
              </label>
              <input
                type="text"
                value={editing.eventDate}
                onChange={(e) => setEditing({ ...editing, eventDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LocalizedInput
              label="CTA Button Label"
              value={editing.ctaLabel ?? { en: '', fil: '' }}
              onChange={(ctaLabel) => setEditing({ ...editing, ctaLabel })}
            />
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                CTA Link / Path
              </label>
              <input
                type="text"
                value={editing.ctaUrl ?? ''}
                onChange={(e) => setEditing({ ...editing, ctaUrl: e.target.value })}
                placeholder="/plan-your-visit or https://..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
            </div>
          </div>

          <ImageUploadField
            label="Cover Image"
            value={editing.imageUrl ?? ''}
            onChange={(imageUrl) => setEditing({ ...editing, imageUrl })}
            folder="announcements"
          />

          <CoreMediaAttachmentsEditor
            folder="announcements"
            gallery={editing.gallery ?? []}
            videos={editing.videos ?? []}
            defaultTitle={editing.title.en}
            onChangeGallery={(gallery) => setEditing({ ...editing, gallery })}
            onChangeVideos={(videos) => setEditing({ ...editing, videos })}
            onAutoSaveMedia={
              state.announcements.some((a) => a.id === editing.id) && canPublish
                ? autoSaveExistingAnnouncement
                : undefined
            }
          />

          <div className="flex flex-wrap gap-5 text-xs font-bold text-navy-900">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.pinned)}
                onChange={(e) => {
                  const next = e.target.checked;
                  setEditing({ ...editing, pinned: next });
                  void autoSaveExistingAnnouncement({ pinned: next });
                }}
              />
              <span>Pin First (Navy &amp; Gold Highlight Card)</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => {
                  const next = e.target.checked;
                  setEditing({ ...editing, featured: next });
                  void autoSaveExistingAnnouncement({ featured: next });
                }}
              />
              <span>⭐ Feature in Homepage Carousel &amp; Top Strip</span>
            </label>
          </div>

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
        {state.announcements.map((item) => (
          <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title.en}
                className="w-20 h-14 rounded-xl object-cover shrink-0 bg-navy-900"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {item.pinned && <Pin className="w-3.5 h-3.5 text-[#B88424] shrink-0" />}
                <h3 className="font-editorial text-base font-semibold text-navy-900 truncate">
                  {item.title.en}
                </h3>
                <StatusBadge status={item.status} />
                {(item.source === 'facebook' || item.facebookPostUrl) && (
                  <span className="px-2 py-0.5 rounded-full bg-[#1877F2]/12 text-[#1877F2] text-[10px] font-bold uppercase">
                    Facebook
                  </span>
                )}
                {(item.featured || item.pinned) && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-400/25 text-[#8A6112] text-[10px] font-bold uppercase">
                    <Star className="w-2.5 h-2.5 fill-current" /> Featured
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-500 mt-0.5">
                {item.eventDate} · {item.tag.en}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {canPublish && (
                <button
                  type="button"
                  onClick={() => handleToggleFeatured(item)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    item.featured || item.pinned
                      ? 'bg-gold-400/20 border-gold-400 text-[#8A6112]'
                      : 'border-[#DDD6C7] text-ink-500 hover:text-[#8A6112]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${item.featured || item.pinned ? 'fill-current' : ''}`} />
                  <span>{item.featured || item.pinned ? 'Featured' : 'Feature'}</span>
                </button>
              )}

              {canEdit && (canPublish || item.status === 'draft') ? (
                <button
                  type="button"
                  onClick={() => setEditing(JSON.parse(JSON.stringify(item)))}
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
                      saveAnnouncement(
                        item,
                        item.status === 'published' ? 'draft' : 'published'
                      ).catch((err) =>
                        notify(err instanceof Error ? err.message : 'Status update failed.', 'error')
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                  >
                    {item.status === 'published' ? (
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
                      if (window.confirm(`Delete "${item.title.en}"?`)) {
                        deleteAnnouncement(item.id).catch((err) =>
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
