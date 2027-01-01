import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { DestinationCard } from '@/components/DestinationCard';
import { LazyPaginationFooter } from '@/components/LazyPaginationFooter';
import { useLazyPagination } from '@/hooks/useLazyPagination';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import type { CategorySlug } from '@/types/tourism';

export function DestinationsPage() {
  const { t, localize } = useLanguage();
  const { categories, publishedDestinations, getCategoryCounts, getFilteredDestinations } = useCms();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCat = searchParams.get('category') ?? 'all';
  const query = searchParams.get('q') ?? '';

  const counts = getCategoryCounts();
  const allCount = publishedDestinations.length;

  const activeCategory: CategorySlug | 'all' = categories.some((c) => c.slug === rawCat)
    ? (rawCat as CategorySlug)
    : 'all';

  const filtered = useMemo(
    () =>
      getFilteredDestinations({
        categorySlug: activeCategory,
        query,
      }),
    [activeCategory, query, getFilteredDestinations]
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((cat) => [cat.slug, cat])),
    [categories]
  );

  const pagination = useLazyPagination(filtered, {
    pageSize: 9,
    resetKey: `${activeCategory}::${query}`,
  });

  const updateFilter = (nextCat: string, nextQuery: string) => {
    const next = new URLSearchParams();
    if (nextCat && nextCat !== 'all') next.set('category', nextCat);
    if (nextQuery.trim()) next.set('q', nextQuery);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-screen bg-ivory-50">
      {/* Header Banner */}
      <div className="bg-navy-900 text-white pt-26 sm:pt-30 pb-14 sm:pb-16 border-b border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300 mb-2">
            {t.directory.eyebrow}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold">
            {t.directory.title}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-2xl">
            {t.directory.subtitle}
          </p>

          {/* Search Input */}
          <div className="mt-7 max-w-2xl">
            <div className="flex items-center bg-white rounded-2xl px-4 py-2 shadow-lg">
              <Search className="w-5 h-5 text-[#5A667D] shrink-0" />
              <input
                type="search"
                value={query}
                onChange={(e) => updateFilter(activeCategory, e.target.value)}
                placeholder={t.directory.searchPlaceholder}
                aria-label={t.directory.searchPlaceholder}
                className="w-full px-3 py-2 text-sm sm:text-base text-[#141D2E] placeholder:text-[#5A667D] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar & Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
          <button
            type="button"
            onClick={() => updateFilter('all', query)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-navy-900 text-gold-300 shadow-md'
                : 'bg-white text-[#33415C] hover:bg-[#F3EFE6] border border-[#E7E2D8]'
            }`}
          >
            {t.sections.allCategories} ({allCount})
          </button>

          {categories.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateFilter(cat.slug, query)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'text-white shadow-md'
                    : 'bg-white text-[#33415C] hover:bg-[#F3EFE6] border border-[#E7E2D8]'
                }`}
                style={isSelected ? { backgroundColor: cat.accentHex } : undefined}
              >
                {localize(cat.shortName)} ({counts[cat.slug]})
              </button>
            );
          })}
        </div>

        <p className="text-xs sm:text-sm font-medium text-[#5A667D] mb-6">
          {t.directory.resultsShowing}{' '}
          <strong className="text-[#0B2259]">{pagination.visibleCount}</strong> {t.directory.of}{' '}
          {filtered.length} {t.directory.destinationsWord}
        </p>

        {filtered.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagination.visibleItems.map((dest) => (
                <DestinationCard
                  key={dest.id}
                  destination={dest}
                  category={categoryMap.get(dest.categorySlug)}
                />
              ))}
            </div>
            <LazyPaginationFooter
              visibleCount={pagination.visibleCount}
              totalCount={pagination.totalCount}
              hasMore={pagination.hasMore}
              remaining={pagination.remaining}
              itemLabel="destinations"
              onLoadMore={pagination.loadMore}
              sentinelRef={pagination.sentinelRef}
            />
          </>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-12 text-center max-w-lg mx-auto my-8">
            <h2 className="font-editorial text-2xl font-semibold text-[#0B2259]">
              {t.directory.emptyTitle}
            </h2>
            <p className="mt-2 text-sm text-[#5A667D]">{t.directory.emptyDesc}</p>
            <button
              type="button"
              onClick={() => updateFilter('all', '')}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B2259] text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.directory.resetFilters}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
