import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import type {
  FeaturedBanner,
  FeaturedCarouselSettings,
  FeaturedVideo,
} from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';
import { useLightbox } from '@/context/LightboxContext';

type HighlightFilter = 'all' | 'destination' | 'announcement' | 'product' | 'media';

interface FeaturedBannersCarouselProps {
  banners: FeaturedBanner[];
  settings?: FeaturedCarouselSettings;
  onPlayVideo?: (video: FeaturedVideo) => void;
}

const FILTER_LABELS: Array<{ key: HighlightFilter; labelEn: string; labelFil: string }> = [
  { key: 'all', labelEn: 'All', labelFil: 'Lahat' },
  { key: 'destination', labelEn: 'Places', labelFil: 'Pook' },
  { key: 'announcement', labelEn: 'Events', labelFil: 'Abiso' },
  { key: 'product', labelEn: 'Products', labelFil: 'Produkto' },
  { key: 'media', labelEn: 'Media', labelFil: 'Media' },
];

function matchesFilter(banner: FeaturedBanner, filter: HighlightFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'media') {
    return (
      banner.sourceKind === 'video' ||
      banner.sourceKind === 'image' ||
      banner.sourceKind === 'custom' ||
      !banner.sourceKind
    );
  }
  return banner.sourceKind === filter;
}

export function FeaturedBannersCarousel({
  banners,
  settings,
  onPlayVideo,
}: FeaturedBannersCarouselProps) {
  const { t, language, localize } = useLanguage();
  const { openLightbox } = useLightbox();
  const prefersReducedMotion = useReducedMotion();

  const [filter, setFilter] = useState<HighlightFilter>('all');
  const [index, setIndex] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const autoSlideEnabled = settings?.autoSlide !== false;
  const intervalSeconds = Math.max(2, Math.min(30, settings?.intervalSeconds ?? 5));
  const intervalMs = intervalSeconds * 1000;

  const filterCounts = useMemo(() => {
    return {
      all: banners.length,
      destination: banners.filter((b) => matchesFilter(b, 'destination')).length,
      announcement: banners.filter((b) => matchesFilter(b, 'announcement')).length,
      product: banners.filter((b) => matchesFilter(b, 'product')).length,
      media: banners.filter((b) => matchesFilter(b, 'media')).length,
    };
  }, [banners]);

  const visibleBanners = useMemo(
    () => banners.filter((b) => matchesFilter(b, filter)),
    [banners, filter]
  );

  // Reset slide index safely when switching filter tabs or when item count shrinks
  useEffect(() => {
    setIndex(0);
  }, [filter]);

  useEffect(() => {
    if (index >= visibleBanners.length && visibleBanners.length > 0) {
      setIndex(0);
    }
  }, [visibleBanners.length, index]);

  const isPaused = prefersReducedMotion || !autoSlideEnabled || hoverPaused || userPaused;

  useEffect(() => {
    if (isPaused || visibleBanners.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % visibleBanners.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPaused, visibleBanners.length, intervalMs]);

  if (!banners.length) return null;
  const active = visibleBanners[index] ?? visibleBanners[0];
  if (!active) return null;

  const prev = () => setIndex((i) => (i - 1 + visibleBanners.length) % visibleBanners.length);
  const next = () => setIndex((i) => (i + 1) % visibleBanners.length);

  const isExternal = /^https?:\/\//i.test(active.ctaTo || '');
  const ctaClass =
    'inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 text-xs sm:text-sm font-bold shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer';

  return (
    <section
      className="py-8 sm:py-14 bg-ivory-50"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      aria-label={t.sections.bannersEyebrow}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row + Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5 sm:mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B88424] shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#B88424]">
              {t.sections.bannersEyebrow}
            </span>
          </div>

          {visibleBanners.length > 1 && (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 self-end sm:self-auto">
              <span className="px-2.5 py-1 rounded-full bg-white border border-[#E5DFD3] text-[11px] font-mono font-bold text-navy-900">
                {String(index + 1).padStart(2, '0')} /{' '}
                {String(visibleBanners.length).padStart(2, '0')}
              </span>

              {autoSlideEnabled && !prefersReducedMotion && (
                <button
                  type="button"
                  onClick={() => setUserPaused((v) => !v)}
                  aria-label={userPaused ? 'Resume auto-slide' : 'Pause auto-slide'}
                  title={userPaused ? 'Resume auto-slide' : `Pause auto-slide (${intervalSeconds}s)`}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-navy-900 text-navy-900 hover:text-gold-300 border border-[#E5DFD3] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                >
                  {userPaused ? (
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={prev}
                aria-label="Previous highlight"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-navy-900 text-navy-900 hover:text-gold-300 border border-[#E5DFD3] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next highlight"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-navy-900 text-navy-900 hover:text-gold-300 border border-[#E5DFD3] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Subtle Filter Pills (only render categories that have featured items) */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-2 mb-3">
          {FILTER_LABELS.map((item) => {
            const count = filterCounts[item.key];
            if (item.key !== 'all' && count === 0) return null;
            const selected = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all shrink-0 cursor-pointer border ${
                  selected
                    ? 'bg-navy-900 text-gold-300 border-navy-900 shadow-xs'
                    : 'bg-white text-ink-600 border-[#E5DFD3] hover:border-navy-900/35'
                }`}
              >
                <span>{language === 'fil' ? item.labelFil : item.labelEn}</span>
                <span
                  className={`text-[10px] font-mono ${
                    selected ? 'text-gold-300/80' : 'text-ink-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Editorial Spotlight Banner */}
        <div
          className="relative rounded-3xl overflow-hidden bg-navy-950 border border-[#E5DFD3] shadow-[0_20px_50px_-18px_rgba(4,13,36,0.35)] min-h-[260px] sm:min-h-[370px]"
          onTouchStart={(e) => {
            setHoverPaused(true);
            setTouchStartX(e.touches[0]?.clientX ?? null);
          }}
          onTouchEnd={(e) => {
            if (touchStartX !== null && visibleBanners.length > 1) {
              const delta = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
              if (delta > 45) prev();
              if (delta < -45) next();
            }
            setTouchStartX(null);
            setHoverPaused(false);
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${filter}-${active.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0.25, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0.2 }}
              transition={{ duration: 0.4 }}
              className="relative min-h-[260px] sm:min-h-[370px] flex items-end p-5 sm:p-10 lg:p-12"
            >
              <img
                src={active.imageUrl}
                alt={localize(active.title)}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-950/60 to-navy-950/18" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/88 via-navy-950/25 to-transparent" />

              <div className="relative z-10 max-w-2xl space-y-2.5 sm:space-y-4">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white border border-white/20 shadow-sm"
                  style={{ backgroundColor: `${active.accentHex}E6` }}
                >
                  {localize(active.badge)}
                </span>

                <h2 className="font-editorial text-2xl sm:text-4xl lg:text-[2.65rem] font-semibold text-white leading-[1.12]">
                  {localize(active.title)}
                </h2>

                <p className="text-xs sm:text-base text-white/85 leading-relaxed max-w-xl line-clamp-2 sm:line-clamp-3">
                  {localize(active.subtitle)}
                </p>

                <div className="pt-1">
                  {active.sourceKind === 'video' && active.video ? (
                    <button
                      type="button"
                      onClick={() => onPlayVideo?.(active.video!)}
                      className={ctaClass}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{localize(active.ctaLabel)}</span>
                    </button>
                  ) : active.sourceKind === 'image' && active.photo ? (
                    <button
                      type="button"
                      onClick={() => openLightbox([active.photo!], 0)}
                      className={ctaClass}
                    >
                      <Expand className="w-4 h-4" />
                      <span>{localize(active.ctaLabel)}</span>
                    </button>
                  ) : isExternal ? (
                    <a
                      href={active.ctaTo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={ctaClass}
                    >
                      <span>{localize(active.ctaLabel)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <Link to={active.ctaTo} className={ctaClass}>
                      <span>{localize(active.ctaLabel)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Subtle Auto-Slide Progress Bar */}
          {autoSlideEnabled && !isPaused && visibleBanners.length > 1 && (
            <motion.div
              key={`progress-${filter}-${active.id}-${intervalMs}`}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: intervalSeconds, ease: 'linear' }}
              className="origin-left absolute bottom-0 inset-x-0 h-[3px] bg-gold-400/90 z-20"
            />
          )}

          {/* Pagination Dots — Desktop only when <= 8 slides */}
          {visibleBanners.length > 1 && visibleBanners.length <= 8 && (
            <div className="hidden sm:flex absolute bottom-5 right-6 z-20 items-center gap-1.5">
              {visibleBanners.map((b, i) => {
                const isCurrent = i === index;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show highlight ${i + 1}: ${localize(b.title)}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      isCurrent ? 'w-7 bg-gold-400' : 'w-2 bg-white/45 hover:bg-white/80'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
