import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Expand,
  ExternalLink,
  Map as MapIcon,
  MapPin,
  Navigation,
  Quote,
  Share2,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import { PhotoLightbox } from '@/components/PhotoLightbox';
import { AngatMap } from '@/components/AngatMap';
import { DestinationCard } from '@/components/DestinationCard';

export function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, localize } = useLanguage();
  const { categories, publishedDestinations, getCategoryBySlug, getDestinationBySlug } = useCms();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const destination = slug ? getDestinationBySlug(slug) : undefined;
  if (!destination) {
    return <Navigate to="/destinations" replace />;
  }

  const category = getCategoryBySlug(destination.categorySlug);
  const sameCategory = publishedDestinations.filter(
    (d) => d.slug !== destination.slug && d.categorySlug === destination.categorySlug
  );
  const others = publishedDestinations.filter(
    (d) => d.slug !== destination.slug && d.categorySlug !== destination.categorySlug
  );
  const related = [...sameCategory, ...others].slice(0, 3);
  const categoryMap = new Map(categories.map((c) => [c.slug, c]));

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    destination.googleMapsQuery
  )}`;

  const openPhoto = (idx: number) => {
    setLightboxIdx(idx);
    setLightboxOpen(true);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const title = localize(destination.name);
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: localize(destination.tagline),
          url: shareUrl,
        });
        return;
      } catch {
        // user dismissed
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-ivory-50 pb-20 md:pb-0">
      {/* Editorial Hero Banner — tap photo to view full-screen */}
      <div className="relative h-[48svh] sm:h-[58vh] min-h-[320px] max-h-[600px] bg-navy-950 text-white overflow-hidden">
        <button
          type="button"
          onClick={() => openPhoto(0)}
          aria-label={`View ${localize(destination.name)} full-screen`}
          className="absolute inset-0 w-full h-full block cursor-pointer"
        >
          <img
            src={destination.heroImage}
            alt={localize(destination.name)}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/45 to-navy-950/35" />
        </button>

        {/* Expand Lightbox Trigger */}
        <button
          type="button"
          onClick={() => openPhoto(0)}
          className="absolute top-16 sm:top-24 right-4 sm:right-8 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md text-[11px] sm:text-xs font-semibold text-white border border-white/20 transition-colors cursor-pointer"
        >
          <Expand className="w-3.5 h-3.5 text-[#FCE08B]" />
          <span>
            {t.destination.galleryLabel} ({destination.gallery.length})
          </span>
        </button>

        <div className="absolute bottom-0 inset-x-0 z-10 pb-6 sm:pb-11">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-semibold text-white/85 mb-2.5 sm:mb-3">
              <Link to="/destinations" className="inline-flex items-center gap-1 hover:text-[#FCE08B]">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.destination.backToDirectory}</span>
              </Link>
              <span>/</span>
              {category && (
                <Link
                  to={`/categories/${category.slug}`}
                  className="px-2.5 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: category.accentHex }}
                >
                  {localize(category.shortName)}
                </Link>
              )}
              {destination.yearEstablished && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5C431]/25 text-[#FCE08B] border border-[#F5C431]/40">
                  <Calendar className="w-3 h-3" />
                  <span>Est. {destination.yearEstablished}</span>
                </span>
              )}
            </div>

            <h1 className="font-editorial text-2xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight max-w-4xl">
              {localize(destination.name)}
            </h1>
            <p className="mt-2 text-sm sm:text-lg text-[#FCE08B] font-medium max-w-3xl">
              {localize(destination.tagline)}
            </p>
          </div>
        </div>
      </div>

      {/* Desktop Action Strip */}
      <div className="hidden md:block bg-white border-b border-[#E5DFD3] shadow-xs">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-3.5 flex items-center gap-3">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#081840] hover:bg-[#0F296B] text-white text-sm font-bold transition-colors"
          >
            <Navigation className="w-4 h-4 text-[#FCE08B]" />
            <span>{t.destination.getDirections}</span>
          </a>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#FBF9F5] hover:bg-[#F3EFE6] text-[#081840] border border-[#E5DFD3] text-sm font-bold transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#0F6B4A]" />
            ) : (
              <Share2 className="w-4 h-4 text-[#B88424]" />
            )}
            <span>{copied ? t.destination.linkCopied : t.destination.shareBtn}</span>
          </button>

          <Link
            to={`/map?spot=${destination.slug}`}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#FBF9F5] hover:bg-[#F3EFE6] text-[#2D3B55] border border-[#E5DFD3] text-sm font-semibold transition-colors"
          >
            <MapIcon className="w-4 h-4 text-[#1D56B8]" />
            <span>{t.destination.viewOnMap}</span>
          </Link>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Left 7 Cols: Narrative, Highlights & Venue Spotlights */}
          <div className="lg:col-span-7 space-y-8 sm:space-y-10">
            {/* Verbatim Brochure Callout */}
            <div className="bg-white rounded-3xl p-5 sm:p-8 border border-[#E5DFD3] shadow-xs relative overflow-hidden">
              <div className="absolute left-0 inset-y-0 w-1.5 bg-[#F5C431]" />
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-[#B88424] mb-2.5">
                <Quote className="w-4 h-4" />
                <span>{t.destination.brochureCopyLabel}</span>
              </div>
              <p className="font-editorial text-lg sm:text-2xl text-[#081840] leading-relaxed">
                “{localize(destination.brochureDescription)}”
              </p>
            </div>

            {/* Extended Visitor Narrative */}
            <div className="space-y-2.5 sm:space-y-3">
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#081840]">
                {t.destination.visitorGuideLabel}
              </h2>
              <p className="text-sm sm:text-base text-[#2D3B55] leading-relaxed">
                {localize(destination.visitorNotes)}
              </p>
            </div>

            {/* Highlights Checklist */}
            <div className="space-y-3.5 sm:space-y-4">
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#081840]">
                {t.destination.highlightsLabel}
              </h2>
              <ul className="space-y-2.5 sm:space-y-3">
                {destination.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 bg-white rounded-2xl p-4 border border-[#E5DFD3]"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#0F6B4A] shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base text-[#0D1627] font-medium">
                      {localize(item)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Featured Venue Spotlights (Dining & Resorts Collections) */}
            {destination.spotlights && destination.spotlights.length > 0 && (
              <div className="space-y-4 pt-1">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#081840]">
                    {t.destination.spotlightsLabel}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5A667D] mt-1">
                    {t.destination.spotlightsSub}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {destination.spotlights.map((spot) => {
                    const galleryIdx = Math.max(
                      0,
                      destination.gallery.findIndex((g) => g.url === spot.imageUrl)
                    );
                    const spotMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      spot.googleMapsQuery
                    )}`;

                    return (
                      <div
                        key={spot.id}
                        className="group bg-white rounded-2xl overflow-hidden border border-[#E5DFD3] shadow-xs hover:shadow-lg transition-all"
                      >
                        <button
                          type="button"
                          onClick={() => openPhoto(galleryIdx)}
                          className="relative aspect-[16/10] w-full overflow-hidden bg-[#081840] block cursor-pointer"
                        >
                          <img
                            src={spot.imageUrl}
                            alt={spot.name}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center">
                            <Expand className="w-3.5 h-3.5" />
                          </span>
                        </button>
                        <div className="p-4 space-y-1.5">
                          <h3 className="font-editorial text-lg font-semibold text-[#081840]">
                            {spot.name}
                          </h3>
                          <p className="text-xs font-medium text-[#2D3B55]">
                            {localize(spot.subtitle)}
                          </p>
                          <p className="text-xs text-[#5A667D]">{localize(spot.locationNote)}</p>
                          <div className="pt-2">
                            <a
                              href={spotMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#1D56B8] hover:underline"
                            >
                              <span>{t.destination.openInGoogleMaps}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Visitor Essentials Card + Embedded Mini-Map */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E5DFD3] shadow-sm space-y-5">
              <h2 className="font-editorial text-xl font-semibold text-[#081840] pb-3 border-b border-[#F3EFE6]">
                {t.destination.locationCardTitle}
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#B88424] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5A667D]">
                      {t.destination.barangayLabel}
                    </p>
                    <p className="font-semibold text-[#0D1627] mt-0.5">
                      {localize(destination.addressLabel)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#B88424] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5A667D]">
                      {t.destination.bestTimeLabel}
                    </p>
                    <p className="text-[#0D1627] mt-0.5">
                      {localize(destination.bestTimeToVisit)}
                    </p>
                  </div>
                </div>

                {destination.yearEstablished && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-[#B88424] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5A667D]">
                        {t.destination.establishedLabel}
                      </p>
                      <p className="font-semibold text-[#0D1627] mt-0.5">
                        {destination.yearEstablished}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <AngatMap
                  destinations={[destination]}
                  categories={categories}
                  selectedSlug={destination.slug}
                  heightClass="h-[240px]"
                />
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#081840] hover:bg-[#0F296B] text-white text-sm font-bold transition-colors"
              >
                <Navigation className="w-4 h-4 text-[#FCE08B]" />
                <span>{t.destination.openInGoogleMaps}</span>
              </a>
            </div>
          </aside>
        </div>

        {/* Related Destinations */}
        {related.length > 0 && (
          <div className="mt-14 sm:mt-18 pt-10 sm:pt-12 border-t border-[#E5DFD3]">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#081840] mb-6 sm:mb-7">
              {t.destination.relatedTitle}
            </h2>
            <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 sm:pb-0">
              {related.map((item) => (
                <div
                  key={item.id}
                  className="snap-start shrink-0 w-[82vw] max-w-[320px] sm:w-auto sm:max-w-none flex"
                >
                  <DestinationCard
                    destination={item}
                    category={categoryMap.get(item.categorySlug)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Thumb-Zone Mobile Action Dock (Get Directions + 1-Tap Share + Map) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 bg-gradient-to-t from-[#FBF9F5] via-[#FBF9F5]/95 to-transparent pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-navy-950/96 backdrop-blur-xl p-2 border border-white/15 shadow-[0_10px_35px_rgba(4,13,36,0.45)]">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gold-400 text-navy-950 text-xs font-bold"
          >
            <Navigation className="w-4 h-4 shrink-0" />
            <span>{t.destination.getDirections}</span>
          </a>

          <button
            type="button"
            onClick={handleShare}
            aria-label={t.destination.shareBtn}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl bg-white/12 text-white text-xs font-bold border border-white/15 shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#4ADE80]" />
            ) : (
              <Share2 className="w-4 h-4 text-[#FCE08B]" />
            )}
            <span>{copied ? t.destination.linkCopied : t.destination.shareBtn}</span>
          </button>

          <Link
            to={`/map?spot=${destination.slug}`}
            aria-label={t.destination.viewOnMap}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white/12 text-[#FCE08B] border border-white/15 shrink-0"
          >
            <MapIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <PhotoLightbox
        items={destination.gallery}
        initialIndex={lightboxIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
