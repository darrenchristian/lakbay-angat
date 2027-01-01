import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Film, Play, Sparkles } from 'lucide-react';
import type { FeaturedVideo } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';

interface FilmShowcaseSectionProps {
  videos: FeaturedVideo[];
  onPlayVideo: (video: FeaturedVideo) => void;
  sectionNumber?: string;
}

const featuredFilmHighlights = [
  { label: 'Sta. Monica Parish (1683)', slug: 'sta-monica-parish-church' },
  { label: 'Angat River Valley', slug: 'angat-river' },
  { label: 'Pugpog Highlands', slug: 'pugpog-scenic-landscape' },
  { label: 'Casa Flordeliza (1888)', slug: 'casa-flordeliza-ancestral-house' },
  { label: 'Agri-Tourism Farms', slug: 'dragon-fruit-depot' },
];

export function FilmShowcaseSection({
  videos,
  onPlayVideo,
  sectionNumber = '03',
}: FilmShowcaseSectionProps) {
  const { t, localize } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  const flagshipVideo = videos.find((v) => v.featured) ?? videos[0];
  const allReelVideos = videos.filter((v) => v.id !== flagshipVideo?.id);
  const reelVideos = allReelVideos.slice(0, 6);

  if (!flagshipVideo) return null;

  return (
    <section className="cinema-velvet-bg text-white py-13 sm:py-24 relative overflow-hidden">
      <div className="h-px w-full gold-rule absolute top-0 inset-x-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
        {/* Flagship Official Film Centerpiece */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="flex items-center gap-3">
              <span className="font-editorial italic text-lg text-gold-400">{sectionNumber}</span>
              <span className="h-px w-7 bg-gold-400/50" />
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-400/15 border border-gold-400/40 text-gold-300 text-xs font-bold tracking-wider uppercase">
                <Film className="w-3.5 h-3.5" />
                <span>{t.sections.filmEyebrow}</span>
              </div>
            </div>

            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-white">
              {t.sections.filmTitle}
            </h2>

            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              {t.sections.filmDesc}
            </p>

            <div className="pt-1 flex flex-wrap gap-2">
              {featuredFilmHighlights.map((item) => (
                <Link
                  key={item.slug}
                  to={`/destinations/${item.slug}`}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 hover:bg-white/20 text-white/90 border border-white/15 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onPlayVideo(flagshipVideo)}
                className="inline-flex items-center gap-3 px-7 py-3.5 sm:py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-bold text-sm sm:text-base shadow-xl shadow-black/30 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.sections.filmCta}</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <button
              type="button"
              onClick={() => onPlayVideo(flagshipVideo)}
              aria-label={localize(flagshipVideo.title)}
              className="group relative block w-full aspect-video rounded-3xl overflow-hidden border-2 border-gold-400/45 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.75)] cursor-pointer text-left"
            >
              <img
                src={flagshipVideo.thumbnailUrl}
                alt={localize(flagshipVideo.title)}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/20 to-transparent" />

              <div className="absolute inset-0 flex items-center justify-center">
                <span className="relative flex items-center justify-center">
                  <span className="absolute w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-gold-400/30 animate-ping" />
                  <span className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-gold-400 group-hover:bg-gold-300 text-navy-950 flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110">
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                  </span>
                </span>
              </div>

              <div className="absolute bottom-4 inset-x-5 flex items-center justify-between text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-semibold text-gold-300">
                  <Sparkles className="w-4 h-4" />
                  <span>{localize(flagshipVideo.title)}</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white font-mono text-xs border border-white/15 shrink-0 ml-2">
                  {flagshipVideo.durationLabel}
                </span>
              </div>
            </button>
          </motion.div>
        </div>

        {/* Featured Video Reels Shelf (3-col Desktop / Swipeable Rail Mobile) */}
        {reelVideos.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
                {t.sections.videoShelfLabel}
              </h3>
              <span className="md:hidden text-[11px] text-white/60">{t.hero.swipeHint} →</span>
            </div>

            <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-2 md:pb-0">
              {reelVideos.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => onPlayVideo(vid)}
                  className="group snap-start shrink-0 w-[78vw] max-w-[310px] md:w-auto md:max-w-none flex flex-col rounded-2xl overflow-hidden bg-white/[0.06] hover:bg-white/[0.1] border border-white/12 hover:border-gold-400/55 transition-all text-left cursor-pointer"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black">
                    <img
                      src={vid.thumbnailUrl}
                      alt={localize(vid.title)}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-106"
                    />
                    <div className="absolute inset-0 bg-navy-950/30 group-hover:bg-navy-950/15 transition-colors flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-gold-400/95 text-navy-950 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/70 text-[10px] font-mono text-white">
                      {vid.durationLabel}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#56CCF2]">
                      {localize(vid.categoryLabel)}
                    </span>
                    <h4 className="font-editorial text-base font-semibold text-white group-hover:text-[#FCE08B] transition-colors line-clamp-1">
                      {localize(vid.title)}
                    </h4>
                    <p className="text-xs text-white/70 line-clamp-2 leading-relaxed">
                      {localize(vid.description)}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2 flex justify-center">
              <Link
                to="/videos"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-gold-400/45 text-gold-300 text-xs sm:text-sm font-bold transition-colors"
              >
                <span>Browse All Videos ({videos.length})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="h-px w-full gold-rule absolute bottom-0 inset-x-0" />
    </section>
  );
}
