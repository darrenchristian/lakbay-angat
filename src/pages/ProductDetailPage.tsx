import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Expand,
  Info,
  Map as MapIcon,
  MapPin,
  Navigation,
  Play,
  Share2,
  Star,
  Store,
  Tag,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import { PhotoLightbox } from '@/components/PhotoLightbox';
import { AngatMap } from '@/components/AngatMap';
import { buildProductGoogleMapsUrl } from '@/services/cmsStorage';
import type { DestinationMedia, FeaturedVideo } from '@/types/tourism';

export function ProductDetailPage({
  onPlayVideo,
}: {
  onPlayVideo?: (video: FeaturedVideo) => void;
}) {
  const { slug } = useParams<{ slug: string }>();
  const { t, localize } = useLanguage();
  const { categories, publishedProducts, getProductBySlug } = useCms();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const product = slug ? getProductBySlug(slug) : undefined;
  if (!product) {
    return <Navigate to="/#local-products" replace />;
  }

  // Always include the cover image once at the front, followed by all uploaded gallery photos
  const rawGallery = product.gallery ?? [];
  const coverInGallery = rawGallery.some(
    (g) => g.url.trim().toLowerCase() === product.imageUrl.trim().toLowerCase()
  );
  const galleryItems: DestinationMedia[] = coverInGallery
    ? rawGallery
    : [
        {
          id: `${product.id}-cover`,
          url: product.imageUrl,
          caption: product.name,
          alt: product.name,
          isPrimary: true,
        },
        ...rawGallery,
      ];

  const hasCoords = Boolean(
    product.coordinates &&
      Number.isFinite(product.coordinates.lat) &&
      Number.isFinite(product.coordinates.lng)
  );
  const mapsUrl = buildProductGoogleMapsUrl(product);
  const related = publishedProducts.filter((p) => p.slug !== product.slug).slice(0, 4);

  const openPhoto = (idx: number) => {
    setLightboxIdx(idx);
    setLightboxOpen(true);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const title = localize(product.name);
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `${title} — ${product.priceRange} (${product.sellerName}, ${product.barangay})`,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled share sheet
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
      {/* Editorial Hero Banner */}
      <div className="relative h-[46svh] sm:h-[54vh] min-h-[310px] max-h-[560px] bg-navy-950 text-white overflow-hidden">
        <button
          type="button"
          onClick={() => openPhoto(0)}
          aria-label={`View ${localize(product.name)} full-screen`}
          className="absolute inset-0 w-full h-full block cursor-pointer"
        >
          <img
            src={product.imageUrl}
            alt={localize(product.name)}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/45 to-navy-950/35" />
        </button>

        {/* Gallery Lightbox Trigger */}
        <button
          type="button"
          onClick={() => openPhoto(0)}
          className="absolute top-16 sm:top-24 right-4 sm:right-8 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md text-[11px] sm:text-xs font-semibold text-white border border-white/20 transition-colors cursor-pointer"
        >
          <Expand className="w-3.5 h-3.5 text-[#FCE08B]" />
          <span>
            {t.destination.galleryLabel} ({galleryItems.length})
          </span>
        </button>

        <div className="absolute bottom-0 inset-x-0 z-10 pb-6 sm:pb-11">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-semibold text-white/85 mb-2.5 sm:mb-3">
              <Link
                to="/#local-products"
                className="inline-flex items-center gap-1 hover:text-[#FCE08B]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Local Products</span>
              </Link>
              <span>/</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#0F6B4A] text-white">
                {localize(product.categoryLabel)}
              </span>
              {product.featured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-400 text-navy-950 font-bold">
                  <Star className="w-3 h-3 fill-current" />
                  <span>Featured</span>
                </span>
              )}
            </div>

            <h1 className="font-editorial text-2xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight max-w-4xl">
              {localize(product.name)}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400 text-navy-950 text-xs sm:text-sm font-extrabold shadow-sm">
                <Tag className="w-3.5 h-3.5" />
                <span>{product.priceRange}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-base text-white/90 font-medium">
                <Store className="w-4 h-4 text-[#FCE08B]" />
                <span>{product.sellerName}</span>
              </span>
            </div>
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

          {hasCoords && (
            <Link
              to={`/map?product=${product.slug}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#FBF9F5] hover:bg-[#F3EFE6] text-[#2D3B55] border border-[#E5DFD3] text-sm font-semibold transition-colors"
            >
              <MapIcon className="w-4 h-4 text-[#0F6B4A]" />
              <span>{t.destination.viewOnMap}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Left 7 Cols: Story, Photo Gallery & Videos */}
          <div className="lg:col-span-7 space-y-8 sm:space-y-10">
            <div className="bg-white rounded-3xl p-5 sm:p-8 border border-[#E5DFD3] shadow-xs relative overflow-hidden">
              <div className="absolute left-0 inset-y-0 w-1.5 bg-[#0F6B4A]" />
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-[#0F6B4A] mb-2">
                Angat Local Product &amp; Pasalubong
              </p>
              <p className="font-editorial text-lg sm:text-2xl text-[#081840] leading-relaxed">
                {localize(product.description)}
              </p>
            </div>

            {product.contactNote && (
              <div className="flex items-start gap-3 bg-[#F3EFE6] rounded-2xl p-4 sm:p-5 border border-[#E5DFD3]">
                <Info className="w-5 h-5 text-[#B88424] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#8A6112]">
                    Availability &amp; Buying Tips
                  </p>
                  <p className="text-sm text-[#2D3B55] mt-0.5 leading-relaxed">
                    {product.contactNote}
                  </p>
                </div>
              </div>
            )}

            {/* Visible Multi-Photo Gallery */}
            {galleryItems.length > 1 && (
              <div className="space-y-4 pt-1">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#081840]">
                    {t.destination.galleryLabel} ({galleryItems.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5A667D] mt-1">
                    Tap any photo to view full-screen and swipe through all images.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  {galleryItems.map((media, idx) => (
                    <button
                      key={media.id}
                      type="button"
                      onClick={() => openPhoto(idx)}
                      className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#081840] border border-[#E5DFD3] shadow-xs hover:shadow-lg transition-all text-left cursor-pointer"
                    >
                      <img
                        src={media.url}
                        alt={localize(media.alt) || localize(product.name)}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-106"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                      <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/55 backdrop-blur-sm border border-white/25 flex items-center justify-center">
                        <Expand className="w-3.5 h-3.5 text-[#FCE08B]" />
                      </span>
                      {localize(media.caption) && (
                        <span className="absolute bottom-2 left-2.5 right-2.5 text-[11px] font-medium text-white line-clamp-1">
                          {localize(media.caption)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Attached Product Videos */}
            {product.videos && product.videos.length > 0 && (
              <div className="space-y-4 pt-1">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#081840]">
                  Videos of this Product
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {product.videos.map((vid) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() =>
                        onPlayVideo?.({
                          id: `prod-vid-${product.id}-${vid.id}`,
                          slug: `${product.slug}-${vid.id}`,
                          title: vid.title,
                          description: vid.description || product.description,
                          categoryLabel: { en: 'Local Product', fil: 'Lokal na Produkto' },
                          durationLabel: vid.durationLabel || '00:30',
                          thumbnailUrl: vid.thumbnailUrl || product.imageUrl,
                          sourceType: vid.sourceType,
                          sourceUrl: vid.sourceUrl,
                          startSeconds: vid.startSeconds ?? 0,
                          status: 'published',
                        })
                      }
                      className="group relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-navy-950 border border-[#E5DFD3] shadow-sm text-left cursor-pointer"
                    >
                      <img
                        src={vid.thumbnailUrl || product.imageUrl}
                        alt={localize(vid.title)}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/25 to-transparent" />
                      <span className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-gold-400 text-navy-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <p className="font-editorial text-sm sm:text-base font-semibold leading-snug line-clamp-1">
                          {localize(vid.title)}
                        </p>
                        <p className="text-[11px] text-gold-300 font-semibold mt-0.5">
                          {vid.durationLabel || vid.sourceType.toUpperCase()}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Where to Buy & Interactive Location Map */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E5DFD3] shadow-sm space-y-5">
              <h2 className="font-editorial text-xl font-semibold text-[#081840] pb-3 border-b border-[#F3EFE6]">
                Where to Buy &amp; Location
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Tag className="w-5 h-5 text-[#0F6B4A] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5A667D]">
                      Price Range
                    </p>
                    <p className="font-bold text-[#081840] mt-0.5">{product.priceRange}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Store className="w-5 h-5 text-[#B88424] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5A667D]">
                      Seller / Producer
                    </p>
                    <p className="font-semibold text-[#0D1627] mt-0.5">{product.sellerName}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#B88424] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5A667D]">
                      Barangay / Area
                    </p>
                    <p className="font-semibold text-[#0D1627] mt-0.5">
                      {product.barangay}, Angat, Bulacan
                    </p>
                    {hasCoords && (
                      <p className="font-mono text-xs text-[#5A667D] mt-0.5">
                        {product.coordinates!.lat.toFixed(6)}, {product.coordinates!.lng.toFixed(6)}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {hasCoords && (
                <div className="pt-1">
                  <AngatMap
                    destinations={[]}
                    products={[product]}
                    categories={categories}
                    selectedProductSlug={product.slug}
                    heightClass="h-[240px]"
                  />
                </div>
              )}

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

        {/* More Local Products */}
        {related.length > 0 && (
          <div className="mt-14 sm:mt-18 pt-10 sm:pt-12 border-t border-[#E5DFD3]">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#081840] mb-6 sm:mb-7">
              More Local Products &amp; Pasalubong
            </h2>
            <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto sm:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 sm:pb-0">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/products/${item.slug}`}
                  className="group snap-start shrink-0 w-[72vw] max-w-[260px] sm:w-auto sm:max-w-none flex flex-col bg-white rounded-2xl overflow-hidden border border-[#E5DFD3] shadow-xs hover:shadow-lg transition-all"
                >
                  <div className="relative aspect-[16/10] bg-navy-900 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={localize(item.name)}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-106"
                    />
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-gold-400 text-navy-950 text-[10px] font-extrabold">
                      {item.priceRange}
                    </span>
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col">
                    <h3 className="font-editorial text-sm sm:text-base font-semibold text-navy-900 group-hover:text-azure-600 line-clamp-1">
                      {localize(item.name)}
                    </h3>
                    <p className="text-[11px] text-ink-500 mt-0.5 truncate">{item.barangay}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-navy-900">
                      <span>View Product</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Thumb-Zone Mobile Action Dock */}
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

          {hasCoords && (
            <Link
              to={`/map?product=${product.slug}`}
              aria-label={t.destination.viewOnMap}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white/12 text-[#FCE08B] border border-white/15 shrink-0"
            >
              <MapIcon className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      <PhotoLightbox
        items={galleryItems}
        initialIndex={lightboxIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
