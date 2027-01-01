import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Expand, ExternalLink, MapPin, Play, ShoppingBag, Star, Store } from 'lucide-react';
import type { DestinationMedia, FeaturedVideo, LocalProduct } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';
import { useLightbox } from '@/context/LightboxContext';
import { buildProductGoogleMapsUrl } from '@/services/cmsStorage';

interface LocalProductsSectionProps {
  products: LocalProduct[];
  onPlayVideo?: (video: FeaturedVideo) => void;
}

export function LocalProductsSection({ products, onPlayVideo }: LocalProductsSectionProps) {
  const { t, localize } = useLanguage();
  const { openLightbox } = useLightbox();
  const prefersReducedMotion = useReducedMotion();

  if (!products.length) return null;

  const previewProducts = products.slice(0, 8);
  const productMedia: DestinationMedia[] = previewProducts.map((p) => ({
    id: p.id,
    url: p.imageUrl,
    caption: {
      en: `${p.name.en} · ${p.priceRange} — ${p.sellerName} (${p.barangay})`,
      fil: `${p.name.fil} · ${p.priceRange} — ${p.sellerName} (${p.barangay})`,
    },
    alt: p.name,
  }));

  return (
    <section id="local-products" className="py-12 sm:py-22 bg-[#F3EFE6] border-y border-[#E5DFD3] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 sm:mb-10">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5 mb-2">
              <ShoppingBag className="w-4 h-4 text-[#B88424]" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#B88424]">
                {t.sections.productsEyebrow}
              </span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-navy-900">
              {t.sections.productsTitle}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-ink-500 leading-relaxed">
              {t.sections.productsDesc}
            </p>
          </div>
          {products.length > 1 && (
            <span className="lg:hidden text-[11px] font-medium text-ink-500 self-end shrink-0">
              {t.hero.swipeHint} →
            </span>
          )}
        </div>

        <div className="flex lg:grid lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 pb-2 lg:pb-0">
          {previewProducts.map((prod, idx) => {
            const mapsUrl = buildProductGoogleMapsUrl(prod);

            return (
              <motion.article
                key={prod.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                className="group snap-start shrink-0 w-[72vw] max-w-[260px] lg:w-auto lg:max-w-none flex flex-col bg-[var(--theme-card-bg)] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E5DFD3] shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (prod.gallery && prod.gallery.length > 0) {
                      const fullGallery: DestinationMedia[] = [
                        {
                          id: `${prod.id}-cover`,
                          url: prod.imageUrl,
                          caption: prod.name,
                          alt: prod.name,
                        },
                        ...prod.gallery,
                      ];
                      openLightbox(fullGallery, 0);
                    } else {
                      openLightbox(productMedia, idx);
                    }
                  }}
                  aria-label={`View ${localize(prod.name)} photo full-screen`}
                  className="relative aspect-[16/10] sm:aspect-[4/3] w-full overflow-hidden bg-navy-900 block cursor-pointer"
                >
                  <img
                    src={prod.imageUrl}
                    alt={localize(prod.name)}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-106"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
                  <span className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-navy-900/85 backdrop-blur-sm text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-gold-300">
                    {localize(prod.categoryLabel)}
                  </span>
                  {prod.featured && (
                    <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-400 text-navy-950 text-[9.5px] sm:text-[10px] font-bold uppercase shadow-xs">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      <span>Featured</span>
                    </span>
                  )}
                  <span className="absolute bottom-2 left-2.5 sm:bottom-2.5 sm:left-3 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/25 text-[10px] font-bold text-white">
                    <Expand className="w-3 h-3 text-gold-300" />
                    {prod.gallery && prod.gallery.length > 0 && (
                      <span>+{prod.gallery.length}</span>
                    )}
                  </span>
                  <span className="absolute bottom-2 right-2.5 sm:bottom-2.5 sm:right-3 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-gold-400 text-navy-950 text-[10.5px] sm:text-xs font-extrabold shadow-sm">
                    {prod.priceRange}
                  </span>
                </button>

                <div className="p-3.5 sm:p-5 flex-1 flex flex-col">
                  <Link
                    to={`/products/${prod.slug}`}
                    className="block group-hover:text-azure-600 transition-colors"
                  >
                    <h3 className="font-editorial text-base sm:text-lg font-semibold text-navy-900 leading-snug">
                      {localize(prod.name)}
                    </h3>
                  </Link>
                  <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#2D3B55] leading-relaxed line-clamp-2 sm:line-clamp-3 flex-1">
                    {localize(prod.description)}
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-[#F3EFE6] space-y-1.5 text-xs text-ink-500">
                    <div className="flex items-center gap-1.5 font-semibold text-navy-900">
                      <Store className="w-3.5 h-3.5 text-[#B88424] shrink-0" />
                      <span className="truncate">{prod.sellerName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{prod.barangay}</span>
                      </span>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-bold text-azure-600 hover:underline shrink-0"
                      >
                        <span>Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <Link
                      to={`/products/${prod.slug}`}
                      className="mt-1.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-ivory-50 hover:bg-[#EFEAE0] border border-[#E5DFD3] text-navy-900 text-[11px] font-bold transition-colors"
                    >
                      <span>View Product Details</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                    {prod.videos && prod.videos.length > 0 && onPlayVideo && (
                      <button
                        type="button"
                        onClick={() => {
                          const first = prod.videos![0];
                          onPlayVideo({
                            id: `prod-vid-${prod.id}-${first.id}`,
                            slug: `${prod.slug}-${first.id}`,
                            title: first.title,
                            description: first.description || prod.description,
                            categoryLabel: { en: 'Local Product', fil: 'Lokal na Produkto' },
                            durationLabel: first.durationLabel || '00:30',
                            thumbnailUrl: first.thumbnailUrl || prod.imageUrl,
                            sourceType: first.sourceType,
                            sourceUrl: first.sourceUrl,
                            startSeconds: first.startSeconds ?? 0,
                            status: 'published',
                          });
                        }}
                        className="mt-1.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 hover:opacity-92 text-gold-300 text-[11px] font-bold cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Watch Product Video</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-7 flex justify-center">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-navy-900 hover:opacity-92 text-gold-300 text-xs sm:text-sm font-bold shadow-md transition-all hover:-translate-y-0.5"
          >
            <span>
              Browse All Local Products{products.length > 8 ? ` (${products.length})` : ''}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
