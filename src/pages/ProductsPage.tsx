import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Expand,
  ExternalLink,
  MapPin,
  Play,
  RotateCcw,
  Search,
  ShoppingBag,
  Star,
  Store,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import { useLightbox } from '@/context/LightboxContext';
import { useLazyPagination } from '@/hooks/useLazyPagination';
import { LazyPaginationFooter } from '@/components/LazyPaginationFooter';
import { buildProductGoogleMapsUrl } from '@/services/cmsStorage';
import type { DestinationMedia, FeaturedVideo } from '@/types/tourism';

export function ProductsPage({ onPlayVideo }: { onPlayVideo?: (video: FeaturedVideo) => void }) {
  const { localize } = useLanguage();
  const { publishedProducts } = useCms();
  const { openLightbox } = useLightbox();
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('all');

  const tags = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of publishedProducts) {
      const label = p.categoryLabel.en?.trim();
      if (label && !map.has(label.toLowerCase())) map.set(label.toLowerCase(), label);
    }
    return Array.from(map.values());
  }, [publishedProducts]);

  const filtered = useMemo(() => {
    return publishedProducts.filter((prod) => {
      if (activeTag !== 'all' && prod.categoryLabel.en.toLowerCase() !== activeTag.toLowerCase()) {
        return false;
      }
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return `${prod.name.en} ${prod.name.fil} ${prod.description.en} ${prod.sellerName} ${prod.barangay}`
        .toLowerCase()
        .includes(q);
    });
  }, [publishedProducts, activeTag, query]);

  const pagination = useLazyPagination(filtered, {
    pageSize: 12,
    resetKey: `${activeTag}::${query}`,
  });

  return (
    <div className="min-h-screen bg-ivory-50">
      <div className="bg-navy-900 text-white pt-26 sm:pt-30 pb-14 sm:pb-16 border-b border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-300 mb-2">
            <ShoppingBag className="w-4 h-4" />
            <span>Taste &amp; Craft of Angat</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold">
            Local Products &amp; Pasalubong
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-2xl">
            Browse fresh harvests, heirloom delicacies, café brews, and artisan crafts from growers
            and kitchens across Angat.
          </p>

          <div className="mt-7 max-w-2xl">
            <div className="flex items-center bg-white rounded-2xl px-4 py-2 shadow-lg">
              <Search className="w-5 h-5 text-[#5A667D] shrink-0" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, sellers, or barangays..."
                className="w-full px-3 py-2 text-sm sm:text-base text-[#141D2E] placeholder:text-[#5A667D] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
          <button
            type="button"
            onClick={() => setActiveTag('all')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer transition-all ${
              activeTag === 'all'
                ? 'bg-navy-900 text-gold-300 shadow-md'
                : 'bg-white text-[#33415C] hover:bg-[#F3EFE6] border border-[#E7E2D8]'
            }`}
          >
            All Products ({publishedProducts.length})
          </button>
          {tags.map((tag) => {
            const selected = activeTag.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer transition-all ${
                  selected
                    ? 'bg-[#0F6B4A] text-white shadow-md'
                    : 'bg-white text-[#33415C] hover:bg-[#F3EFE6] border border-[#E7E2D8]'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {pagination.visibleItems.map((prod) => {
                const mapsUrl = buildProductGoogleMapsUrl(prod);
                const gallery: DestinationMedia[] = [
                  {
                    id: `${prod.id}-cover`,
                    url: prod.imageUrl,
                    caption: prod.name,
                    alt: prod.name,
                  },
                  ...(prod.gallery ?? []),
                ];

                return (
                  <article
                    key={prod.id}
                    className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-[#E5DFD3] shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <button
                      type="button"
                      onClick={() => openLightbox(gallery, 0)}
                      aria-label={`View ${localize(prod.name)} full-screen`}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-navy-900 block cursor-pointer"
                    >
                      <img
                        src={prod.imageUrl}
                        alt={localize(prod.name)}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-106"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-navy-900/85 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-gold-300">
                        {localize(prod.categoryLabel)}
                      </span>
                      {prod.featured && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-400 text-navy-950 text-[10px] font-bold uppercase shadow-xs">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          <span>Featured</span>
                        </span>
                      )}
                      <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/25 text-[10px] font-bold text-white">
                        <Expand className="w-3 h-3 text-gold-300" />
                        {prod.gallery && prod.gallery.length > 0 && (
                          <span>+{prod.gallery.length}</span>
                        )}
                      </span>
                      <span className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-full bg-gold-400 text-navy-950 text-xs font-extrabold shadow-sm">
                        {prod.priceRange}
                      </span>
                    </button>

                    <div className="p-5 flex-1 flex flex-col">
                      <Link
                        to={`/products/${prod.slug}`}
                        className="block group-hover:text-azure-600 transition-colors"
                      >
                        <h2 className="font-editorial text-lg font-semibold text-navy-900 leading-snug">
                          {localize(prod.name)}
                        </h2>
                      </Link>
                      <p className="mt-2 text-xs sm:text-sm text-[#2D3B55] leading-relaxed line-clamp-3 flex-1">
                        {localize(prod.description)}
                      </p>

                      <div className="mt-4 pt-3.5 border-t border-[#F3EFE6] space-y-2 text-xs text-ink-500">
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
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-ivory-50 hover:bg-[#EFEAE0] border border-[#E5DFD3] text-navy-900 text-[11px] font-bold transition-colors"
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
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 hover:opacity-92 text-gold-300 text-[11px] font-bold cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Watch Product Video</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <LazyPaginationFooter
              visibleCount={pagination.visibleCount}
              totalCount={pagination.totalCount}
              hasMore={pagination.hasMore}
              remaining={pagination.remaining}
              itemLabel="local products"
              onLoadMore={pagination.loadMore}
              sentinelRef={pagination.sentinelRef}
            />
          </>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-12 text-center max-w-lg mx-auto my-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-navy-900">
              No products found
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveTag('all');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
