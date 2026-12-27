import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Expand, ExternalLink, MapPin, Users } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { useLightbox } from '@/context/LightboxContext';
import { tourismRepository } from '@/services/tourismRepository';
import { useLanguage } from '@/context/LanguageContext';

export function ItinerariesPage() {
  const { t, localize } = useLanguage();
  const { openLightbox } = useLightbox();
  const { state, getDestinationBySlug } = useCms();
  const itinerariesSection = state.settings.itinerariesSection;
  const itineraries = itinerariesSection?.itineraries ?? tourismRepository.getItineraries();

  return (
    <div className="min-h-screen bg-ivory-50">
      {/* Header */}
      <div className="bg-navy-900 text-white pt-26 sm:pt-30 pb-14 sm:pb-16 border-b border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F2D28B] mb-2">
            {itinerariesSection ? localize(itinerariesSection.pageEyebrow) : t.itinerariesPage.eyebrow}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold">
            {itinerariesSection ? localize(itinerariesSection.pageTitle) : t.itinerariesPage.title}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-2xl">
            {itinerariesSection ? localize(itinerariesSection.pageSubtitle) : t.itinerariesPage.subtitle}
          </p>
        </div>
      </div>

      {/* Trails */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        {itineraries.map((itin, idx) => (
          <section
            key={itin.id}
            className="bg-white rounded-3xl overflow-hidden border border-[#E7E2D8] shadow-md"
          >
            {/* Trail Cover — tap photo to view full-screen */}
            <button
              type="button"
              onClick={() =>
                openLightbox(
                  [
                    {
                      id: `${itin.id}-cover`,
                      url: itin.coverImage,
                      caption: itin.title,
                      alt: itin.title,
                    },
                  ],
                  0
                )
              }
              aria-label={`View ${localize(itin.title)} cover photo full-screen`}
              className="relative h-52 sm:h-72 w-full bg-[#061333] text-white block text-left cursor-pointer"
            >
              <img
                src={itin.coverImage}
                alt={localize(itin.title)}
                className="w-full h-full object-cover opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#061333] via-[#061333]/40 to-transparent" />
              <span className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm border border-white/25 flex items-center justify-center">
                <Expand className="w-3.5 h-3.5 text-gold-300" />
              </span>
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-bold text-[#F2D28B] mb-2">
                  <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#D9A441]/25 border border-[#D9A441]/40">
                    Trail 0{idx + 1}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-black/45">
                    <Clock className="w-3.5 h-3.5" />
                    {localize(itin.durationLabel)}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-black/45">
                    <Users className="w-3.5 h-3.5" />
                    {localize(itin.audienceLabel)}
                  </span>
                </div>
                <h2 className="font-editorial text-xl sm:text-3xl font-semibold">
                  {localize(itin.title)}
                </h2>
                <p className="text-xs sm:text-sm text-white/85 mt-1 line-clamp-2 sm:line-clamp-none">
                  {localize(itin.subtitle)}
                </p>
              </div>
            </button>

            {/* Numbered Timeline Stops */}
            <div className="p-6 sm:p-8 space-y-6">
              {itin.stops.map((stop, sIdx) => {
                const dest = getDestinationBySlug(stop.destinationSlug);
                if (!dest) return null;

                return (
                  <div
                    key={`${itin.id}-${stop.destinationSlug}`}
                    className="relative pl-9 sm:pl-11 pb-6 last:pb-0 border-l-2 border-[#E7E2D8] last:border-l-transparent"
                  >
                    <span className="absolute -left-[15px] top-0 w-7 h-7 rounded-full bg-[#0B2259] text-[#F2D28B] text-xs font-bold flex items-center justify-center ring-4 ring-white">
                      {sIdx + 1}
                    </span>

                    <div className="flex flex-col sm:flex-row gap-3.5 sm:gap-4 bg-[#FAF8F4] rounded-2xl p-3.5 sm:p-4 border border-[#E7E2D8]">
                      <button
                        type="button"
                        onClick={() => openLightbox(dest.gallery, 0)}
                        aria-label={`View ${localize(dest.name)} photo full-screen`}
                        className="relative w-full sm:w-32 h-32 sm:h-24 rounded-xl overflow-hidden shrink-0 bg-[#0B2259] block cursor-pointer"
                      >
                        <img
                          src={dest.heroImage}
                          alt={localize(dest.name)}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center">
                          <Expand className="w-3 h-3 text-gold-300" />
                        </span>
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#B88424]">
                          <span>{localize(stop.timeLabel)}</span>
                          <span>·</span>
                          <span className="text-[#5A667D] inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {dest.barangay}
                          </span>
                        </div>

                        <Link
                          to={`/destinations/${dest.slug}`}
                          className="font-editorial text-lg font-semibold text-[#0B2259] hover:text-[#1D56B8] block mt-0.5"
                        >
                          {localize(dest.name)}
                        </Link>

                        <p className="text-sm text-[#33415C] mt-1 leading-relaxed">
                          {localize(stop.activityNote)}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-bold">
                          <Link
                            to={`/destinations/${dest.slug}`}
                            className="inline-flex items-center gap-1 text-[#0B2259] hover:text-[#1D56B8]"
                          >
                            <span>{t.destination.viewDetails}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              dest.googleMapsQuery
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#5A667D] hover:text-[#0B2259]"
                          >
                            <span>Google Maps</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
