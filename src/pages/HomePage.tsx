import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock, Compass, Map as MapIcon, Users } from 'lucide-react';
import { HeroSection } from '@/components/HeroSection';
import { HomepageSectionShell } from '@/components/HomepageSectionShell';
import { FeaturedBannersCarousel } from '@/components/FeaturedBannersCarousel';
import { AnnouncementsSection } from '@/components/AnnouncementsSection';
import { LocalProductsSection } from '@/components/LocalProductsSection';
import { CategoryBento } from '@/components/CategoryBento';
import { DestinationCard } from '@/components/DestinationCard';
import { FilmShowcaseSection } from '@/components/FilmShowcaseSection';
import { FeaturedImagesGallery } from '@/components/FeaturedImagesGallery';
import { LeadershipShowcase } from '@/components/LeadershipShowcase';
import { HeritageTimeline } from '@/components/HeritageTimeline';
import { AngatMap } from '@/components/AngatMap';
import { useCms } from '@/context/CmsContext';
import { tourismRepository } from '@/services/tourismRepository';
import { normalizeHomepageSections } from '@/services/cmsStorage';
import { useLanguage } from '@/context/LanguageContext';
import type { CategorySlug, FeaturedVideo, HomepageSectionKey } from '@/types/tourism';

const HOMEPAGE_DESTINATIONS_LIMIT = 9;

const NUMBERED_SECTION_KEYS = new Set<HomepageSectionKey>([
  'pillars',
  'destinationsDirectory',
  'featuredVideos',
  'featuredImages',
  'leadershipSection',
  'heritageTimeline',
  'interactiveMap',
]);

interface HomePageProps {
  onOpenFilm: () => void;
  onPlayVideo: (video: FeaturedVideo) => void;
  filmOpen: boolean;
}

export function HomePage({ onOpenFilm, onPlayVideo, filmOpen }: HomePageProps) {
  const { t, localize } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<CategorySlug | 'all'>('all');

  const {
    state,
    categories,
    publishedDestinations,
    publishedAnnouncements,
    publishedProducts,
    unifiedFeaturedBanners,
    publishedVideos,
    publishedImages,
    getCategoryCounts,
  } = useCms();

  const visibility = state.settings.sectionVisibility;
  const sectionsConfig = useMemo(
    () => normalizeHomepageSections(state.settings.homepageSections),
    [state.settings.homepageSections]
  );

  // Dynamically assign sequential 01, 02, 03... strictly matching live sorted visible order
  const sectionNumbers = useMemo(() => {
    const map: Partial<Record<HomepageSectionKey, string>> = {};
    let n = 1;
    for (const key of sectionsConfig.order) {
      if (!NUMBERED_SECTION_KEYS.has(key)) continue;
      if (!visibility[key]) continue;
      map[key] = String(n).padStart(2, '0');
      n += 1;
    }
    return map;
  }, [sectionsConfig.order, visibility]);
  const stickyAmbientBg = Boolean(state.settings.heroVideo.stickyBackgroundOnScroll);
  const ambientFrostPct = state.settings.heroVideo.scrollBackgroundOpacity ?? 74;
  const counts = getCategoryCounts();
  const heritageSection = state.settings.heritageSection;
  const itinerariesSection = state.settings.itinerariesSection;
  const planVisitSection = state.settings.planVisitSection;
  const itineraries = itinerariesSection?.itineraries ?? tourismRepository.getItineraries();
  const milestones = heritageSection?.milestones ?? tourismRepository.getHeritageMilestones();

  const categoryMap = useMemo(
    () => new Map(categories.map((cat) => [cat.slug, cat])),
    [categories]
  );

  const filteredDestinations = useMemo(() => {
    if (activeCategory === 'all') return publishedDestinations;
    return publishedDestinations.filter((d) => d.categorySlug === activeCategory);
  }, [activeCategory, publishedDestinations]);

  const previewDestinations = filteredDestinations.slice(0, HOMEPAGE_DESTINATIONS_LIMIT);
  const remainingDestinationsCount = Math.max(
    0,
    filteredDestinations.length - HOMEPAGE_DESTINATIONS_LIMIT
  );
  const fullDirectoryUrl =
    activeCategory === 'all'
      ? '/destinations'
      : `/destinations?category=${encodeURIComponent(activeCategory)}`;

  const renderSection = (key: HomepageSectionKey): ReactNode => {
    if (!visibility[key]) return null;

    switch (key) {
      case 'featuredBanners':
        return (
          <FeaturedBannersCarousel
            banners={unifiedFeaturedBanners}
            settings={state.settings.featuredCarousel}
            onPlayVideo={onPlayVideo}
          />
        );

      case 'announcements':
        return (
          <AnnouncementsSection announcements={publishedAnnouncements} onPlayVideo={onPlayVideo} />
        );

      case 'localProducts':
        return <LocalProductsSection products={publishedProducts} onPlayVideo={onPlayVideo} />;

      case 'pillars':
        return (
          <CategoryBento
            categories={categories}
            counts={counts}
            sectionNumber={sectionNumbers.pillars}
          />
        );

      case 'destinationsDirectory':
        return (
          <section className="py-12 sm:py-22 bg-[var(--theme-card-bg)] border-t border-[#E7E2D8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-editorial italic text-lg text-[#B88424]">
                      {sectionNumbers.destinationsDirectory ?? '02'}
                    </span>
                    <span className="h-px w-8 bg-[#B88424]/50" />
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B88424]">
                      {t.sections.featuredEyebrow}
                    </p>
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-navy-900">
                    {t.sections.featuredTitle}
                  </h2>
                  <p className="mt-3 text-base text-[#33415C] leading-relaxed">
                    {t.sections.featuredDesc}
                  </p>
                </div>

                <Link
                  to={fullDirectoryUrl}
                  className="inline-flex items-center gap-2 text-sm font-bold text-navy-900 hover:text-azure-600 shrink-0"
                >
                  <span>{t.sections.viewAllDestinations}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Interactive Category Filter Chips */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                    activeCategory === 'all'
                      ? 'bg-navy-900 text-gold-300 shadow-md'
                      : 'bg-ivory-50 text-[#33415C] hover:bg-ivory-100 border border-[#E7E2D8]'
                  }`}
                >
                  {t.sections.allCategories} ({publishedDestinations.length})
                </button>

                {categories.map((cat) => {
                  const isSelected = activeCategory === cat.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setActiveCategory(cat.slug)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                        isSelected
                          ? 'text-white shadow-md'
                          : 'bg-ivory-50 text-[#33415C] hover:bg-ivory-100 border border-[#E7E2D8]'
                      }`}
                      style={isSelected ? { backgroundColor: cat.accentHex } : undefined}
                    >
                      {localize(cat.shortName)} ({counts[cat.slug]})
                    </button>
                  );
                })}
              </div>

              {/* Cards Grid (capped at 9 on homepage) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {previewDestinations.map((dest, idx) => (
                  <motion.div
                    key={dest.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
                    className="flex"
                  >
                    <DestinationCard
                      destination={dest}
                      category={categoryMap.get(dest.categorySlug)}
                    />
                  </motion.div>
                ))}
              </div>

              {/* Show More -> Full Destinations Directory */}
              <div className="mt-9 flex justify-center">
                <Link
                  to={fullDirectoryUrl}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-navy-900 hover:opacity-92 text-gold-300 text-xs sm:text-sm font-bold shadow-lg transition-all hover:-translate-y-0.5"
                >
                  <span>
                    {remainingDestinationsCount > 0
                      ? `Show More Destinations (${remainingDestinationsCount} more)`
                      : t.sections.viewAllDestinations}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        );

      case 'featuredVideos':
        return (
          <FilmShowcaseSection
            videos={publishedVideos}
            onPlayVideo={onPlayVideo}
            sectionNumber={sectionNumbers.featuredVideos}
          />
        );

      case 'featuredImages':
        return (
          <FeaturedImagesGallery
            images={publishedImages}
            categories={categories}
            sectionNumber={sectionNumbers.featuredImages}
          />
        );

      case 'leadershipSection':
        return <LeadershipShowcase sectionNumber={sectionNumbers.leadershipSection} />;

      case 'heritageTimeline':
        return (
          <HeritageTimeline
            milestones={milestones}
            eyebrow={heritageSection ? localize(heritageSection.eyebrow) : undefined}
            title={heritageSection ? localize(heritageSection.title) : undefined}
            description={heritageSection ? localize(heritageSection.description) : undefined}
            sectionNumber={sectionNumbers.heritageTimeline}
          />
        );

      case 'interactiveMap':
        return (
          <section className="py-12 sm:py-22 bg-ivory-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-editorial italic text-lg text-[#B88424]">
                      {sectionNumbers.interactiveMap ?? '07'}
                    </span>
                    <span className="h-px w-8 bg-[#B88424]/50" />
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B88424]">
                      {t.sections.mapEyebrow}
                    </p>
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-navy-900">
                    {t.sections.mapTitle}
                  </h2>
                  <p className="mt-2.5 text-base text-[#33415C]">{t.sections.mapDesc}</p>
                </div>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-navy-900 hover:opacity-92 text-white text-xs sm:text-sm font-bold transition-opacity shrink-0 self-start md:self-auto"
                >
                  <MapIcon className="w-4 h-4 text-gold-300" />
                  <span>{t.sections.openFullMap}</span>
                </Link>
              </div>

              <AngatMap
                destinations={publishedDestinations}
                products={publishedProducts}
                categories={categories}
                heightClass="h-[420px] sm:h-[500px]"
              />
            </div>
          </section>
        );

      case 'itineraries':
        return (
          <section className="py-12 sm:py-22 bg-[var(--theme-card-bg)] border-t border-[#E7E2D8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-12">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B88424] mb-2">
                    {itinerariesSection
                      ? localize(itinerariesSection.teaserEyebrow)
                      : t.sections.itinerariesEyebrow}
                  </p>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-navy-900">
                    {itinerariesSection
                      ? localize(itinerariesSection.teaserTitle)
                      : t.sections.itinerariesTitle}
                  </h2>
                  <p className="mt-2.5 text-base text-[#33415C]">
                    {itinerariesSection
                      ? localize(itinerariesSection.teaserDescription)
                      : t.sections.itinerariesDesc}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 lg:block">
                  <Link
                    to="/itineraries"
                    className="inline-flex items-center gap-2 text-sm font-bold text-navy-900 hover:text-azure-600 shrink-0"
                  >
                    <span>{t.sections.viewAllItineraries}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="lg:hidden text-[11px] font-medium text-ink-500 shrink-0">
                    {t.hero.swipeHint} →
                  </span>
                </div>
              </div>

              <div className="flex lg:grid lg:grid-cols-3 gap-4 lg:gap-6 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 pb-2 lg:pb-0">
                {itineraries.map((itin) => (
                  <Link
                    key={itin.id}
                    to="/itineraries"
                    className="snap-start shrink-0 w-[76vw] max-w-[275px] lg:w-auto lg:max-w-none group flex flex-col rounded-2xl sm:rounded-3xl overflow-hidden bg-ivory-50 border border-[#E7E2D8] hover:shadow-xl transition-all duration-300"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-navy-900">
                      <img
                        src={itin.coverImage}
                        alt={localize(itin.title)}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
                      <span className="absolute bottom-2.5 left-3 sm:bottom-3 sm:left-4 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-navy-900/85 backdrop-blur-md text-[10.5px] sm:text-xs font-semibold text-gold-300">
                        <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span>{localize(itin.durationLabel)}</span>
                      </span>
                    </div>
                    <div className="p-4 sm:p-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-ink-500 mb-1.5 sm:mb-2">
                        <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#B88424]" />
                        <span className="truncate">{localize(itin.audienceLabel)}</span>
                      </div>
                      <h3 className="font-editorial text-lg sm:text-xl font-semibold text-navy-900 group-hover:text-azure-600 transition-colors leading-snug">
                        {localize(itin.title)}
                      </h3>
                      <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#33415C] line-clamp-2 sm:line-clamp-none flex-1">
                        {localize(itin.subtitle)}
                      </p>
                      <div className="mt-3 pt-3 sm:mt-4 sm:pt-4 border-t border-[#E7E2D8] flex items-center justify-between text-[11px] sm:text-xs font-bold text-navy-900">
                        <span>{itin.stops.length} Curated Stops</span>
                        <span className="inline-flex items-center gap-1 text-azure-600">
                          View Trail <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'planVisitBanner':
        return (
          <section className="py-11 sm:py-20 bg-ivory-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="relative rounded-3xl overflow-hidden bg-navy-900 text-white p-8 sm:p-12 lg:p-14 shadow-2xl border border-gold-400/35">
                <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-azure-600/30 blur-3xl pointer-events-none" />
                <div className="absolute -left-16 -bottom-16 w-72 h-72 rounded-full bg-gold-400/20 blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                  <div className="max-w-2xl space-y-3">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold-300">
                      <Compass className="w-4 h-4" />
                      <span>
                        {planVisitSection
                          ? localize(planVisitSection.bannerEyebrow)
                          : t.sections.planBannerEyebrow}
                      </span>
                    </div>
                    <h2 className="font-editorial text-3xl sm:text-4xl font-semibold leading-tight">
                      {planVisitSection
                        ? localize(planVisitSection.bannerTitle)
                        : t.sections.planBannerTitle}
                    </h2>
                    <p className="text-white/80 text-base leading-relaxed">
                      {planVisitSection
                        ? localize(planVisitSection.bannerDescription)
                        : t.sections.planBannerDesc}
                    </p>
                  </div>

                  <Link
                    to="/plan-your-visit"
                    className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-gold-400 hover:bg-gold-300 text-navy-950 font-bold text-sm sm:text-base shadow-lg transition-transform hover:-translate-y-0.5 shrink-0"
                  >
                    <span>
                      {planVisitSection
                        ? localize(planVisitSection.bannerCta)
                        : t.sections.planBannerCta}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div
      className={stickyAmbientBg ? 'relative ambient-scroll-mode' : undefined}
      style={
        stickyAmbientBg
          ? ({ '--ambient-frost-pct': `${ambientFrostPct}%` } as React.CSSProperties)
          : undefined
      }
    >
      {/* 1. Cinematic Video Hero + Pride Stats */}
      <HeroSection onOpenFilm={onOpenFilm} filmOpen={filmOpen} />

      {/* 2. Staff-Ordered & Background-Customizable Homepage Sections */}
      {sectionsConfig.order.map((sectionKey) => {
        const node = renderSection(sectionKey);
        if (!node) return null;
        return (
          <HomepageSectionShell key={sectionKey} styleConfig={sectionsConfig.styles[sectionKey]}>
            {node}
          </HomepageSectionShell>
        );
      })}
    </div>
  );
}
