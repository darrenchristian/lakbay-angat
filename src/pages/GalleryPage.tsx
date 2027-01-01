import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Expand, Images, MapPin, RotateCcw, Search } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import { useLightbox } from '@/context/LightboxContext';
import { useLazyPagination } from '@/hooks/useLazyPagination';
import { LazyPaginationFooter } from '@/components/LazyPaginationFooter';
import type { CategorySlug, DestinationMedia } from '@/types/tourism';

export function GalleryPage() {
  const { localize } = useLanguage();
  const { categories, publishedImages } = useCms();
  const { openLightbox } = useLightbox();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');

  const rawCat = searchParams.get('category') ?? 'all';
  const activeCat: CategorySlug | 'all' = categories.some((c) => c.slug === rawCat)
    ? (rawCat as CategorySlug)
    : 'all';

  const filtered = useMemo(() => {
    return publishedImages.filter((img) => {
      if (activeCat !== 'all' && img.categorySlug !== activeCat) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return `${img.title.en} ${img.title.fil} ${img.caption.en} ${img.locationLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [publishedImages, activeCat, query]);

  const pagination = useLazyPagination(filtered, {
    pageSize: 12,
    resetKey: `${activeCat}::${query}`,
  });

  const lightboxItems = useMemo<DestinationMedia[]>(
    () =>
      filtered.map((img) => ({
        id: img.id,
        url: img.imageUrl,
        caption: {
          en: `${img.title.en} — ${img.caption.en} (${img.locationLabel})`,
          fil: `${img.title.fil} — ${img.caption.fil} (${img.locationLabel})`,
        },
        alt: img.title,
      })),
    [filtered]
  );

  const selectCategory = (slug: string) => {
    const next = new URLSearchParams();
    if (slug !== 'all') next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-screen bg-ivory-50">
      <div className="bg-navy-900 text-white pt-26 sm:pt-30 pb-14 sm:pb-16 border-b border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-300 mb-2">
            <Images className="w-4 h-4" />
            <span>Visual Postcards of Angat</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold">
            Photo Gallery
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-2xl">
            Explore curated photography and featured snapshots from our parishes, river highlands,
            farms, festivals, and local products. Tap any photo for full-screen view.
          </p>

          <div className="mt-7 max-w-2xl">
            <div className="flex items-center bg-white rounded-2xl px-4 py-2 shadow-lg">
              <Search className="w-5 h-5 text-[#5A667D] shrink-0" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search photos or locations..."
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
            onClick={() => selectCategory('all')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer transition-all ${
              activeCat === 'all'
                ? 'bg-navy-900 text-gold-300 shadow-md'
                : 'bg-white text-[#33415C] hover:bg-[#F3EFE6] border border-[#E7E2D8]'
            }`}
          >
            All Photos ({publishedImages.length})
          </button>

          {categories.map((cat) => {
            const count = publishedImages.filter((i) => i.categorySlug === cat.slug).length;
            if (count === 0) return null;
            const active = activeCat === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => selectCategory(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'text-white shadow-md'
                    : 'bg-white text-[#33415C] hover:bg-[#F3EFE6] border border-[#E7E2D8]'
                }`}
                style={active ? { backgroundColor: cat.accentHex } : undefined}
              >
                {localize(cat.shortName)} ({count})
              </button>
            );
          })}
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4 auto-rows-[170px] sm:auto-rows-[210px]">
              {pagination.visibleItems.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => openLightbox(lightboxItems, idx)}
                  className="group relative rounded-2xl overflow-hidden bg-navy-900 border border-[#E5DFD3] shadow-xs hover:shadow-xl text-left cursor-pointer"
                >
                  <img
                    src={img.imageUrl}
                    alt={localize(img.title)}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/88 via-navy-950/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
                  <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <Expand className="w-3.5 h-3.5 text-gold-300" />
                  </span>
                  <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4">
                    <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-gold-300">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{img.locationLabel}</span>
                    </p>
                    <h2 className="font-editorial text-xs sm:text-base font-semibold text-white leading-tight truncate mt-0.5">
                      {localize(img.title)}
                    </h2>
                  </div>
                </button>
              ))}
            </div>

            <LazyPaginationFooter
              visibleCount={pagination.visibleCount}
              totalCount={pagination.totalCount}
              hasMore={pagination.hasMore}
              remaining={pagination.remaining}
              itemLabel="photos"
              onLoadMore={pagination.loadMore}
              sentinelRef={pagination.sentinelRef}
            />
          </>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-12 text-center max-w-lg mx-auto my-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-navy-900">
              No photos match your filter
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                selectCategory('all');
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
