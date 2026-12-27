import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { FeaturedBanner } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';

interface FeaturedBannersCarouselProps {
  banners: FeaturedBanner[];
}

export function FeaturedBannersCarousel({ banners }: FeaturedBannersCarouselProps) {
  const { t, localize } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || paused || banners.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % banners.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, paused, banners.length]);

  if (!banners.length) return null;
  const active = banners[index] ?? banners[0];

  const prev = () => setIndex((i) => (i - 1 + banners.length) % banners.length);
  const next = () => setIndex((i) => (i + 1) % banners.length);

  return (
    <section
      className="py-8 sm:py-14 bg-ivory-50"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label={t.sections.bannersEyebrow}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B88424] shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#B88424]">
              {t.sections.bannersEyebrow}
            </span>
          </div>

          {banners.length > 1 && (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-full bg-white border border-[#E5DFD3] text-[11px] font-mono font-bold text-navy-900">
                {String(index + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous banner"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-navy-900 text-navy-900 hover:text-gold-300 border border-[#E5DFD3] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next banner"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white hover:bg-navy-900 text-navy-900 hover:text-gold-300 border border-[#E5DFD3] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div
          className="relative rounded-3xl overflow-hidden bg-navy-950 border border-[#E5DFD3] shadow-[0_20px_50px_-18px_rgba(4,13,36,0.35)] min-h-[250px] sm:min-h-[360px]"
          onTouchStart={(e) => {
            setPaused(true);
            setTouchStartX(e.touches[0]?.clientX ?? null);
          }}
          onTouchEnd={(e) => {
            if (touchStartX !== null && banners.length > 1) {
              const delta = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
              if (delta > 45) prev();
              if (delta < -45) next();
            }
            setTouchStartX(null);
            setPaused(false);
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={prefersReducedMotion ? false : { opacity: 0.25, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0.2 }}
              transition={{ duration: 0.4 }}
              className="relative min-h-[250px] sm:min-h-[360px] flex items-end p-5 sm:p-10 lg:p-12"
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

                <p className="text-xs sm:text-base text-white/85 leading-relaxed max-w-xl line-clamp-2 sm:line-clamp-none">
                  {localize(active.subtitle)}
                </p>

                <div className="pt-1">
                  <Link
                    to={active.ctaTo}
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 text-xs sm:text-sm font-bold shadow-lg transition-all hover:-translate-y-0.5"
                  >
                    <span>{localize(active.ctaLabel)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Pagination Dots — Desktop only when <= 6 slides (counter pill handles mobile & larger sets cleanly) */}
          {banners.length > 1 && banners.length <= 6 && (
            <div className="hidden sm:flex absolute bottom-5 right-6 z-20 items-center gap-1.5">
              {banners.map((b, i) => {
                const isCurrent = i === index;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Show banner ${i + 1}: ${localize(b.title)}`}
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
