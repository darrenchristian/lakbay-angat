import { useMemo, useState } from 'react';
import { Film, Play, RotateCcw, Search } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import { useLazyPagination } from '@/hooks/useLazyPagination';
import { LazyPaginationFooter } from '@/components/LazyPaginationFooter';
import type { FeaturedVideo } from '@/types/tourism';

export function VideosPage({ onPlayVideo }: { onPlayVideo: (video: FeaturedVideo) => void }) {
  const { localize } = useLanguage();
  const { publishedVideos } = useCms();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'reels' | 'linked'>('all');

  const filtered = useMemo(() => {
    return publishedVideos.filter((v) => {
      if (filter === 'reels' && v.isAutoLinked) return false;
      if (filter === 'linked' && !v.isAutoLinked) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return `${v.title.en} ${v.title.fil} ${v.description.en} ${v.categoryLabel.en}`
        .toLowerCase()
        .includes(q);
    });
  }, [publishedVideos, filter, query]);

  const pagination = useLazyPagination(filtered, {
    pageSize: 9,
    resetKey: `${filter}::${query}`,
  });

  return (
    <div className="min-h-screen bg-ivory-50">
      <div className="cinema-velvet-bg text-white pt-26 sm:pt-30 pb-14 sm:pb-16 border-b border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-300 mb-2">
            <Film className="w-4 h-4" />
            <span>Video Showcase Directory</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold">
            Videos of Angat
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-2xl">
            Watch the official tourism film, curated reels, and featured clips from Angat&apos;s
            destinations, festivals, and local producers.
          </p>

          <div className="mt-7 max-w-2xl">
            <div className="flex items-center bg-white rounded-2xl px-4 py-2 shadow-lg">
              <Search className="w-5 h-5 text-[#5A667D] shrink-0" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search videos or categories..."
                className="w-full px-3 py-2 text-sm sm:text-base text-[#141D2E] placeholder:text-[#5A667D] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
          {(
            [
              { key: 'all', label: `All Videos (${publishedVideos.length})` },
              { key: 'reels', label: 'Official & Featured Reels' },
              { key: 'linked', label: 'From Destinations & Events' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setFilter(opt.key)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer transition-all ${
                filter === opt.key
                  ? 'bg-navy-900 text-gold-300 shadow-md'
                  : 'bg-white text-[#33415C] hover:bg-[#F3EFE6] border border-[#E7E2D8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagination.visibleItems.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => onPlayVideo(vid)}
                  className="group flex flex-col rounded-3xl overflow-hidden bg-navy-900 border border-white/15 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all text-left cursor-pointer"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black">
                    <img
                      src={vid.thumbnailUrl}
                      alt={localize(vid.title)}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-navy-950/35 group-hover:bg-navy-950/15 transition-colors flex items-center justify-center">
                      <span className="w-13 h-13 rounded-full bg-gold-400 text-navy-950 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/70 text-[11px] font-mono text-white">
                      {vid.durationLabel}
                    </span>
                  </div>
                  <div className="p-5 space-y-1.5 flex-1">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-gold-300">
                      {localize(vid.categoryLabel)}
                    </span>
                    <h2 className="font-editorial text-lg font-semibold text-white group-hover:text-gold-300 transition-colors line-clamp-1">
                      {localize(vid.title)}
                    </h2>
                    <p className="text-xs sm:text-sm text-white/75 line-clamp-2 leading-relaxed">
                      {localize(vid.sourceOriginLabel || vid.description)}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <LazyPaginationFooter
              visibleCount={pagination.visibleCount}
              totalCount={pagination.totalCount}
              hasMore={pagination.hasMore}
              remaining={pagination.remaining}
              itemLabel="videos"
              onLoadMore={pagination.loadMore}
              sentinelRef={pagination.sentinelRef}
            />
          </>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-12 text-center max-w-lg mx-auto my-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-navy-900">
              No videos match your filter
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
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
