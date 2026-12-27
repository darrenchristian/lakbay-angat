import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Expand, Images, MapPin } from 'lucide-react';
import type { Category, Destination, DestinationMedia } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';
import { useLightbox } from '@/context/LightboxContext';

interface DestinationCardProps {
  destination: Destination;
  category?: Category;
}

export function DestinationCard({ destination, category }: DestinationCardProps) {
  const { localize, t } = useLanguage();
  const { openLightbox } = useLightbox();
  const spotlightCount = destination.spotlights?.length ?? 0;

  const handleOpenPhoto = () => {
    const raw = destination.gallery ?? [];
    const hasHero = raw.some(
      (g) => g.url.trim().toLowerCase() === destination.heroImage.trim().toLowerCase()
    );
    const items: DestinationMedia[] = raw.length
      ? hasHero
        ? raw
        : [
            {
              id: `${destination.id}-hero`,
              url: destination.heroImage,
              caption: destination.tagline,
              alt: destination.name,
            },
            ...raw,
          ]
      : [
          {
            id: `${destination.id}-hero`,
            url: destination.heroImage,
            caption: destination.tagline,
            alt: destination.name,
          },
        ];
    openLightbox(items, 0);
  };
  const extraPhotoCount = Math.max(0, (destination.gallery?.length ?? 0) - 1);

  return (
    <article className="group flex flex-col w-full bg-[var(--theme-card-bg)] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E7E2D8] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      {/* Photo Header — tap to view full-screen */}
      <button
        type="button"
        onClick={handleOpenPhoto}
        aria-label={`View ${localize(destination.name)} photo full-screen`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-navy-900 block text-left cursor-pointer"
      >
        <img
          src={destination.heroImage}
          alt={localize(destination.name)}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-106"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061333]/68 via-transparent to-transparent opacity-80" />

        {/* Category Pill */}
        {category && (
          <span
            className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold tracking-wide text-white shadow-sm"
            style={{ backgroundColor: category.accentHex }}
          >
            {localize(category.shortName)}
          </span>
        )}

        {/* Established Year or Spotlights Badge */}
        {destination.yearEstablished ? (
          <span className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-[#061333]/80 backdrop-blur-md text-[#F2D28B] border border-[#D9A441]/40">
            <Calendar className="w-3 h-3" />
            <span>Est. {destination.yearEstablished}</span>
          </span>
        ) : spotlightCount > 0 ? (
          <span className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-[#061333]/80 backdrop-blur-md text-[#F2D28B] border border-[#D9A441]/40">
            <Images className="w-3 h-3" />
            <span>
              {spotlightCount} {t.destination.spotsCount}
            </span>
          </span>
        ) : null}

        {/* Barangay Footer Tag + Expand Cue */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3.5 sm:right-3.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-medium text-white/95">
          <span className="inline-flex items-center gap-1 min-w-0">
            <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F2D28B] shrink-0" />
            <span className="truncate">{destination.barangay}</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm border border-white/25 text-[10px] font-bold text-white shrink-0">
            <Expand className="w-3 h-3 text-[#FCE08B]" />
            {extraPhotoCount > 0 && <span>+{extraPhotoCount}</span>}
          </span>
        </div>
      </button>

      {/* Editorial Body — tap title/CTA to open Destination detail page */}
      <div className="flex flex-col flex-1 p-4 sm:p-6">
        <Link to={`/destinations/${destination.slug}`} className="block group-hover:text-azure-600 transition-colors">
          <h3 className="font-editorial text-lg sm:text-xl font-semibold text-navy-900 leading-snug">
            {localize(destination.name)}
          </h3>
        </Link>

        <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm text-[#33415C] leading-relaxed line-clamp-2 sm:line-clamp-3 flex-1">
          {localize(destination.brochureDescription)}
        </p>

        {/* Named Venue Pills Preview for Collections */}
        {destination.spotlights && destination.spotlights.length > 0 && (
          <div className="mt-2.5 sm:mt-3.5 flex flex-wrap gap-1.5">
            {destination.spotlights.slice(0, 3).map((spot) => (
              <span
                key={spot.id}
                className="px-2 sm:px-2.5 py-0.5 rounded-full bg-[#F3EFE6] text-[#0B2259] text-[10px] sm:text-[11px] font-semibold"
              >
                {spot.name}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3.5 pt-3 sm:mt-5 sm:pt-4 border-t border-[#F3EFE6] flex items-center justify-between gap-2">
          <Link
            to={`/destinations/${destination.slug}`}
            className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-navy-900 group-hover:text-azure-600 transition-colors"
          >
            <span>{t.destination.viewDetails}</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              destination.googleMapsQuery
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] sm:text-xs font-semibold text-[#5A667D] hover:text-[#0B2259] transition-colors shrink-0"
          >
            Google Maps ↗
          </a>
        </div>
      </div>
    </article>
  );
}
