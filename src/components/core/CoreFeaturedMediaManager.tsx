import { useRef, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  Film,
  Image as ImageIcon,
  Layers,
  Lock,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { resolveFeatureToggleStatus, uploadMediaAsset } from '@/services/cmsStorage';
import { formatMegabytes, type VideoQualityPreset } from '@/services/videoCompressionService';
import {
  normalizeYouTubeUrl,
  prepareAndUploadVideo,
  type VideoPipelineStage,
} from '@/services/videoUploadService';
import { VideoUploadProgressBar } from '@/components/core/VideoUploadProgressBar';
import { VideoQualitySelector } from '@/components/core/VideoQualitySelector';
import type {
  CategorySlug,
  FeaturedBanner,
  FeaturedImage,
  FeaturedVideo,
  PublishStatus,
} from '@/types/tourism';
import {
  AdminLockNotice,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
  StatusBadge,
  formatSecondsMmSs,
  slugify,
} from '@/components/core/CoreUiHelpers';

type MediaTab = 'banners' | 'videos' | 'images';

export function CoreFeaturedMediaManager() {
  const {
    state,
    categories,
    autoLinkedVideos,
    autoLinkedImages,
    canPublish,
    hasPermission,
    saveBanner,
    deleteBanner,
    saveVideo,
    deleteVideo,
    saveImage,
    deleteImage,
    saveSiteSettings,
  } = useCms();

  const canEditMedia = hasPermission('manage_media');
  const [tab, setTab] = useState<MediaTab>('banners');
  const [carouselAutoSlide, setCarouselAutoSlide] = useState<boolean>(
    state.settings.featuredCarousel?.autoSlide !== false
  );
  const [carouselIntervalSec, setCarouselIntervalSec] = useState<number>(
    state.settings.featuredCarousel?.intervalSeconds ?? 5
  );
  const [savingCarousel, setSavingCarousel] = useState(false);
  const [editBanner, setEditBanner] = useState<FeaturedBanner | null>(null);
  const [editVideo, setEditVideo] = useState<FeaturedVideo | null>(null);
  const [editImage, setEditImage] = useState<FeaturedImage | null>(null);
  const [videoPipeline, setVideoPipeline] = useState<VideoPipelineStage | null>(null);
  const [videoQuality, setVideoQuality] = useState<VideoQualityPreset>('hd');
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoAbortRef = useRef<AbortController | null>(null);
  const [ytNote, setYtNote] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const notify = (msg: string, kind: 'success' | 'error' = 'success') => {
    setFeedback({ kind, text: msg });
    setTimeout(() => setFeedback(null), kind === 'error' ? 7500 : 5500);
  };

  const handleCancelVideoUpload = () => {
    videoAbortRef.current?.abort();
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editVideo) return;
    e.target.value = '';

    videoAbortRef.current?.abort();
    const controller = new AbortController();
    videoAbortRef.current = controller;
    setYtNote(null);
    setVideoError(null);
    setFeedback(null);

    try {
      const result = await prepareAndUploadVideo(file, {
        folder: 'videos',
        quality: videoQuality,
        signal: controller.signal,
        onStage: (stage) => setVideoPipeline(stage),
      });

      let autoThumbUrl: string | null = null;
      if (result.thumbnailFile) {
        try {
          autoThumbUrl = await uploadMediaAsset(result.thumbnailFile, 'videos');
        } catch {
          // Non-fatal: keep existing thumbnail if auto-upload fails
        }
      }

      setEditVideo((prev) =>
        prev
          ? {
              ...prev,
              sourceType: 'mp4',
              sourceUrl: result.publicUrl,
              durationLabel: result.durationSeconds
                ? formatSecondsMmSs(result.durationSeconds)
                : prev.durationLabel,
              thumbnailUrl: autoThumbUrl || prev.thumbnailUrl,
              startSeconds: 0,
            }
          : prev
      );

      notify(
        result.wasCompressed
          ? result.finalBytes < result.originalBytes
            ? `Compressed ${formatMegabytes(result.originalBytes)} → ${formatMegabytes(result.finalBytes)} and uploaded! Click Publish Live or Save as Draft.`
            : `Converted to web-ready MP4 (${formatMegabytes(result.finalBytes)}) and uploaded! Click Publish Live or Save as Draft.`
          : `Video uploaded (${formatMegabytes(result.finalBytes)})! Click Publish Live or Save as Draft.`
      );
    } catch (err) {
      const msg =
        err instanceof DOMException && err.name === 'AbortError'
          ? 'Video compression / upload canceled.'
          : err instanceof Error
          ? err.message
          : 'Video upload failed.';
      setVideoError(msg);
      notify(msg, 'error');
    } finally {
      if (videoAbortRef.current === controller) {
        videoAbortRef.current = null;
      }
      setVideoPipeline(null);
    }
  };

  const handleVideoUrlChange = (raw: string) => {
    if (!editVideo) return;
    const yt = normalizeYouTubeUrl(raw);
    if (yt) {
      setEditVideo({
        ...editVideo,
        sourceType: 'youtube',
        sourceUrl: yt.embedUrl,
        thumbnailUrl: editVideo.thumbnailUrl || yt.thumbnailUrl,
      });
      setYtNote('Converted YouTube link automatically to embed format!');
      setTimeout(() => setYtNote(null), 3500);
      return;
    }
    setYtNote(null);
    setEditVideo({ ...editVideo, sourceUrl: raw });
  };

  const saveVideoWithSingleMain = async (video: FeaturedVideo, status: PublishStatus) => {
    const normalized: FeaturedVideo = {
      ...video,
      slug: video.slug || slugify(video.title.en),
    };
    await saveVideo(normalized, status);
    // Keep only one video designated as the Main Featured Video
    if (normalized.featured && canPublish) {
      const others = state.videos.filter((v) => v.id !== normalized.id && v.featured);
      for (const other of others) {
        await saveVideo({ ...other, featured: false }, (other.status ?? 'published') as PublishStatus);
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Featured Media Hub
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Manage custom promo banners, upload videos or paste YouTube links, and curate gallery
            photos.
          </p>
        </div>

        {canEditMedia && (
          <button
          type="button"
          onClick={() => {
            if (tab === 'banners') {
              setEditBanner({
                id: `banner-${Date.now()}`,
                slug: '',
                badge: { en: 'Featured Campaign', fil: 'Tampok na Kampanya' },
                title: { en: '', fil: '' },
                subtitle: { en: '', fil: '' },
                ctaLabel: { en: 'Explore Now', fil: 'Tuklasin' },
                ctaTo: '/destinations',
                imageUrl: '/images/media/cinema-river-aerial.jpg',
                accentHex: '#1D56B8',
                active: true,
                status: 'draft',
              });
            } else if (tab === 'videos') {
              setEditVideo({
                id: `video-${Date.now()}`,
                slug: '',
                title: { en: '', fil: '' },
                description: { en: '', fil: '' },
                categoryLabel: { en: 'Featurette', fil: 'Maikling Pelikula' },
                durationLabel: '01:00',
                thumbnailUrl: '/images/media/cinema-river-sunrise.jpg',
                sourceType: 'hls',
                sourceUrl: '/video/hls/angat-film.m3u8',
                startSeconds: 0,
                featured: false,
                status: 'draft',
              });
            } else {
              setEditImage({
                id: `img-${Date.now()}`,
                title: { en: '', fil: '' },
                caption: { en: '', fil: '' },
                locationLabel: 'Angat, Bulacan',
                categorySlug: 'nature-based',
                imageUrl: '/images/media/cinema-parish-sunlight.jpg',
                spanWide: false,
                status: 'draft',
              });
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>
            Add {tab === 'banners' ? 'Banner' : tab === 'videos' ? 'Video' : 'Image'}
          </span>
        </button>
        )}
      </div>

      {!canEditMedia && <AdminLockNotice />}

      {/* Sub-tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'banners' as const, label: `Banners (${state.banners.length})`, icon: Layers },
          { id: 'videos' as const, label: `Videos (${state.videos.length})`, icon: Film },
          { id: 'images' as const, label: `Images (${state.images.length})`, icon: ImageIcon },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              setEditBanner(null);
              setEditVideo(null);
              setEditImage(null);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
              tab === id
                ? 'bg-navy-900 text-gold-300 border-navy-900'
                : 'bg-white text-ink-500 border-[#DDD6C7]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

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

      {/* BANNERS TAB */}
      {tab === 'banners' && (
        <div className="space-y-4">
          {/* Featured Highlights Auto-Slide Speed Settings */}
          <div className="bg-white rounded-2xl border border-[#E5DFD3] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-editorial text-base font-semibold text-navy-900">
                Featured Highlights Auto-Slide Settings
              </h3>
              <p className="text-xs text-ink-500">
                All ⭐ Featured Destinations, Events, Local Products, Videos, and Photos appear
                together in the homepage Featured Highlights carousel.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-navy-900 cursor-pointer bg-ivory-50 border border-[#E5DFD3] px-3 py-2 rounded-xl">
                <input
                  type="checkbox"
                  disabled={!canEditMedia}
                  checked={carouselAutoSlide}
                  onChange={(e) => setCarouselAutoSlide(e.target.checked)}
                  className="accent-navy-900"
                />
                <span>Auto-Slide</span>
              </label>

              <div className="inline-flex items-center gap-1">
                {[3, 5, 7, 10, 15].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={!canEditMedia || !carouselAutoSlide}
                    onClick={() => setCarouselIntervalSec(sec)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer disabled:opacity-45 ${
                      carouselIntervalSec === sec
                        ? 'bg-navy-900 text-gold-300 border-navy-900'
                        : 'bg-white text-ink-600 border-[#DDD6C7] hover:border-navy-900/40'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-500">
                <input
                  type="number"
                  min={2}
                  max={30}
                  disabled={!canEditMedia || !carouselAutoSlide}
                  value={carouselIntervalSec}
                  onChange={(e) =>
                    setCarouselIntervalSec(Math.max(2, Math.min(30, Number(e.target.value) || 5)))
                  }
                  className="w-16 px-2.5 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-mono text-navy-900 disabled:opacity-45"
                />
                <span>sec</span>
              </label>

              {canEditMedia && (
                <button
                  type="button"
                  disabled={savingCarousel}
                  onClick={async () => {
                    setSavingCarousel(true);
                    try {
                      await saveSiteSettings({
                        ...state.settings,
                        featuredCarousel: {
                          autoSlide: carouselAutoSlide,
                          intervalSeconds: Math.max(2, Math.min(30, carouselIntervalSec)),
                        },
                      });
                      notify(
                        carouselAutoSlide
                          ? `Featured Highlights auto-slide set to every ${carouselIntervalSec}s.`
                          : 'Featured Highlights auto-slide paused (manual navigation).'
                      );
                    } catch (err) {
                      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
                    } finally {
                      setSavingCarousel(false);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold hover:opacity-92 cursor-pointer disabled:opacity-60"
                >
                  {savingCarousel ? 'Saving...' : 'Save Timing'}
                </button>
              )}
            </div>
          </div>

          {editBanner && (
            <div className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE0]">
                <h3 className="font-editorial text-lg font-semibold text-navy-900">Banner Editor</h3>
                <button type="button" onClick={() => setEditBanner(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <LocalizedInput
                label="Badge Label"
                value={editBanner.badge}
                onChange={(badge) => setEditBanner({ ...editBanner, badge })}
              />
              <LocalizedInput
                label="Banner Title"
                value={editBanner.title}
                onChange={(title) => setEditBanner({ ...editBanner, title })}
                required
              />
              <LocalizedTextarea
                label="Subtitle"
                value={editBanner.subtitle}
                onChange={(subtitle) => setEditBanner({ ...editBanner, subtitle })}
                rows={2}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <LocalizedInput
                  label="CTA Button Label"
                  value={editBanner.ctaLabel}
                  onChange={(ctaLabel) => setEditBanner({ ...editBanner, ctaLabel })}
                />
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Link Path
                  </label>
                  <input
                    type="text"
                    value={editBanner.ctaTo}
                    onChange={(e) => setEditBanner({ ...editBanner, ctaTo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Badge Accent Hex
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={editBanner.accentHex}
                      onChange={(e) => setEditBanner({ ...editBanner, accentHex: e.target.value })}
                      className="w-10 h-9 rounded border border-[#DDD6C7] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={editBanner.accentHex}
                      onChange={(e) => setEditBanner({ ...editBanner, accentHex: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-xl border border-[#DDD6C7] text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
              <ImageUploadField
                label="Banner Image"
                value={editBanner.imageUrl}
                onChange={(imageUrl) => setEditBanner({ ...editBanner, imageUrl })}
                folder="banners"
              />
              <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAE0]">
                <button
                  type="button"
                  onClick={() => setEditBanner(null)}
                  className="px-4 py-2 rounded-xl border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!editBanner.title.en.trim()) return;
                    await saveBanner(
                      { ...editBanner, slug: editBanner.slug || slugify(editBanner.title.en) },
                      'draft'
                    );
                    setEditBanner(null);
                    notify('Banner saved as Draft.');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold cursor-pointer"
                >
                  Save as Draft
                </button>
                {canPublish ? (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!editBanner.title.en.trim()) return;
                      await saveBanner(
                        { ...editBanner, slug: editBanner.slug || slugify(editBanner.title.en) },
                        'published'
                      );
                      setEditBanner(null);
                      notify('Banner published live.');
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Publish Live</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#EFEAE0] text-ink-500 text-xs font-bold">
                    <Lock className="w-3 h-3" /> Admin Only
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-[#E5DFD3] divide-y divide-[#F3EFE6]">
            {state.banners.map((b) => (
              <div key={b.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <img
                  src={b.imageUrl}
                  alt={b.title.en}
                  className="w-24 h-14 rounded-xl object-cover shrink-0 bg-navy-900"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-editorial text-base font-semibold text-navy-900 truncate">
                      {b.title.en}
                    </h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-xs text-ink-500 truncate">{b.badge.en} → {b.ctaTo}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {canPublish || (b.status ?? 'published') === 'draft' ? (
                    <button
                      type="button"
                      onClick={() => setEditBanner(JSON.parse(JSON.stringify(b)))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFEAE0] text-ink-500 text-xs font-bold cursor-not-allowed">
                      <Lock className="w-3.5 h-3.5" /> Locked
                    </span>
                  )}
                  {canPublish && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const next: PublishStatus =
                            (b.status ?? 'published') === 'published' ? 'draft' : 'published';
                          saveBanner(b, next);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold cursor-pointer"
                      >
                        {(b.status ?? 'published') === 'published' ? (
                          <><EyeOff className="w-3.5 h-3.5" /> Hide</>
                        ) : (
                          <><CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Publish</>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete banner "${b.title.en}"?`)) deleteBanner(b.id);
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
      )}

      {/* VIDEOS TAB */}
      {tab === 'videos' && (
        <div className="space-y-4">
          {editVideo && (
            <div className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE0]">
                <h3 className="font-editorial text-lg font-semibold text-navy-900">Video Editor</h3>
                <button type="button" onClick={() => setEditVideo(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <LocalizedInput
                label="Video Title"
                value={editVideo.title}
                onChange={(title) => setEditVideo({ ...editVideo, title })}
                required
              />
              <LocalizedTextarea
                label="Description"
                value={editVideo.description}
                onChange={(description) => setEditVideo({ ...editVideo, description })}
                rows={2}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <LocalizedInput
                  label="Category Label"
                  value={editVideo.categoryLabel}
                  onChange={(categoryLabel) => setEditVideo({ ...editVideo, categoryLabel })}
                />
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Duration Label
                  </label>
                  <input
                    type="text"
                    value={editVideo.durationLabel}
                    onChange={(e) => setEditVideo({ ...editVideo, durationLabel: e.target.value })}
                    placeholder="03:27"
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Source Type
                  </label>
                  <select
                    value={editVideo.sourceType}
                    onChange={(e) =>
                      setEditVideo({
                        ...editVideo,
                        sourceType: e.target.value as FeaturedVideo['sourceType'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
                  >
                    <option value="hls">HLS Stream (.m3u8)</option>
                    <option value="mp4">Direct MP4</option>
                    <option value="youtube">YouTube Embed URL</option>
                  </select>
                </div>
              </div>
              {/* Direct Video Upload Option (Crisp HD 1080p / Original up to 500 MB) */}
              <div className="rounded-2xl bg-ivory-50 border border-dashed border-navy-900/25 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs sm:text-sm font-bold text-navy-900">
                      Upload a Video File (MP4 / MOV / WebM — up to 500 MB)
                    </p>
                    <p className="text-[11px] text-ink-500">
                      Large files upload safely in 6 MB chunks. Default{' '}
                      <strong>HD 1080p</strong> keeps sharp ~5 Mbps quality (no blurry crunching).
                      For 20+ minute videos, paste a YouTube link below.
                    </p>
                  </div>
                  <label
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${
                      videoPipeline !== null
                        ? 'bg-[#DDD6C7] text-ink-500 cursor-not-allowed'
                        : 'bg-navy-900 text-gold-300 hover:opacity-92 cursor-pointer'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {videoPipeline !== null
                        ? videoPipeline.stage === 'compressing'
                          ? `Optimizing ${videoPipeline.percent}%`
                          : videoPipeline.stage === 'uploading'
                          ? `Uploading ${videoPipeline.percent}%`
                          : 'Analyzing...'
                        : 'Upload Video'}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/x-matroska,.mov,.m4v,.mkv"
                      onChange={handleVideoUpload}
                      disabled={videoPipeline !== null}
                      className="hidden"
                    />
                  </label>
                </div>
                <VideoQualitySelector
                  value={videoQuality}
                  onChange={setVideoQuality}
                  disabled={videoPipeline !== null}
                />
              </div>
              {videoPipeline && (
                <VideoUploadProgressBar status={videoPipeline} onCancel={handleCancelVideoUpload} />
              )}

              {videoError && (
                <div
                  role="alert"
                  className="flex items-start justify-between gap-3 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-900"
                >
                  <span className="leading-relaxed break-words">{videoError}</span>
                  <button
                    type="button"
                    onClick={() => setVideoError(null)}
                    aria-label="Dismiss video error"
                    className="p-0.5 rounded hover:bg-red-100 text-red-700 shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3 space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Video URL (YouTube link, MP4, or HLS)
                  </label>
                  <input
                    type="text"
                    value={editVideo.sourceUrl}
                    onChange={(e) => handleVideoUrlChange(e.target.value)}
                    placeholder="Paste youtube.com/watch?v=..., youtu.be/..., or .mp4 URL"
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm font-mono"
                  />
                  {ytNote && <p className="text-[11px] font-semibold text-emerald-700">{ytNote}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Start At (sec)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editVideo.startSeconds ?? 0}
                    onChange={(e) =>
                      setEditVideo({ ...editVideo, startSeconds: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm font-mono"
                  />
                </div>
              </div>
              <ImageUploadField
                label="Thumbnail Image"
                value={editVideo.thumbnailUrl}
                onChange={(thumbnailUrl) => setEditVideo({ ...editVideo, thumbnailUrl })}
                folder="videos"
              />
              <label className="inline-flex items-start gap-2.5 text-xs font-bold text-navy-900 cursor-pointer bg-gold-400/12 border border-gold-400/45 px-3.5 py-2.5 rounded-xl">
                <input
                  type="checkbox"
                  checked={Boolean(editVideo.featured)}
                  onChange={(e) => setEditVideo({ ...editVideo, featured: e.target.checked })}
                  className="mt-0.5 accent-navy-900"
                />
                <span>
                  Main Featured Video (Watch Film Button)
                  <span className="block font-normal text-[11px] text-ink-500">
                    Appears in the large spotlight player and plays when visitors click &quot;Watch
                    Film&quot;.
                  </span>
                </span>
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAE0]">
                <button
                  type="button"
                  onClick={() => setEditVideo(null)}
                  className="px-4 py-2 rounded-xl border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!editVideo.title.en.trim()) return;
                    try {
                      await saveVideoWithSingleMain(editVideo, 'draft');
                      setEditVideo(null);
                      notify('Video saved as Draft.');
                    } catch (err) {
                      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold cursor-pointer"
                >
                  Save as Draft
                </button>
                {canPublish && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!editVideo.title.en.trim()) return;
                      try {
                        await saveVideoWithSingleMain(editVideo, 'published');
                        setEditVideo(null);
                        notify('Video published live.');
                      } catch (err) {
                        notify(err instanceof Error ? err.message : 'Publish failed.', 'error');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Publish Live
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-[#E5DFD3] divide-y divide-[#F3EFE6]">
            {state.videos.map((v) => (
              <div key={v.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <img
                  src={v.thumbnailUrl}
                  alt={v.title.en}
                  className="w-24 h-14 rounded-xl object-cover shrink-0 bg-navy-900"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-editorial text-base font-semibold text-navy-900 truncate">
                      {v.title.en}
                    </h3>
                    <StatusBadge status={v.status} />
                    {v.featured && (
                      <span className="px-2 py-0.5 rounded-full bg-gold-400/25 text-[#8A6112] text-[10px] font-bold uppercase">
                        Main Video
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-500 truncate">
                    {v.sourceType.toUpperCase()} · {v.durationLabel} · start {v.startSeconds ?? 0}s
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {canPublish && (
                    <button
                      type="button"
                      onClick={async () => {
                        const next = !v.featured;
                        const nextStatus = resolveFeatureToggleStatus(v.status, next, canPublish);
                        await saveVideoWithSingleMain({ ...v, featured: next }, nextStatus);
                        notify(
                          next
                            ? `⭐ "${v.title.en}" is now set as Main Featured Video & live.`
                            : `Unfeatured "${v.title.en}".`
                        );
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                        v.featured
                          ? 'bg-gold-400/20 border-gold-400 text-[#8A6112]'
                          : 'border-[#DDD6C7] text-ink-500 hover:text-[#8A6112]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${v.featured ? 'fill-current' : ''}`} />
                      <span>{v.featured ? 'Featured' : 'Feature'}</span>
                    </button>
                  )}
                  {canPublish || (v.status ?? 'published') === 'draft' ? (
                    <button
                      type="button"
                      onClick={() => setEditVideo(JSON.parse(JSON.stringify(v)))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFEAE0] text-ink-500 text-xs font-bold cursor-not-allowed">
                      <Lock className="w-3.5 h-3.5" /> Locked
                    </span>
                  )}
                  {canPublish && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          saveVideo(v, (v.status ?? 'published') === 'published' ? 'draft' : 'published')
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold cursor-pointer"
                      >
                        {(v.status ?? 'published') === 'published' ? 'Hide' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete video "${v.title.en}"?`)) deleteVideo(v.id);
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

          {autoLinkedVideos.length > 0 && (
            <div className="rounded-2xl border border-gold-400/50 bg-gold-400/8 p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#8A6112]">
                Auto-Linked from Destinations, Announcements &amp; Products ({autoLinkedVideos.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {autoLinkedVideos.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E5DFD3]"
                  >
                    <img
                      src={v.thumbnailUrl}
                      alt={v.title.en}
                      className="w-16 h-10 rounded-lg object-cover bg-navy-900 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-navy-900 truncate">{v.title.en}</p>
                      <p className="text-[11px] text-ink-500 truncate">
                        {v.sourceOriginLabel?.en || v.categoryLabel.en} · {v.durationLabel}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-ink-500">
                To edit or unfeature an auto-linked video, open its parent Destination, Announcement,
                or Local Product.
              </p>
            </div>
          )}
        </div>
      )}

      {/* IMAGES TAB */}
      {tab === 'images' && (
        <div className="space-y-4">
          {editImage && (
            <div className="bg-white rounded-3xl border-2 border-gold-400/70 p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE0]">
                <h3 className="font-editorial text-lg font-semibold text-navy-900">Image Editor</h3>
                <button type="button" onClick={() => setEditImage(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <LocalizedInput
                label="Title"
                value={editImage.title}
                onChange={(title) => setEditImage({ ...editImage, title })}
                required
              />
              <LocalizedTextarea
                label="Caption"
                value={editImage.caption}
                onChange={(caption) => setEditImage({ ...editImage, caption })}
                rows={2}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Location Label
                  </label>
                  <input
                    type="text"
                    value={editImage.locationLabel}
                    onChange={(e) => setEditImage({ ...editImage, locationLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                    Category
                  </label>
                  <select
                    value={editImage.categorySlug}
                    onChange={(e) =>
                      setEditImage({ ...editImage, categorySlug: e.target.value as CategorySlug })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-sm bg-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name.en}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-navy-900 self-end pb-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editImage.spanWide)}
                    onChange={(e) => setEditImage({ ...editImage, spanWide: e.target.checked })}
                  />
                  <span>Span 2 Columns (Wide)</span>
                </label>
              </div>
              <ImageUploadField
                label="Gallery Photo"
                value={editImage.imageUrl}
                onChange={(imageUrl) => setEditImage({ ...editImage, imageUrl })}
                folder="gallery"
              />
              <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAE0]">
                <button
                  type="button"
                  onClick={() => setEditImage(null)}
                  className="px-4 py-2 rounded-xl border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!editImage.title.en.trim()) return;
                    await saveImage(editImage, 'draft');
                    setEditImage(null);
                    notify('Image saved as Draft.');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-bold cursor-pointer"
                >
                  Save as Draft
                </button>
                {canPublish && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!editImage.title.en.trim()) return;
                      await saveImage(editImage, 'published');
                      setEditImage(null);
                      notify('Image published live.');
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Publish Live
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.images.map((img) => (
              <div
                key={img.id}
                className="bg-white rounded-2xl border border-[#E5DFD3] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-navy-900">
                  <img
                    src={img.imageUrl}
                    alt={img.title.en}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <StatusBadge status={img.status} />
                  </div>
                </div>
                <div className="p-3.5 flex-1 flex flex-col gap-2">
                  <div>
                    <h3 className="font-editorial text-sm font-semibold text-navy-900 truncate">
                      {img.title.en}
                    </h3>
                    <p className="text-[11px] text-ink-500 truncate">{img.locationLabel}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-auto pt-2 border-t border-[#F3EFE6]">
                    {canPublish && (
                      <button
                        type="button"
                        onClick={async () => {
                          const next = !img.featured;
                          const nextStatus = resolveFeatureToggleStatus(img.status, next, canPublish);
                          await saveImage({ ...img, featured: next }, nextStatus);
                          notify(
                            next
                              ? `⭐ "${img.title.en}" is now featured live in the Top Strip!`
                              : `Removed "${img.title.en}" from Top Featured Strip.`
                          );
                        }}
                        className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                          img.featured
                            ? 'bg-gold-400/20 border-gold-400 text-[#8A6112]'
                            : 'border-[#DDD6C7] text-ink-500 hover:text-[#8A6112]'
                        }`}
                      >
                        <Star className={`w-3 h-3 ${img.featured ? 'fill-current' : ''}`} />
                        <span>{img.featured ? 'Featured' : 'Feature'}</span>
                      </button>
                    )}
                    {canPublish || (img.status ?? 'published') === 'draft' ? (
                      <button
                        type="button"
                        onClick={() => setEditImage(JSON.parse(JSON.stringify(img)))}
                        className="flex-1 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold cursor-pointer"
                      >
                        Edit
                      </button>
                    ) : (
                      <span className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#EFEAE0] text-ink-500 text-xs font-bold cursor-not-allowed">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                    {canPublish && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            saveImage(
                              img,
                              (img.status ?? 'published') === 'published' ? 'draft' : 'published'
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-bold cursor-pointer"
                        >
                          {(img.status ?? 'published') === 'published' ? 'Hide' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete "${img.title.en}"?`)) deleteImage(img.id);
                          }}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {autoLinkedImages.length > 0 && (
            <div className="rounded-2xl border border-gold-400/50 bg-gold-400/8 p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#8A6112]">
                Auto-Linked from Destinations, Announcements &amp; Products ({autoLinkedImages.length})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {autoLinkedImages.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-xl overflow-hidden bg-white border border-[#E5DFD3]"
                  >
                    <img
                      src={img.imageUrl}
                      alt={img.title.en}
                      className="w-full aspect-[16/10] object-cover bg-navy-900"
                    />
                    <div className="p-2">
                      <p className="text-[11px] font-bold text-navy-900 truncate">{img.title.en}</p>
                      <p className="text-[10px] text-ink-500 truncate">
                        {img.sourceOriginLabel?.en || img.locationLabel}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-ink-500">
                To edit or unfeature an auto-linked photo, open its parent Destination, Announcement,
                or Local Product.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
