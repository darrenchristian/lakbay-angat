import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Film,
  Image as ImageIcon,
  Images,
  Play,
  Plus,
  RotateCcw,
  Scissors,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { clampHeroVideoTrim, uploadMediaAsset } from '@/services/cmsStorage';
import { formatMegabytes, type VideoQualityPreset } from '@/services/videoCompressionService';
import {
  capturePosterFrameFromVideo,
  prepareAndUploadVideo,
  type VideoPipelineStage,
} from '@/services/videoUploadService';
import { VideoUploadProgressBar } from '@/components/core/VideoUploadProgressBar';
import { VideoQualitySelector } from '@/components/core/VideoQualitySelector';
import type {
  HeroMediaMode,
  HeroSlide,
  HeroSlideTransition,
  PrideStat,
  PrideStatIcon,
  SiteSettings,
} from '@/types/tourism';
import {
  PRIDE_STAT_ICON_OPTIONS,
  PRIDE_STAT_LINK_PRESETS,
  PrideStatIconGlyph,
} from '@/components/PrideStatIcon';
import {
  AdminLockNotice,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
  formatSecondsMmSs,
  parseMmSsToSeconds,
} from '@/components/core/CoreUiHelpers';

const SLIDE_SPEED_OPTIONS = [3, 5, 8, 12];

export function CoreHeroVideoStudio() {
  const { state, hasPermission, saveSiteSettings, saveVideo } = useCms();
  const canEditGlobalSite = hasPermission('manage_hero_video');
  const [draft, setDraft] = useState<SiteSettings>(() =>
    JSON.parse(JSON.stringify(state.settings))
  );
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [previewTime, setPreviewTime] = useState(0);
  const [startText, setStartText] = useState(() =>
    formatSecondsMmSs(state.settings.heroVideo.trimStartSeconds)
  );
  const [endText, setEndText] = useState(() =>
    formatSecondsMmSs(state.settings.heroVideo.trimEndSeconds)
  );
  const [videoPipeline, setVideoPipeline] = useState<VideoPipelineStage | null>(null);
  const [videoQuality, setVideoQuality] = useState<VideoQualityPreset>('hd');
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoAbortRef = useRef<AbortController | null>(null);
  const [uploadingSlides, setUploadingSlides] = useState(false);
  const [capturingPoster, setCapturingPoster] = useState(false);
  const [syncWatchFilm, setSyncWatchFilm] = useState(true);
  const [showAdvancedUrl, setShowAdvancedUrl] = useState(false);
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const mediaMode: HeroMediaMode = draft.heroVideo.mediaMode ?? 'video';
  const slides: HeroSlide[] = draft.heroVideo.heroSlides ?? [];
  const slideDuration = draft.heroVideo.slideshowDurationSeconds ?? 5;
  const slideTransition: HeroSlideTransition = draft.heroVideo.slideshowTransition ?? 'crossfade';

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(state.settings)));
    setStartText(formatSecondsMmSs(state.settings.heroVideo.trimStartSeconds));
    setEndText(formatSecondsMmSs(state.settings.heroVideo.trimEndSeconds));
  }, [state.settings]);

  useEffect(() => {
    if (mediaMode !== 'slideshow' || slides.length <= 1) return;
    const id = window.setInterval(() => {
      setPreviewSlideIdx((i) => (i + 1) % slides.length);
    }, slideDuration * 1000);
    return () => window.clearInterval(id);
  }, [mediaMode, slides.length, slideDuration]);

  // Inline live preview player (supports HLS & MP4)
  useEffect(() => {
    if (mediaMode !== 'video') return;
    const videoEl = videoRef.current;
    if (!videoEl) return;
    let destroyed = false;
    let hlsInstance: { destroy: () => void } | null = null;
    const isHls =
      draft.heroVideo.sourceType === 'hls' ||
      draft.heroVideo.sourceUrl.toLowerCase().endsWith('.m3u8');

    if (!isHls || videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = draft.heroVideo.sourceUrl;
    } else {
      import('hls.js').then(({ default: Hls }) => {
        if (destroyed || !Hls.isSupported()) return;
        const hls = new Hls({ enableWorker: true, maxBufferLength: 20 });
        hlsInstance = hls;
        hls.loadSource(draft.heroVideo.sourceUrl);
        hls.attachMedia(videoEl);
      });
    }

    const onMeta = () => {
      if (Number.isFinite(videoEl.duration) && videoEl.duration > 3) {
        setDraft((prev) => {
          const clamped = clampHeroVideoTrim({
            ...prev.heroVideo,
            durationSeconds: Math.floor(videoEl.duration),
            durationLabel: formatSecondsMmSs(videoEl.duration),
          });
          setStartText(formatSecondsMmSs(clamped.trimStartSeconds));
          setEndText(formatSecondsMmSs(clamped.trimEndSeconds));
          return { ...prev, heroVideo: clamped };
        });
      }
    };

    const onTime = () => {
      setPreviewTime(videoEl.currentTime);
      if (
        !draft.heroVideo.useFullVideo &&
        draft.heroVideo.trimEndSeconds > draft.heroVideo.trimStartSeconds &&
        videoEl.currentTime >= draft.heroVideo.trimEndSeconds
      ) {
        videoEl.currentTime = draft.heroVideo.trimStartSeconds;
      }
    };

    videoEl.addEventListener('loadedmetadata', onMeta);
    videoEl.addEventListener('timeupdate', onTime);

    return () => {
      destroyed = true;
      videoEl.removeEventListener('loadedmetadata', onMeta);
      videoEl.removeEventListener('timeupdate', onTime);
      if (hlsInstance) hlsInstance.destroy();
    };
  }, [
    mediaMode,
    draft.heroVideo.sourceUrl,
    draft.heroVideo.sourceType,
    draft.heroVideo.useFullVideo,
    draft.heroVideo.trimStartSeconds,
    draft.heroVideo.trimEndSeconds,
  ]);

  const notify = (text: string, kind: 'success' | 'error' = 'success') => {
    setFeedback({ kind, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const updateHero = (partial: Partial<SiteSettings['heroVideo']>) => {
    setDraft((prev) => {
      const nextVideo = clampHeroVideoTrim({ ...prev.heroVideo, ...partial });
      setStartText(formatSecondsMmSs(nextVideo.trimStartSeconds));
      setEndText(formatSecondsMmSs(nextVideo.trimEndSeconds));
      return { ...prev, heroVideo: nextVideo };
    });
  };

  const handleCancelHeroVideoUpload = () => {
    videoAbortRef.current?.abort();
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    videoAbortRef.current?.abort();
    const controller = new AbortController();
    videoAbortRef.current = controller;
    setVideoError(null);
    setFeedback(null);

    try {
      const result = await prepareAndUploadVideo(file, {
        folder: 'hero-videos',
        quality: videoQuality,
        signal: controller.signal,
        onStage: (stage) => setVideoPipeline(stage),
      });

      let autoPosterUrl: string | null = null;
      if (result.thumbnailFile) {
        try {
          autoPosterUrl = await uploadMediaAsset(result.thumbnailFile, 'hero');
        } catch {
          // Non-fatal: keep existing poster image
        }
      }

      const dur = result.durationSeconds || draft.heroVideo.durationSeconds;
      updateHero({
        mediaMode: 'video',
        sourceUrl: result.publicUrl,
        sourceType: 'mp4',
        durationSeconds: dur,
        durationLabel: formatSecondsMmSs(dur),
        posterUrl: autoPosterUrl || draft.heroVideo.posterUrl,
        useFullVideo: true,
        trimStartSeconds: 0,
        trimEndSeconds: dur,
      });

      notify(
        result.wasCompressed
          ? result.finalBytes < result.originalBytes
            ? `Compressed ${formatMegabytes(result.originalBytes)} → ${formatMegabytes(result.finalBytes)} and uploaded! Click "Save Hero Media Settings" to publish.`
            : `Converted to web-ready MP4 (${formatMegabytes(result.finalBytes)}) and uploaded! Click "Save Hero Media Settings" to publish.`
          : `Video uploaded (${formatMegabytes(result.finalBytes)})! Click "Save Hero Media Settings" to publish.`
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

  const handleCapturePoster = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    setCapturingPoster(true);
    try {
      const file = await capturePosterFrameFromVideo(vid, `hero-poster-${Date.now()}.jpg`);
      if (!file) {
        notify('Play or pause on a visible frame first, then capture.', 'error');
        return;
      }
      const url = await uploadMediaAsset(file, 'hero');
      updateHero({ posterUrl: url });
      notify('Captured current frame as fallback poster image!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not capture frame.', 'error');
    } finally {
      setCapturingPoster(false);
    }
  };

  const handleMultiSlideUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    e.target.value = '';
    setUploadingSlides(true);
    try {
      const uploaded: HeroSlide[] = [];
      for (const file of files) {
        const url = await uploadMediaAsset(file, 'hero-slides');
        uploaded.push({
          id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          imageUrl: url,
          caption: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
        });
      }
      updateHero({ heroSlides: [...slides, ...uploaded], mediaMode: 'slideshow' });
      notify(`Added ${uploaded.length} slide(s). Click "Save Hero Media Settings" to apply live.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not upload slide photo(s).', 'error');
    } finally {
      setUploadingSlides(false);
    }
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const copy = [...slides];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    updateHero({ heroSlides: copy });
  };

  const handleSave = async () => {
    try {
      await saveSiteSettings(draft);

      // Optional 1-click sync to Watch Official Film (main featured video)
      if (
        syncWatchFilm &&
        mediaMode === 'video' &&
        hasPermission('manage_media') &&
        hasPermission('publish_content')
      ) {
        const mainVid = state.videos.find((v) => v.featured) ?? state.videos[0];
        if (mainVid && mainVid.sourceUrl !== draft.heroVideo.sourceUrl) {
          await saveVideo(
            {
              ...mainVid,
              sourceUrl: draft.heroVideo.sourceUrl,
              sourceType: draft.heroVideo.sourceType,
              durationLabel: draft.heroVideo.durationLabel,
              thumbnailUrl: draft.heroVideo.posterUrl || mainVid.thumbnailUrl,
              startSeconds: draft.heroVideo.useFullVideo ? 0 : draft.heroVideo.trimStartSeconds,
              featured: true,
            },
            'published'
          );
        }
      }

      notify('Hero background, headlines & media settings saved live!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save hero settings.', 'error');
    }
  };

  const previewLoop = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = draft.heroVideo.useFullVideo ? 0 : draft.heroVideo.trimStartSeconds;
    vid.muted = !draft.heroVideo.defaultSoundEnabled;
    vid.play().catch(() => {
      vid.muted = true;
      vid.play().catch(() => {});
    });
  };

  const maxDuration = Math.max(5, draft.heroVideo.durationSeconds);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Hero Media &amp; Video Studio
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Choose a Video, a Single Photo, or a Slideshow of Photos for the homepage banner — no
            IT help required.
          </p>
        </div>

        {canEditGlobalSite && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto shadow-md"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save Hero Media Settings</span>
          </button>
        )}
      </div>

      {!canEditGlobalSite && <AdminLockNotice />}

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

      {/* 3-Mode Background Switcher */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-navy-900">
              Keep Hero Media as Scrolling Page Background
            </p>
            <p className="text-xs text-ink-500 mt-0.5">
              Homepage only · Keeps your Hero video, photo, or slideshow playing smoothly behind
              translucent frosted glass sections as visitors scroll.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              disabled={!canEditGlobalSite}
              checked={Boolean(draft.heroVideo.stickyBackgroundOnScroll)}
              onChange={(e) =>
                updateHero({ stickyBackgroundOnScroll: e.target.checked })
              }
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-[#DDD6C7] rounded-full peer peer-checked:bg-navy-900 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 peer-disabled:opacity-50" />
          </label>
        </div>

        {draft.heroVideo.stickyBackgroundOnScroll && (
          <div className="pt-3 border-t border-[#EFEAE0] space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-navy-900">
              <span>Frosted Glass Readability</span>
              <span className="px-2 py-0.5 rounded-full bg-navy-900 text-gold-300 font-mono">
                {draft.heroVideo.scrollBackgroundOpacity ?? 74}%
              </span>
            </div>
            <input
              type="range"
              disabled={!canEditGlobalSite}
              min={55}
              max={88}
              value={draft.heroVideo.scrollBackgroundOpacity ?? 74}
              onChange={(e) =>
                updateHero({ scrollBackgroundOpacity: Number(e.target.value) })
              }
              className="w-full accent-navy-900"
            />
            <div className="flex items-center justify-between text-[11px] text-ink-500">
              <span>55% · More Vivid Video</span>
              <span>88% · Extra Readable</span>
            </div>
          </div>
        )}
      </div>

      {/* 3-Mode Background Switcher Cards */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EFEAE0]">
          <div>
            <h3 className="font-editorial text-xl font-semibold text-navy-900">
              Homepage Hero Background
            </h3>
            <p className="text-xs text-ink-500">
              Pick what visitors see behind the main headline.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-navy-900 cursor-pointer bg-ivory-50 border border-[#E5DFD3] px-3 py-2 rounded-xl">
            <input
              type="checkbox"
              disabled={!canEditGlobalSite}
              checked={draft.heroVideo.showWatchFilmButton !== false}
              onChange={(e) => updateHero({ showWatchFilmButton: e.target.checked })}
              className="accent-navy-900"
            />
            <span>Show &quot;Watch Official Film&quot; button</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              id: 'video' as const,
              title: 'Video Background',
              desc: 'Upload MP4/WebM or stream HLS',
              icon: Film,
            },
            {
              id: 'image' as const,
              title: 'Single Image',
              desc: 'One crisp full-bleed photo',
              icon: ImageIcon,
            },
            {
              id: 'slideshow' as const,
              title: 'Image Slideshow',
              desc: 'Auto-playing photo carousel',
              icon: Images,
            },
          ].map(({ id, title, desc, icon: Icon }) => {
            const active = mediaMode === id;
            return (
              <button
                key={id}
                type="button"
                disabled={!canEditGlobalSite}
                onClick={() => updateHero({ mediaMode: id })}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 disabled:opacity-60 ${
                  active
                    ? 'border-gold-400 bg-navy-900 text-white shadow-md'
                    : 'border-[#E5DFD3] bg-ivory-50 text-navy-900 hover:border-navy-900/40'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    active ? 'bg-gold-400 text-navy-950' : 'bg-white text-navy-900 border border-[#E5DFD3]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">{title}</p>
                  <p className={`text-xs mt-0.5 ${active ? 'text-white/75' : 'text-ink-500'}`}>
                    {desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* MODE 1: VIDEO */}
        {mediaMode === 'video' && (
          <div className="space-y-5 pt-2">
            {/* Self-Service Video Upload Box (Crisp HD 1080p / Original up to 500 MB) */}
            <div className="rounded-2xl bg-ivory-50 border border-dashed border-navy-900/25 p-4 sm:p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-navy-900">
                    Upload a New Hero Video (MP4 / MOV / WebM — up to 500 MB)
                  </p>
                  <p className="text-xs text-ink-500">
                    Uploads safely in 6 MB chunks with crisp <strong>HD 1080p</strong> (~5 Mbps) or{' '}
                    <strong>Original</strong> untouched quality. Duration &amp; poster image are
                    detected automatically.
                  </p>
                </div>
                <label
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shrink-0 transition-colors ${
                    !canEditGlobalSite || videoPipeline !== null
                      ? 'bg-[#DDD6C7] text-ink-500 cursor-not-allowed'
                      : 'bg-navy-900 text-gold-300 hover:opacity-92 cursor-pointer'
                  }`}
                >
                  <Upload className="w-4 h-4" />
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
                    onChange={handleVideoFileUpload}
                    disabled={!canEditGlobalSite || videoPipeline !== null}
                    className="hidden"
                  />
                </label>
              </div>
              <VideoQualitySelector
                value={videoQuality}
                onChange={setVideoQuality}
                disabled={!canEditGlobalSite || videoPipeline !== null}
              />
            </div>

            {videoPipeline && (
              <VideoUploadProgressBar
                status={videoPipeline}
                onCancel={handleCancelHeroVideoUpload}
              />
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
                  className="text-red-700 hover:underline font-bold shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Live Preview Player */}
              <div className="lg:col-span-6 space-y-3">
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-[#E5DFD3]">
                  <video
                    ref={videoRef}
                    poster={draft.heroVideo.posterUrl}
                    controls
                    playsInline
                    crossOrigin="anonymous"
                    muted={!draft.heroVideo.defaultSoundEnabled}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!canEditGlobalSite}
                    onClick={() => updateHero({ useFullVideo: false, trimStartSeconds: previewTime })}
                    className="px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-gold-400/30 border border-[#DDD6C7] text-xs font-bold text-navy-900 cursor-pointer disabled:opacity-50"
                  >
                    Set Frame as Start
                  </button>
                  <button
                    type="button"
                    disabled={!canEditGlobalSite}
                    onClick={() => updateHero({ useFullVideo: false, trimEndSeconds: previewTime })}
                    className="px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-gold-400/30 border border-[#DDD6C7] text-xs font-bold text-navy-900 cursor-pointer disabled:opacity-50"
                  >
                    Set Frame as End
                  </button>
                  <button
                    type="button"
                    disabled={!canEditGlobalSite || capturingPoster}
                    onClick={handleCapturePoster}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-gold-400/30 border border-[#DDD6C7] text-xs font-bold text-navy-900 cursor-pointer disabled:opacity-50"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{capturingPoster ? 'Capturing...' : 'Use Frame as Poster'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={previewLoop}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Preview Loop</span>
                  </button>
                </div>
              </div>

              {/* Trim & Audio Controls */}
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                  <span className="inline-flex items-center gap-1.5">
                    <Scissors className="w-4 h-4 text-[#B88424]" />
                    <span>Playback &amp; Trim Window</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-gold-300 font-mono">
                    {formatSecondsMmSs(previewTime)} / {formatSecondsMmSs(maxDuration)}
                  </span>
                </div>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-ivory-50 border border-[#E5DFD3] cursor-pointer">
                  <div>
                    <p className="text-sm font-bold text-navy-900">Use Full Uncut Video</p>
                    <p className="text-xs text-ink-500">
                      Plays the entire {formatSecondsMmSs(maxDuration)} clip without trimming.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    disabled={!canEditGlobalSite}
                    checked={draft.heroVideo.useFullVideo}
                    onChange={(e) =>
                      updateHero({
                        useFullVideo: e.target.checked,
                        ...(e.target.checked
                          ? { trimStartSeconds: 0, trimEndSeconds: maxDuration }
                          : {}),
                      })
                    }
                    className="w-5 h-5 accent-navy-900"
                  />
                </label>

                <div
                  className={`p-4 rounded-2xl border border-[#E5DFD3] space-y-3 transition-opacity ${
                    draft.heroVideo.useFullVideo ? 'opacity-55' : 'opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                    <span>Trim Window</span>
                    <button
                      type="button"
                      disabled={!canEditGlobalSite}
                      onClick={() =>
                        updateHero({
                          useFullVideo: true,
                          trimStartSeconds: 0,
                          trimEndSeconds: maxDuration,
                        })
                      }
                      className="inline-flex items-center gap-1 text-azure-600 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Full
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase text-ink-500">
                        Start (MM:SS)
                      </label>
                      <input
                        type="text"
                        disabled={!canEditGlobalSite}
                        value={startText}
                        onChange={(e) => {
                          setStartText(e.target.value);
                          const parsed = parseMmSsToSeconds(e.target.value);
                          if (parsed !== null) {
                            updateHero({ useFullVideo: false, trimStartSeconds: parsed });
                          }
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-sm font-mono"
                      />
                      <input
                        type="range"
                        disabled={!canEditGlobalSite}
                        min={0}
                        max={Math.max(2, maxDuration - 2)}
                        value={draft.heroVideo.trimStartSeconds}
                        onChange={(e) =>
                          updateHero({
                            useFullVideo: false,
                            trimStartSeconds: Number(e.target.value),
                          })
                        }
                        className="w-full accent-gold-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase text-ink-500">
                        End (MM:SS)
                      </label>
                      <input
                        type="text"
                        disabled={!canEditGlobalSite}
                        value={endText}
                        onChange={(e) => {
                          setEndText(e.target.value);
                          const parsed = parseMmSsToSeconds(e.target.value);
                          if (parsed !== null) {
                            updateHero({ useFullVideo: false, trimEndSeconds: parsed });
                          }
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-sm font-mono"
                      />
                      <input
                        type="range"
                        disabled={!canEditGlobalSite}
                        min={2}
                        max={maxDuration}
                        value={draft.heroVideo.trimEndSeconds}
                        onChange={(e) =>
                          updateHero({
                            useFullVideo: false,
                            trimEndSeconds: Number(e.target.value),
                          })
                        }
                        className="w-full accent-navy-900"
                      />
                    </div>
                  </div>
                </div>

                <label className="flex items-center justify-between p-3 rounded-2xl bg-ivory-50 border border-[#E5DFD3] cursor-pointer">
                  <div className="flex items-start gap-2">
                    {draft.heroVideo.defaultSoundEnabled ? (
                      <Volume2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-ink-500 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-navy-900">Play Audio by Default</p>
                      <p className="text-[11px] text-ink-500">
                        Muted by default for smooth mobile autoplay.
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    disabled={!canEditGlobalSite}
                    checked={draft.heroVideo.defaultSoundEnabled}
                    onChange={(e) => updateHero({ defaultSoundEnabled: e.target.checked })}
                    className="w-4 h-4 accent-navy-900 shrink-0"
                  />
                </label>

                <label className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#E5DFD3] cursor-pointer">
                  <span className="text-xs font-bold text-navy-900">
                    Show Sound On / Off Button in Hero
                  </span>
                  <input
                    type="checkbox"
                    disabled={!canEditGlobalSite}
                    checked={draft.heroVideo.showAudioToggle}
                    onChange={(e) => updateHero({ showAudioToggle: e.target.checked })}
                    className="w-4 h-4 accent-navy-900"
                  />
                </label>

                <label className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gold-400/12 border border-gold-400/50 cursor-pointer">
                  <span className="text-xs font-bold text-navy-900">
                    Also update &quot;Watch Official Film&quot; when saving
                  </span>
                  <input
                    type="checkbox"
                    disabled={!canEditGlobalSite}
                    checked={syncWatchFilm}
                    onChange={(e) => setSyncWatchFilm(e.target.checked)}
                    className="w-4 h-4 accent-navy-900"
                  />
                </label>
              </div>
            </div>

            <ImageUploadField
              label="Fallback Poster Image"
              value={draft.heroVideo.posterUrl}
              onChange={(posterUrl) => updateHero({ posterUrl })}
              folder="hero"
              disabled={!canEditGlobalSite}
            />

            {/* Collapsible Advanced URL Override */}
            <div className="pt-2 border-t border-[#EFEAE0]">
              <button
                type="button"
                onClick={() => setShowAdvancedUrl((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-500 hover:text-navy-900 cursor-pointer"
              >
                {showAdvancedUrl ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                <span>Advanced: Paste Direct Video URL / HLS (.m3u8)</span>
              </button>

              {showAdvancedUrl && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      Video Stream URL
                    </label>
                    <input
                      type="text"
                      disabled={!canEditGlobalSite}
                      value={draft.heroVideo.sourceUrl}
                      onChange={(e) => updateHero({ sourceUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      Format
                    </label>
                    <select
                      disabled={!canEditGlobalSite}
                      value={draft.heroVideo.sourceType}
                      onChange={(e) =>
                        updateHero({ sourceType: e.target.value as 'hls' | 'mp4' })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-xs bg-white"
                    >
                      <option value="hls">HLS (.m3u8)</option>
                      <option value="mp4">Direct MP4</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      Duration Label
                    </label>
                    <input
                      type="text"
                      disabled={!canEditGlobalSite}
                      value={draft.heroVideo.durationLabel}
                      onChange={(e) => updateHero({ durationLabel: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#DDD6C7] text-xs font-mono"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODE 2: SINGLE IMAGE */}
        {mediaMode === 'image' && (
          <div className="space-y-4 pt-2">
            <div className="relative aspect-[16/7] rounded-2xl overflow-hidden bg-navy-950 border border-[#E5DFD3]">
              <img
                src={draft.heroVideo.singleImageUrl || draft.heroVideo.posterUrl}
                alt="Hero banner preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent flex items-end p-5">
                <p className="font-editorial text-xl sm:text-2xl text-white font-semibold drop-shadow">
                  {draft.heroText.titleLine1.en}
                </p>
              </div>
            </div>

            <ImageUploadField
              label="Single Hero Background Photo"
              value={draft.heroVideo.singleImageUrl || draft.heroVideo.posterUrl}
              onChange={(singleImageUrl) => updateHero({ singleImageUrl, mediaMode: 'image' })}
              folder="hero"
              helperText="Landscape photo recommended (at least 1600×900 for crisp desktop & mobile display)."
              disabled={!canEditGlobalSite}
            />
          </div>
        )}

        {/* MODE 3: IMAGE SLIDESHOW */}
        {mediaMode === 'slideshow' && (
          <div className="space-y-5 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-ivory-50 border border-dashed border-navy-900/25 p-4">
              <div>
                <p className="text-sm font-bold text-navy-900">Upload Slideshow Photos</p>
                <p className="text-xs text-ink-500">
                  Select multiple landscape photos at once. Reorder or remove any slide below.
                </p>
              </div>
              <label
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shrink-0 ${
                  !canEditGlobalSite || uploadingSlides
                    ? 'bg-[#DDD6C7] text-ink-500 cursor-not-allowed'
                    : 'bg-navy-900 text-gold-300 hover:opacity-92 cursor-pointer'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>{uploadingSlides ? 'Uploading...' : 'Add Photos'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleMultiSlideUpload}
                  disabled={!canEditGlobalSite || uploadingSlides}
                  className="hidden"
                />
              </label>
            </div>

            {/* Speed & Transition Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-ink-500">
                  Slide Speed
                </span>
                <div className="flex gap-2">
                  {SLIDE_SPEED_OPTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      disabled={!canEditGlobalSite}
                      onClick={() => updateHero({ slideshowDurationSeconds: sec })}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        slideDuration === sec
                          ? 'bg-navy-900 text-gold-300 border-navy-900'
                          : 'bg-white text-ink-500 border-[#DDD6C7]'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-ink-500">
                  Transition Effect
                </span>
                <div className="flex gap-2">
                  {[
                    { id: 'crossfade' as const, label: 'Smooth Crossfade' },
                    { id: 'ken-burns' as const, label: 'Gentle Ken Burns Zoom' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!canEditGlobalSite}
                      onClick={() => updateHero({ slideshowTransition: opt.id })}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        slideTransition === opt.id
                          ? 'bg-navy-900 text-gold-300 border-navy-900'
                          : 'bg-white text-ink-500 border-[#DDD6C7]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Mini Slideshow Preview */}
            {slides.length > 0 && (
              <div className="relative aspect-[16/7] rounded-2xl overflow-hidden bg-navy-950 border border-[#E5DFD3]">
                <img
                  src={slides[previewSlideIdx % slides.length]?.imageUrl}
                  alt={slides[previewSlideIdx % slides.length]?.caption || 'Slide preview'}
                  className="w-full h-full object-cover transition-all duration-700"
                />
                <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/60 text-white text-xs font-bold">
                  Slide {(previewSlideIdx % slides.length) + 1} / {slides.length}
                </div>
              </div>
            )}

            {/* Slide List */}
            <div className="space-y-2.5">
              {slides.length === 0 && (
                <div className="rounded-2xl border border-[#E5DFD3] bg-ivory-50 p-6 text-center text-xs text-ink-500">
                  No slides yet. Click <strong>Add Photos</strong> above to build your hero
                  slideshow.
                </div>
              )}
              {slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-2xl bg-ivory-50 border border-[#E5DFD3]"
                >
                  <img
                    src={slide.imageUrl}
                    alt={slide.caption || `Slide ${idx + 1}`}
                    className="w-24 h-14 rounded-xl object-cover shrink-0 bg-navy-900"
                  />
                  <input
                    type="text"
                    disabled={!canEditGlobalSite}
                    value={slide.caption ?? ''}
                    onChange={(e) => {
                      const copy = [...slides];
                      copy[idx] = { ...slide, caption: e.target.value };
                      updateHero({ heroSlides: copy });
                    }}
                    placeholder="Optional short caption / alt text"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[#DDD6C7] bg-white text-xs sm:text-sm"
                  />
                  {canEditGlobalSite && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSlide(idx, -1)}
                        className="p-1.5 rounded-lg border border-[#DDD6C7] bg-white text-ink-500 disabled:opacity-35 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === slides.length - 1}
                        onClick={() => moveSlide(idx, 1)}
                        className="p-1.5 rounded-lg border border-[#DDD6C7] bg-white text-ink-500 disabled:opacity-35 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateHero({ heroSlides: slides.filter((_, i) => i !== idx) })
                        }
                        className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 cursor-pointer"
                        title="Remove slide"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Hero Headlines & Buttons */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-4">
        <h3 className="font-editorial text-xl font-semibold text-navy-900 pb-2 border-b border-[#EFEAE0]">
          Hero Headlines &amp; Buttons
        </h3>

        <LocalizedInput
          label="Top Eyebrow Badge"
          value={draft.heroText.badge}
          disabled={!canEditGlobalSite}
          onChange={(badge) => setDraft({ ...draft, heroText: { ...draft.heroText, badge } })}
        />
        <LocalizedInput
          label="Main Title — Line 1"
          value={draft.heroText.titleLine1}
          disabled={!canEditGlobalSite}
          onChange={(titleLine1) =>
            setDraft({ ...draft, heroText: { ...draft.heroText, titleLine1 } })
          }
        />
        <LocalizedInput
          label="Main Title — Line 2 (Gold Italic Accent)"
          value={draft.heroText.titleLine2}
          disabled={!canEditGlobalSite}
          onChange={(titleLine2) =>
            setDraft({ ...draft, heroText: { ...draft.heroText, titleLine2 } })
          }
        />
        <LocalizedTextarea
          label="Hero Subtitle"
          value={draft.heroText.subtitle}
          disabled={!canEditGlobalSite}
          onChange={(subtitle) => setDraft({ ...draft, heroText: { ...draft.heroText, subtitle } })}
          rows={2}
        />
        <LocalizedInput
          label="Search Placeholder"
          value={draft.heroText.searchPlaceholder}
          disabled={!canEditGlobalSite}
          onChange={(searchPlaceholder) =>
            setDraft({ ...draft, heroText: { ...draft.heroText, searchPlaceholder } })
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <LocalizedInput
            label="Primary Button"
            value={draft.heroText.exploreBtn}
            disabled={!canEditGlobalSite}
            onChange={(exploreBtn) =>
              setDraft({ ...draft, heroText: { ...draft.heroText, exploreBtn } })
            }
          />
          <LocalizedInput
            label="Watch Film Button"
            value={draft.heroText.watchFilmBtn}
            disabled={!canEditGlobalSite}
            onChange={(watchFilmBtn) =>
              setDraft({ ...draft, heroText: { ...draft.heroText, watchFilmBtn } })
            }
          />
        </div>
      </div>

      {/* Angat at a Glance — Highlights Strip */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EFEAE0]">
          <div>
            <h3 className="font-editorial text-xl font-semibold text-navy-900">
              Angat at a Glance — Highlights Strip
            </h3>
            <p className="text-xs text-ink-500 mt-0.5">
              Add, remove, reorder, or link timeless highlights shown below the featured strip.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
              <input
                type="checkbox"
                disabled={!canEditGlobalSite}
                checked={draft.sectionVisibility.prideStats}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    sectionVisibility: {
                      ...draft.sectionVisibility,
                      prideStats: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-navy-900 rounded"
              />
              <span>Show strip on homepage</span>
            </label>
            {canEditGlobalSite && (
              <button
                type="button"
                onClick={() => {
                  const newStat: PrideStat = {
                    id: `highlight-${Date.now()}`,
                    value: 'New Highlight',
                    icon: 'sparkles',
                    linkUrl: '',
                    label: { en: 'Short description for visitors', fil: '' },
                  };
                  setDraft({ ...draft, prideStats: [...draft.prideStats, newStat] });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-gold-300 text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Highlight</span>
              </button>
            )}
          </div>
        </div>

        {draft.prideStats.length === 0 ? (
          <div className="rounded-2xl bg-ivory-50 border border-dashed border-[#DDD6C7] p-6 text-center text-sm text-ink-500">
            No highlights configured yet. Click <strong>Add Highlight</strong> to create one.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.prideStats.map((stat, idx) => {
              const isPresetLink = PRIDE_STAT_LINK_PRESETS.some(
                (p) => p.value === (stat.linkUrl ?? '')
              );
              const moveStat = (dir: -1 | 1) => {
                const target = idx + dir;
                if (target < 0 || target >= draft.prideStats.length) return;
                const copy = [...draft.prideStats];
                const [item] = copy.splice(idx, 1);
                copy.splice(target, 0, item);
                setDraft({ ...draft, prideStats: copy });
              };

              return (
                <div
                  key={stat.id ?? idx}
                  className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5DFD3]/70">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-navy-900">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gold-400/20 text-[#A67418]">
                        {stat.icon && stat.icon !== 'none' ? (
                          <PrideStatIconGlyph icon={stat.icon} className="w-3.5 h-3.5" />
                        ) : (
                          <span className="text-[10px] font-mono">#{idx + 1}</span>
                        )}
                      </span>
                      <span>Highlight #{idx + 1}</span>
                    </span>
                    {canEditGlobalSite && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveStat(-1)}
                          className="p-1.5 rounded-lg border border-[#DDD6C7] bg-white text-ink-500 disabled:opacity-35 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === draft.prideStats.length - 1}
                          onClick={() => moveStat(1)}
                          className="p-1.5 rounded-lg border border-[#DDD6C7] bg-white text-ink-500 disabled:opacity-35 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              prideStats: draft.prideStats.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Remove highlight"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase text-ink-500">
                        Headline Value
                      </label>
                      <input
                        type="text"
                        disabled={!canEditGlobalSite}
                        value={stat.value}
                        onChange={(e) => {
                          const copy = [...draft.prideStats];
                          copy[idx] = { ...stat, value: e.target.value };
                          setDraft({ ...draft, prideStats: copy });
                        }}
                        placeholder="e.g. 1683, ~1 Hour"
                        className="w-full px-3 py-1.5 rounded-lg border border-[#DDD6C7] bg-white text-sm font-bold text-navy-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase text-ink-500">Icon</label>
                      <select
                        disabled={!canEditGlobalSite}
                        value={stat.icon ?? 'none'}
                        onChange={(e) => {
                          const copy = [...draft.prideStats];
                          copy[idx] = { ...stat, icon: e.target.value as PrideStatIcon };
                          setDraft({ ...draft, prideStats: copy });
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#DDD6C7] bg-white text-sm text-navy-900"
                      >
                        {PRIDE_STAT_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <LocalizedInput
                    label="Caption"
                    value={stat.label}
                    disabled={!canEditGlobalSite}
                    onChange={(label) => {
                      const copy = [...draft.prideStats];
                      copy[idx] = { ...stat, label };
                      setDraft({ ...draft, prideStats: copy });
                    }}
                  />

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase text-ink-500">
                      Tap Link (Optional)
                    </label>
                    <select
                      disabled={!canEditGlobalSite}
                      value={isPresetLink ? stat.linkUrl ?? '' : '__custom__'}
                      onChange={(e) => {
                        const copy = [...draft.prideStats];
                        const val = e.target.value;
                        copy[idx] = {
                          ...stat,
                          linkUrl: val === '__custom__' ? 'https://' : val,
                        };
                        setDraft({ ...draft, prideStats: copy });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-[#DDD6C7] bg-white text-xs sm:text-sm text-navy-900"
                    >
                      {PRIDE_STAT_LINK_PRESETS.map((preset) => (
                        <option key={preset.label} value={preset.value}>
                          {preset.label}
                        </option>
                      ))}
                      <option value="__custom__">Custom URL / Path...</option>
                    </select>
                    {!isPresetLink && (
                      <input
                        type="text"
                        disabled={!canEditGlobalSite}
                        value={stat.linkUrl ?? ''}
                        onChange={(e) => {
                          const copy = [...draft.prideStats];
                          copy[idx] = { ...stat, linkUrl: e.target.value };
                          setDraft({ ...draft, prideStats: copy });
                        }}
                        placeholder="/destinations or https://..."
                        className="w-full px-3 py-1.5 rounded-lg border border-[#DDD6C7] bg-white text-xs font-mono"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
