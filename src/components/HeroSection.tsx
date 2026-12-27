import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Pause,
  Play,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCms } from '@/context/CmsContext';
import { PrideStatIconGlyph } from '@/components/PrideStatIcon';

interface HeroSectionProps {
  onOpenFilm: () => void;
  filmOpen: boolean;
}

export function HeroSection({ onOpenFilm, filmOpen }: HeroSectionProps) {
  const { t, localize } = useLanguage();
  const { state } = useCms();
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();

  const { heroText, heroVideo, prideStats, sectionVisibility } = state.settings;
  const mediaMode = heroVideo.mediaMode ?? 'video';
  const showWatchFilmButton = heroVideo.showWatchFilmButton !== false;
  const stickyBg = Boolean(heroVideo.stickyBackgroundOnScroll);
  const slides = heroVideo.heroSlides ?? [];
  const slideDurationMs = Math.max(2, heroVideo.slideshowDurationSeconds ?? 5) * 1000;
  const useKenBurns = (heroVideo.slideshowTransition ?? 'crossfade') === 'ken-burns';

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [query, setQuery] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const isPlayingRef = useRef(true);
  isPlayingRef.current = isPlaying;
  const [isMuted, setIsMuted] = useState(!heroVideo.defaultSoundEnabled);
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideshowPaused, setSlideshowPaused] = useState(false);

  // Sync muted preference when Admin updates `defaultSoundEnabled` live
  useEffect(() => {
    const nextMuted = !heroVideo.defaultSoundEnabled;
    setIsMuted(nextMuted);
    if (videoRef.current) videoRef.current.muted = nextMuted;
  }, [heroVideo.defaultSoundEnabled]);

  // Keep slide index within bounds when slides change
  useEffect(() => {
    if (slideIndex >= slides.length && slides.length > 0) {
      setSlideIndex(0);
    }
  }, [slides.length, slideIndex]);

  // Slideshow auto-advance interval
  useEffect(() => {
    if (mediaMode !== 'slideshow' || slides.length <= 1 || slideshowPaused || prefersReducedMotion) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, slideDurationMs);
    return () => window.clearInterval(timer);
  }, [mediaMode, slides.length, slideDurationMs, slideshowPaused, prefersReducedMotion]);

  // Attach HLS or MP4 video stream when in Video mode
  useEffect(() => {
    if (mediaMode !== 'video' || prefersReducedMotion) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    const startAt = heroVideo.useFullVideo ? 0 : Math.max(0, heroVideo.trimStartSeconds);
    const endAt = heroVideo.useFullVideo ? 0 : Math.max(startAt + 2, heroVideo.trimEndSeconds);

    const tryAutoplay = () => {
      videoEl.muted = !heroVideo.defaultSoundEnabled;
      videoEl.play().catch(() => {
        videoEl.muted = true;
        setIsMuted(true);
        videoEl.play().catch(() => {});
      });
    };

    const handleTimeUpdate = () => {
      if (!heroVideo.useFullVideo && endAt > startAt && videoEl.currentTime >= endAt) {
        videoEl.currentTime = startAt;
        if (videoEl.paused && isPlayingRef.current) videoEl.play().catch(() => {});
      }
    };

    const handleLoadedMeta = () => {
      if (!heroVideo.useFullVideo && startAt > 0) videoEl.currentTime = startAt;
      tryAutoplay();
    };

    videoEl.addEventListener('timeupdate', handleTimeUpdate);

    let destroyed = false;
    let hlsInstance: { destroy: () => void } | null = null;
    const isHls =
      heroVideo.sourceType === 'hls' || heroVideo.sourceUrl.toLowerCase().endsWith('.m3u8');

    if (!isHls) {
      videoEl.src = heroVideo.sourceUrl;
      videoEl.addEventListener('loadedmetadata', handleLoadedMeta, { once: true });
    } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = heroVideo.sourceUrl;
      videoEl.addEventListener('loadedmetadata', handleLoadedMeta, { once: true });
    } else {
      import('hls.js').then(({ default: Hls }) => {
        if (destroyed || !Hls.isSupported()) return;
        const hls = new Hls({
          enableWorker: true,
          maxBufferLength: 30,
          startPosition: !heroVideo.useFullVideo && startAt > 0 ? startAt : -1,
        });
        hlsInstance = hls;
        hls.loadSource(heroVideo.sourceUrl);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (destroyed) return;
          if (!heroVideo.useFullVideo && startAt > 0 && videoEl.currentTime < startAt - 2) {
            videoEl.currentTime = startAt;
          }
          tryAutoplay();
        });
      });
    }

    return () => {
      destroyed = true;
      videoEl.removeEventListener('timeupdate', handleTimeUpdate);
      videoEl.removeEventListener('loadedmetadata', handleLoadedMeta);
      if (hlsInstance) hlsInstance.destroy();
    };
  }, [
    mediaMode,
    prefersReducedMotion,
    heroVideo.sourceUrl,
    heroVideo.sourceType,
    heroVideo.useFullVideo,
    heroVideo.trimStartSeconds,
    heroVideo.trimEndSeconds,
    heroVideo.defaultSoundEnabled,
  ]);

  useEffect(() => {
    if (filmOpen && !isMuted) {
      setIsMuted(true);
      if (videoRef.current) videoRef.current.muted = true;
    }
  }, [filmOpen, isMuted]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/destinations?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/destinations');
    }
  };

  const toggleAmbientVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleAudio = () => {
    const vid = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (vid) {
      vid.muted = nextMuted;
      if (!nextMuted && vid.paused) {
        vid.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  const activeSlide = slides[slideIndex] ?? slides[0];
  const staticHeroImage = heroVideo.singleImageUrl || heroVideo.posterUrl;

  return (
    <section
      className={`relative ${
        stickyBg ? 'hero-ambient-transparent bg-transparent' : 'bg-[var(--theme-surface-bg)]'
      }`}
    >
      {/* When Sticky Background is ON, mount ONE fixed GPU background layer behind the entire homepage */}
      {stickyBg && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[var(--theme-navy-dark)]"
        >
          {mediaMode === 'slideshow' && slides.length > 0 ? (
            <AnimatePresence mode="sync">
              <motion.img
                key={activeSlide.id}
                src={activeSlide.imageUrl}
                alt=""
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : useKenBurns
                    ? { opacity: 0, scale: 1.04 }
                    : { opacity: 0 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : useKenBurns
                    ? { opacity: 1, scale: 1.12 }
                    : { opacity: 1 }
                }
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 1.1 },
                  scale: { duration: slideDurationMs / 1000 + 1.1, ease: 'linear' },
                }}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            </AnimatePresence>
          ) : mediaMode === 'image' ? (
            <img
              src={staticHeroImage}
              alt=""
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <video
              ref={videoRef}
              poster={heroVideo.posterUrl}
              autoPlay
              muted={isMuted}
              loop={heroVideo.useFullVideo}
              playsInline
              className="w-full h-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-[var(--theme-navy-dark)]/28" />
        </div>
      )}

      <div
        className={`relative min-h-[100svh] sm:min-h-[90vh] flex flex-col justify-end overflow-hidden text-white ${
          stickyBg ? 'z-10 bg-transparent' : 'bg-[var(--theme-navy-dark)]'
        }`}
      >
        {/* Standard Hero Background Layer (only when Sticky Background is OFF) */}
        <div className="absolute inset-0 z-0">
          {!stickyBg &&
            (mediaMode === 'slideshow' && slides.length > 0 ? (
            <AnimatePresence mode="sync">
              <motion.img
                key={activeSlide.id}
                src={activeSlide.imageUrl}
                alt={activeSlide.caption || 'Angat, Bulacan'}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : useKenBurns
                    ? { opacity: 0, scale: 1.08 }
                    : { opacity: 0 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : useKenBurns
                    ? { opacity: 1, scale: 1.0 }
                    : { opacity: 1 }
                }
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                transition={{
                  opacity: { duration: 0.9, ease: 'easeInOut' },
                  scale: { duration: slideDurationMs / 1000 + 1, ease: 'easeOut' },
                }}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            </AnimatePresence>
          ) : mediaMode === 'image' || prefersReducedMotion ? (
            <motion.img
              src={mediaMode === 'image' ? staticHeroImage : heroVideo.posterUrl}
              alt="Angat, Bulacan"
              initial={prefersReducedMotion ? false : { scale: 1.04 }}
              animate={prefersReducedMotion ? undefined : { scale: 1 }}
              transition={{ duration: 10, ease: 'easeOut' }}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <video
              ref={videoRef}
              poster={heroVideo.posterUrl}
              autoPlay
              muted={isMuted}
              loop={heroVideo.useFullVideo}
              playsInline
              className="w-full h-full object-cover object-center"
            />
          ))}

          <div className="absolute inset-0 bg-gradient-to-t from-[var(--theme-navy-dark)]/92 via-[var(--theme-navy-dark)]/25 to-[var(--theme-navy-dark)]/22" />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--theme-navy-dark)]/76 via-[var(--theme-navy-dark)]/18 to-transparent" />
        </div>

        {/* Top-Right Media Controls (Compact circular icon on mobile, labeled pill on desktop) */}
        {!prefersReducedMotion && mediaMode === 'video' && (
          <div className="flex items-center gap-2 absolute top-15 sm:top-24 right-3.5 sm:right-8 z-20">
            {heroVideo.showAudioToggle && (
              <button
                type="button"
                onClick={toggleAudio}
                aria-pressed={!isMuted}
                aria-label={isMuted ? t.hero.unmuteVideo : t.hero.muteVideo}
                className={`inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full backdrop-blur-md border text-[11px] font-bold transition-all cursor-pointer shadow-md ${
                  isMuted
                    ? 'bg-[var(--theme-navy-dark)]/70 hover:bg-[var(--theme-navy-dark)]/85 text-white/95 border-white/25'
                    : 'bg-[var(--theme-accent-gold)] hover:bg-[var(--theme-accent-gold-light)] text-[var(--theme-navy-dark)] border-[var(--theme-accent-gold)]'
                }`}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                ) : (
                  <Volume2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                )}
                <span className="hidden sm:inline">{isMuted ? t.hero.soundOff : t.hero.soundOn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleAmbientVideo}
              aria-label={isPlaying ? t.hero.pauseVideo : t.hero.playVideo}
              className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--theme-navy-dark)]/65 hover:bg-[var(--theme-navy-dark)]/85 backdrop-blur-md border border-white/25 text-white/90 transition-colors cursor-pointer shadow-md"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
          </div>
        )}

        {/* Slideshow Dots + Pause Control */}
        {mediaMode === 'slideshow' && slides.length > 1 && (
          <div className="flex items-center gap-2 absolute top-22 sm:top-24 right-3.5 sm:right-8 z-20">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--theme-navy-dark)]/65 backdrop-blur-md border border-white/20">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIndex(i)}
                  aria-label={`Show slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === slideIndex
                      ? 'w-5 bg-[var(--theme-accent-gold)]'
                      : 'w-1.5 bg-white/45 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setSlideshowPaused((v) => !v)}
                aria-label={slideshowPaused ? 'Resume slideshow' : 'Pause slideshow'}
                className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--theme-navy-dark)]/65 hover:bg-[var(--theme-navy-dark)]/85 backdrop-blur-md border border-white/25 text-white/90 cursor-pointer shadow-md"
              >
                {slideshowPaused ? (
                  <Play className="w-3.5 h-3.5 ml-0.5" />
                ) : (
                  <Pause className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Left-Anchored Dynamic Editorial Hero Copy */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-32 pb-[calc(8.5rem+env(safe-area-inset-bottom))] sm:pb-14">
          <div className="max-w-2xl space-y-3 sm:space-y-5">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[var(--theme-navy-dark)]/75 backdrop-blur-xl border border-[var(--theme-accent-gold)]/40 shadow-lg max-w-[calc(100%-3rem)] sm:max-w-none"
            >
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--theme-accent-gold)] shrink-0" />
              <span className="text-[10.5px] sm:text-[13px] font-semibold tracking-wide text-[var(--theme-accent-gold-light)] truncate">
                {localize(heroText.badge)}
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06 }}
              className="font-editorial text-[2rem] sm:text-6xl xl:text-[4.5rem] font-semibold tracking-tight leading-[1.08] sm:leading-[1.03] text-white drop-shadow-[0_4px_24px_rgba(4,13,36,0.5)]"
            >
              <span className="block">{localize(heroText.titleLine1)}</span>
              <span
                className="block mt-1 italic font-medium bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, #FFF6D6, var(--theme-accent-gold-light), var(--theme-accent-gold))',
                }}
              >
                {localize(heroText.titleLine2)}
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14 }}
              className="text-sm sm:text-base lg:text-lg text-white/88 max-w-xl leading-relaxed"
            >
              {localize(heroText.subtitle)}
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22 }}
              className="pt-1 space-y-3 max-w-xl"
            >
              <form onSubmit={handleSearch}>
                <div className="flex items-center bg-white/95 backdrop-blur-xl rounded-full p-1 pl-3.5 sm:p-1.5 sm:pl-4 shadow-2xl border border-white/50 focus-within:ring-2 focus-within:ring-[var(--theme-accent-gold)]">
                  <Search className="w-4 h-4 text-[var(--theme-navy-primary)]/60 shrink-0" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={localize(heroText.searchPlaceholder)}
                    aria-label={localize(heroText.searchPlaceholder)}
                    className="w-full min-w-0 bg-transparent px-2.5 sm:px-3 py-2 text-sm text-[var(--theme-text-primary)] placeholder:text-[var(--theme-text-muted)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 sm:px-5 py-2 rounded-full bg-[var(--theme-navy-primary)] hover:opacity-92 text-white text-xs font-bold tracking-wide transition-colors shrink-0 cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  to="/destinations"
                  className="theme-btn-gold inline-flex items-center justify-center gap-1.5 sm:gap-2 h-11 sm:h-auto px-3.5 sm:px-6 sm:py-3.5 rounded-full font-bold text-xs sm:text-sm shadow-xl shadow-black/30 transition-all hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span className="sm:hidden">Explore</span>
                  <span className="hidden sm:inline">{localize(heroText.exploreBtn)}</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </Link>

                {showWatchFilmButton && (
                  <button
                    type="button"
                    onClick={onOpenFilm}
                    className="inline-flex items-center justify-center gap-2 sm:gap-2.5 h-11 sm:h-auto px-3.5 sm:px-5 sm:py-3.5 rounded-full bg-[var(--theme-navy-dark)]/72 hover:bg-[var(--theme-navy-dark)]/90 backdrop-blur-xl border border-white/25 text-white font-semibold text-xs sm:text-sm transition-all hover:-translate-y-0.5 cursor-pointer group whitespace-nowrap"
                  >
                    <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[var(--theme-accent-gold)] text-[var(--theme-navy-dark)] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current ml-0.5" />
                    </span>
                    <span className="sm:hidden">Watch Film</span>
                    <span className="hidden sm:inline">
                      {localize(heroText.watchFilmBtn)} · {heroVideo.durationLabel}
                    </span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Subtle Mobile-Only Scroll-to-Explore Cue (sits cleanly above bottom nav & beside cutouts) */}
        <button
          type="button"
          onClick={() => {
            document.getElementById('angat-glance')?.scrollIntoView({ behavior: 'smooth' });
          }}
          aria-label="Scroll down to explore"
          className="sm:hidden absolute bottom-[calc(4.25rem+env(safe-area-inset-bottom))] left-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--theme-navy-dark)]/55 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white/90 active:scale-95 transition-transform cursor-pointer"
        >
          <span>Scroll to explore</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[var(--theme-accent-gold)] ${
              prefersReducedMotion ? '' : 'animate-bounce'
            }`}
          />
        </button>
      </div>

      {/* Angat at a Glance Highlights Strip (Tactile 2×2 Cards on Mobile, Clean Divider Bar on Desktop) */}
      {sectionVisibility.prideStats && prideStats.length > 0 && (
        <div
          id="angat-glance"
          className={`relative z-10 border-b border-[#E5DFD3] scroll-mt-14 ${
            stickyBg ? 'ambient-frost-light' : 'bg-[var(--theme-card-bg)]'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
            <div
              className={`grid gap-2.5 sm:gap-3.5 lg:gap-0 ${
                prideStats.length === 1
                  ? 'grid-cols-1'
                  : prideStats.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : prideStats.length === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : prideStats.length === 4
                  ? 'grid-cols-2 lg:grid-cols-4'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
              } lg:divide-x lg:divide-[#E5DFD3]`}
            >
              {prideStats.map((stat, idx) => {
                const showIcon = Boolean(stat.icon && stat.icon !== 'none');
                const href = stat.linkUrl?.trim() || '';
                const isExternal = /^https?:\/\//i.test(href);
                const hasLink = Boolean(href);

                const content = (
                  <div className="flex items-start gap-2.5 sm:gap-3">
                    {showIcon && (
                      <span className="mt-0.5 inline-flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[var(--theme-accent-gold)]/16 border border-[var(--theme-accent-gold)]/35 text-[#A67418] group-hover:bg-[var(--theme-accent-gold)]/28 transition-colors">
                        <PrideStatIconGlyph icon={stat.icon} className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="font-editorial text-base sm:text-2xl xl:text-[1.65rem] font-bold text-[var(--theme-navy-primary)] leading-tight group-hover:text-[var(--theme-accent-blue)] transition-colors">
                          {stat.value}
                        </span>
                        {hasLink && (
                          <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#B88424] opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] sm:text-[13px] text-[var(--theme-text-muted)] mt-0.5 font-medium leading-snug">
                        {localize(stat.label)}
                      </p>
                    </div>
                  </div>
                );

                const itemClass = `group rounded-2xl p-3 lg:p-2 lg:mx-0 bg-[var(--theme-surface-bg)] lg:bg-transparent border border-[#E5DFD3] lg:border-0 transition-colors ${
                  hasLink ? 'hover:bg-[var(--theme-surface-bg)] cursor-pointer active:scale-[0.99]' : ''
                } ${idx > 0 ? 'lg:pl-6 xl:pl-8' : ''}`;

                if (hasLink && isExternal) {
                  return (
                    <a
                      key={stat.id ?? `${stat.value}-${idx}`}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={itemClass}
                    >
                      {content}
                    </a>
                  );
                }

                if (hasLink) {
                  return (
                    <Link key={stat.id ?? `${stat.value}-${idx}`} to={href} className={itemClass}>
                      {content}
                    </Link>
                  );
                }

                return (
                  <div key={stat.id ?? `${stat.value}-${idx}`} className={itemClass}>
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
