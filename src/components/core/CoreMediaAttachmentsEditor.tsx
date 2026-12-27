import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Film,
  Image as ImageIcon,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { uploadMediaAsset } from '@/services/cmsStorage';
import { formatMegabytes, type VideoQualityPreset } from '@/services/videoCompressionService';
import {
  normalizeYouTubeUrl,
  prepareAndUploadVideo,
  type VideoPipelineStage,
} from '@/services/videoUploadService';
import { VideoUploadProgressBar } from '@/components/core/VideoUploadProgressBar';
import { VideoQualitySelector } from '@/components/core/VideoQualitySelector';
import { formatSecondsMmSs } from '@/components/core/CoreUiHelpers';
import type { DestinationMedia, ModuleVideoAttachment } from '@/types/tourism';

interface CoreMediaAttachmentsEditorProps {
  folder: 'destinations' | 'announcements' | 'products';
  gallery: DestinationMedia[];
  videos: ModuleVideoAttachment[];
  defaultTitle?: string;
  onChangeGallery: (next: DestinationMedia[]) => void;
  onChangeVideos: (next: ModuleVideoAttachment[]) => void;
  onAutoSaveMedia?: (patch: {
    gallery?: DestinationMedia[];
    videos?: ModuleVideoAttachment[];
  }) => Promise<void>;
}

export function CoreMediaAttachmentsEditor({
  folder,
  gallery,
  videos,
  defaultTitle = '',
  onChangeGallery,
  onChangeVideos,
  onAutoSaveMedia,
}: CoreMediaAttachmentsEditorProps) {
  const [autoSaveNote, setAutoSaveNote] = useState<string | null>(null);
  const triggerAutoSave = async (patch: {
    gallery?: DestinationMedia[];
    videos?: ModuleVideoAttachment[];
  }) => {
    if (!onAutoSaveMedia) return;
    try {
      await onAutoSaveMedia(patch);
      setAutoSaveNote('Saved ✓');
      setTimeout(() => setAutoSaveNote(null), 2200);
    } catch {
      setAutoSaveNote('Save failed');
      setTimeout(() => setAutoSaveNote(null), 3500);
    }
  };
  const [uploadingPhotos, setUploadingPhotos] = useState<{ current: number; total: number } | null>(
    null
  );
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [videoPipeline, setVideoPipeline] = useState<VideoPipelineStage | null>(null);
  const [videoQuality, setVideoQuality] = useState<VideoQualityPreset>('hd');
  const [videoStatusMsg, setVideoStatusMsg] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showAddYt, setShowAddYt] = useState(false);
  const [ytInputUrl, setYtInputUrl] = useState('');
  const [ytTitle, setYtTitle] = useState('');
  const [ytFeature, setYtFeature] = useState(true);
  const videoAbortRef = useRef<AbortController | null>(null);

  const handleMultiPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!files.length) return;

    setPhotoError(null);
    setUploadingPhotos({ current: 0, total: files.length });

    const uploaded: DestinationMedia[] = [];
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        setUploadingPhotos({ current: i + 1, total: files.length });
        const url = await uploadMediaAsset(file, folder);
        const cleanLabel = defaultTitle || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        uploaded.push({
          id: `${folder}-img-${Date.now()}-${i}`,
          url,
          caption: { en: cleanLabel, fil: cleanLabel },
          alt: { en: cleanLabel, fil: cleanLabel },
          featured: false,
        });
      }
      onChangeGallery([...gallery, ...uploaded]);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhotos(null);
    }
  };

  const movePhoto = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= gallery.length) return;
    const copy = [...gallery];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChangeGallery(copy);
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    videoAbortRef.current?.abort();
    const controller = new AbortController();
    videoAbortRef.current = controller;
    setVideoStatusMsg(null);

    try {
      const result = await prepareAndUploadVideo(file, {
        folder: 'videos',
        quality: videoQuality,
        signal: controller.signal,
        onStage: (stage) => setVideoPipeline(stage),
      });

      let thumbUrl = '';
      if (result.thumbnailFile) {
        try {
          thumbUrl = await uploadMediaAsset(result.thumbnailFile, 'videos');
        } catch {
          // non-fatal
        }
      }

      const rawName = defaultTitle || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      const attachment: ModuleVideoAttachment = {
        id: `${folder}-vid-${Date.now()}`,
        title: { en: rawName, fil: rawName },
        sourceType: 'mp4',
        sourceUrl: result.publicUrl,
        thumbnailUrl: thumbUrl,
        durationLabel: result.durationSeconds ? formatSecondsMmSs(result.durationSeconds) : '00:30',
        startSeconds: 0,
        featured: true,
      };
      onChangeVideos([...videos, attachment]);
      setVideoStatusMsg({
        kind: 'success',
        text: result.wasCompressed
          ? `Uploaded & compressed (${formatMegabytes(result.originalBytes)} → ${formatMegabytes(
              result.finalBytes
            )}).`
          : 'Video uploaded and ready!',
      });
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        setVideoStatusMsg({ kind: 'error', text: 'Video upload cancelled.' });
      } else {
        setVideoStatusMsg({
          kind: 'error',
          text: err instanceof Error ? err.message : 'Video upload failed.',
        });
      }
    } finally {
      setVideoPipeline(null);
      videoAbortRef.current = null;
    }
  };

  const handleAddYouTubeVideo = () => {
    const trimmed = ytInputUrl.trim();
    if (!trimmed) return;
    const yt = normalizeYouTubeUrl(trimmed);
    if (!yt) {
      setVideoStatusMsg({
        kind: 'error',
        text: 'Please paste a valid YouTube URL (e.g. youtube.com/watch?v=... or youtu.be/...).',
      });
      return;
    }
    const label = ytTitle.trim() || defaultTitle || 'Featured Video';
    const attachment: ModuleVideoAttachment = {
      id: `${folder}-yt-${Date.now()}`,
      title: { en: label, fil: label },
      sourceType: 'youtube',
      sourceUrl: yt.embedUrl,
      thumbnailUrl: yt.thumbnailUrl,
      durationLabel: 'YouTube',
      startSeconds: 0,
      featured: ytFeature,
    };
    onChangeVideos([...videos, attachment]);
    setYtInputUrl('');
    setYtTitle('');
    setShowAddYt(false);
    setVideoStatusMsg({
      kind: 'success',
      text: ytFeature
        ? 'YouTube video attached and starred for Featured Videos!'
        : 'YouTube video attached!',
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#E5DFD3] bg-ivory-50/75 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="font-editorial text-base font-semibold text-navy-900">
            Additional Photos &amp; Videos
          </h4>
          <p className="text-[11px] sm:text-xs text-ink-500">
            Upload multiple photos or videos here. Tick{' '}
            <strong className="text-[#8A6112]">⭐ Feature</strong> on any photo or video to also
            display it automatically in the homepage Featured Gallery, Featured Videos, and Top
            Featured Strip — no double uploading!
          </p>
        </div>
        {autoSaveNote && (
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold shrink-0">
            {autoSaveNote}
          </span>
        )}
      </div>

      {/* Multi-Image Gallery */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
            <ImageIcon className="w-3.5 h-3.5 text-[#B88424]" />
            <span>Photo Gallery ({gallery.length})</span>
          </span>

          <label
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              uploadingPhotos
                ? 'bg-[#DDD6C7] text-ink-500 cursor-not-allowed'
                : 'bg-white border border-[#DDD6C7] text-navy-900 hover:border-navy-900 cursor-pointer'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>
              {uploadingPhotos
                ? `Uploading ${uploadingPhotos.current}/${uploadingPhotos.total}...`
                : 'Upload Multiple Photos'}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploadingPhotos !== null}
              onChange={handleMultiPhotoUpload}
              className="hidden"
            />
          </label>
        </div>

        {photoError && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5">
            {photoError}
          </p>
        )}

        {gallery.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {gallery.map((media, idx) => (
              <div
                key={media.id}
                className="flex gap-2.5 p-2.5 rounded-xl bg-white border border-[#E5DFD3]"
              >
                <img
                  src={media.url}
                  alt={media.alt?.en || 'Gallery photo'}
                  className="w-16 h-16 rounded-lg object-cover bg-navy-900 shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <input
                    type="text"
                    value={media.caption?.en ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      const copy = [...gallery];
                      copy[idx] = {
                        ...media,
                        caption: { en: val, fil: media.caption?.fil || val },
                        alt: { en: val, fil: media.alt?.fil || val },
                      };
                      onChangeGallery(copy);
                    }}
                    placeholder="Photo caption (optional)"
                    className="w-full px-2 py-1 rounded-lg border border-[#E5DFD3] text-xs"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8A6112] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(media.featured)}
                        onChange={(e) => {
                          const copy = [...gallery];
                          copy[idx] = { ...media, featured: e.target.checked };
                          onChangeGallery(copy);
                          void triggerAutoSave({ gallery: copy });
                        }}
                        className="accent-[#B88424]"
                      />
                      <Star className={`w-3 h-3 ${media.featured ? 'fill-current' : ''}`} />
                      <span>Feature</span>
                    </label>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePhoto(idx, -1)}
                        className="p-1 rounded border border-[#E5DFD3] text-ink-500 disabled:opacity-30 cursor-pointer"
                        aria-label="Move photo up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === gallery.length - 1}
                        onClick={() => movePhoto(idx, 1)}
                        className="p-1 rounded border border-[#E5DFD3] text-ink-500 disabled:opacity-30 cursor-pointer"
                        aria-label="Move photo down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeGallery(gallery.filter((_, i) => i !== idx))}
                        className="p-1 rounded border border-red-200 text-red-600 cursor-pointer"
                        aria-label="Remove photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Attached Videos */}
      <div className="space-y-2.5 pt-3 border-t border-[#E5DFD3]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
            <Film className="w-3.5 h-3.5 text-[#9E2A2B]" />
            <span>Attached Videos ({videos.length})</span>
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddYt((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#DDD6C7] text-navy-900 text-xs font-bold hover:border-navy-900 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add YouTube Link</span>
            </button>

            <label
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                videoPipeline !== null
                  ? 'bg-[#DDD6C7] text-ink-500 cursor-not-allowed'
                  : 'bg-navy-900 text-gold-300 hover:opacity-92 cursor-pointer'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{videoPipeline !== null ? 'Processing...' : 'Upload Video'}</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/x-matroska,.mov,.m4v,.mkv"
                disabled={videoPipeline !== null}
                onChange={handleVideoFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <VideoQualitySelector
          value={videoQuality}
          onChange={setVideoQuality}
          disabled={videoPipeline !== null}
        />

        {videoPipeline && (
          <VideoUploadProgressBar
            status={videoPipeline}
            onCancel={() => videoAbortRef.current?.abort()}
          />
        )}

        {videoStatusMsg && (
          <p
            className={`text-xs font-semibold rounded-lg border px-3 py-1.5 ${
              videoStatusMsg.kind === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {videoStatusMsg.text}
          </p>
        )}

        {showAddYt && (
          <div className="rounded-xl bg-white border border-[#DDD6C7] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-navy-900">Attach YouTube Video</span>
              <button
                type="button"
                onClick={() => setShowAddYt(false)}
                className="p-0.5 text-ink-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={ytTitle}
              onChange={(e) => setYtTitle(e.target.value)}
              placeholder="Video title (e.g. Weekend Aerial Tour)"
              className="w-full px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs"
            />
            <input
              type="url"
              value={ytInputUrl}
              onChange={(e) => setYtInputUrl(e.target.value)}
              placeholder="Paste youtube.com/watch?v=... or youtu.be/..."
              className="w-full px-3 py-1.5 rounded-lg border border-[#DDD6C7] text-xs font-mono"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8A6112] cursor-pointer">
                <input
                  type="checkbox"
                  checked={ytFeature}
                  onChange={(e) => setYtFeature(e.target.checked)}
                  className="accent-[#B88424]"
                />
                <span>⭐ Feature in Featured Videos</span>
              </label>
              <button
                type="button"
                onClick={handleAddYouTubeVideo}
                className="px-3 py-1.5 rounded-lg bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
              >
                Attach Video
              </button>
            </div>
          </div>
        )}

        {videos.length > 0 && (
          <div className="space-y-2">
            {videos.map((vid, idx) => (
              <div
                key={vid.id}
                className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-2.5 rounded-xl bg-white border border-[#E5DFD3]"
              >
                <div className="w-20 h-12 rounded-lg overflow-hidden bg-navy-900 shrink-0 flex items-center justify-center">
                  {vid.thumbnailUrl ? (
                    <img
                      src={vid.thumbnailUrl}
                      alt={vid.title.en}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Film className="w-5 h-5 text-gold-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="text"
                    value={vid.title.en}
                    onChange={(e) => {
                      const val = e.target.value;
                      const copy = [...videos];
                      copy[idx] = { ...vid, title: { en: val, fil: vid.title.fil || val } };
                      onChangeVideos(copy);
                    }}
                    placeholder="Video title"
                    className="w-full px-2 py-1 rounded-lg border border-[#E5DFD3] text-xs font-semibold"
                  />
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-500">
                    <span className="uppercase font-mono font-bold">
                      {vid.sourceType} · {vid.durationLabel}
                    </span>
                    <label className="inline-flex items-center gap-1 font-bold text-[#8A6112] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(vid.featured)}
                        onChange={(e) => {
                          const copy = [...videos];
                          copy[idx] = { ...vid, featured: e.target.checked };
                          onChangeVideos(copy);
                          void triggerAutoSave({ videos: copy });
                        }}
                        className="accent-[#B88424]"
                      />
                      <Star className={`w-3 h-3 ${vid.featured ? 'fill-current' : ''}`} />
                      <span>Feature in Videos Hub</span>
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onChangeVideos(videos.filter((_, i) => i !== idx))}
                  className="p-1.5 rounded-lg border border-red-200 text-red-600 self-end sm:self-center cursor-pointer"
                  aria-label="Remove video"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
