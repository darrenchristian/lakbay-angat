import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, Play, X } from 'lucide-react';
import type { FeaturedVideo } from '@/types/tourism';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';

interface VideoTheaterModalProps {
  activeVideo: FeaturedVideo | null;
  videos: FeaturedVideo[];
  onSelectVideo: (video: FeaturedVideo) => void;
  onClose: () => void;
}

export function VideoTheaterModal({
  activeVideo,
  videos,
  onSelectVideo,
  onClose,
}: VideoTheaterModalProps) {
  const { localize } = useLanguage();
  const { state } = useCms();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isOpen = activeVideo !== null;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!activeVideo || activeVideo.sourceType === 'youtube') return;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const startAt = activeVideo.startSeconds ?? 0;

    if (activeVideo.sourceType === 'mp4') {
      videoEl.src = activeVideo.sourceUrl;
      videoEl.addEventListener(
        'loadedmetadata',
        () => {
          if (startAt > 0) videoEl.currentTime = startAt;
          videoEl.play().catch(() => {});
        },
        { once: true }
      );
      return;
    }

    // HLS streaming with optional chapter timestamp seeking
    let destroyed = false;
    let hlsInstance: { destroy: () => void } | null = null;

    if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = activeVideo.sourceUrl;
      videoEl.addEventListener(
        'loadedmetadata',
        () => {
          if (destroyed) return;
          if (startAt > 0) videoEl.currentTime = startAt;
          videoEl.play().catch(() => {});
        },
        { once: true }
      );
    } else {
      import('hls.js').then(({ default: Hls }) => {
        if (destroyed || !Hls.isSupported()) return;
        const hls = new Hls({
          enableWorker: true,
          maxBufferLength: 30,
          startPosition: startAt > 0 ? startAt : -1,
        });
        hlsInstance = hls;
        hls.loadSource(activeVideo.sourceUrl);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (destroyed) return;
          if (startAt > 0 && videoEl.currentTime < startAt - 2) {
            videoEl.currentTime = startAt;
          }
          videoEl.play().catch(() => {});
        });
      });
    }

    return () => {
      destroyed = true;
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [activeVideo]);

  return (
    <AnimatePresence>
      {activeVideo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/95 backdrop-blur-xl p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={localize(activeVideo.title)}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-2xl sm:rounded-3xl overflow-hidden bg-navy-950 border border-gold-400/40 shadow-2xl max-h-[94vh] flex flex-col"
          >
            {/* Top Cinema Bar */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-navy-900 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={state.settings.logos.angatSeal}
                  alt="Bayan ng Angat Seal"
                  className="w-9 h-9 object-contain shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
                />
                <div className="truncate">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gold-300">
                    {localize(activeVideo.categoryLabel)} · {activeVideo.durationLabel}
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-white truncate">
                    {localize(activeVideo.title)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close film theater"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Widescreen Player */}
            <div className="relative aspect-video bg-black shrink-0">
              {activeVideo.sourceType === 'youtube' ? (
                <iframe
                  src={activeVideo.sourceUrl}
                  title={localize(activeVideo.title)}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <video
                  key={activeVideo.id}
                  ref={videoRef}
                  poster={activeVideo.thumbnailUrl}
                  controls
                  playsInline
                  className="w-full h-full object-contain bg-black"
                >
                  Your browser does not support HTML5 video playback.
                </video>
              )}
            </div>

            {/* Compact Multi-Video Switcher Shelf */}
            {videos.length > 1 && (
              <div className="px-4 sm:px-5 py-3 bg-[#06112B] border-t border-white/10 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-2.5">
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/55 pr-1 shrink-0">
                    <Film className="w-3.5 h-3.5 text-[#F5C431]" />
                    <span>Up Next</span>
                  </span>
                  {videos.map((vid) => {
                    const isCurrent = vid.id === activeVideo.id;
                    return (
                      <button
                        key={vid.id}
                        type="button"
                        onClick={() => onSelectVideo(vid)}
                        className={`flex items-center gap-2.5 p-1.5 pr-3 rounded-xl border transition-all shrink-0 cursor-pointer text-left ${
                          isCurrent
                            ? 'bg-[#F5C431]/18 border-[#F5C431] text-white'
                            : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80'
                        }`}
                      >
                        <div className="relative w-14 h-9 rounded-lg overflow-hidden bg-black shrink-0">
                          <img
                            src={vid.thumbnailUrl}
                            alt={localize(vid.title)}
                            className="w-full h-full object-cover"
                          />
                          {isCurrent && (
                            <span className="absolute inset-0 bg-[#040D24]/45 flex items-center justify-center">
                              <Play className="w-3 h-3 fill-[#F5C431] text-[#F5C431]" />
                            </span>
                          )}
                        </div>
                        <div className="max-w-[160px]">
                          <p className="text-[11px] font-semibold leading-tight truncate">
                            {localize(vid.title)}
                          </p>
                          <p className="text-[10px] text-[#FCE08B]/80">{vid.durationLabel}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
