import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Expand,
  ExternalLink,
  Megaphone,
  Pin,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import { useLightbox } from '@/context/LightboxContext';
import { useLazyPagination } from '@/hooks/useLazyPagination';
import { LazyPaginationFooter } from '@/components/LazyPaginationFooter';
import { OFFICIAL_FB_PAGE_URL } from '@/services/facebookSyncService';
import type { DestinationMedia, FeaturedVideo } from '@/types/tourism';

export function AnnouncementsPage({
  onPlayVideo,
}: {
  onPlayVideo?: (video: FeaturedVideo) => void;
}) {
  const { localize } = useLanguage();
  const { state, publishedAnnouncements } = useCms();
  const { openLightbox } = useLightbox();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pinned' | 'facebook'>('all');

  const pageUrl =
    state.settings.facebookIntegration?.pageUrl ||
    state.settings.footer.facebookUrl ||
    OFFICIAL_FB_PAGE_URL;

  const filtered = useMemo(() => {
    return publishedAnnouncements.filter((item) => {
      const isFb = item.source === 'facebook' || Boolean(item.facebookPostUrl);
      if (filter === 'pinned' && !item.pinned && !item.featured) return false;
      if (filter === 'facebook' && !isFb) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return `${item.title.en} ${item.title.fil} ${item.body.en} ${item.tag.en} ${item.eventDate}`
        .toLowerCase()
        .includes(q);
    });
  }, [publishedAnnouncements, filter, query]);

  const pagination = useLazyPagination(filtered, {
    pageSize: 9,
    resetKey: `${filter}::${query}`,
  });

  return (
    <div className="min-h-screen bg-ivory-50">
      <div className="bg-navy-900 text-white pt-26 sm:pt-30 pb-14 sm:pb-16 border-b border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-300 mb-2">
              <Megaphone className="w-4 h-4" />
              <span>Tourism Advisories &amp; Events</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-semibold">
              Announcements &amp; Updates
            </h1>
            <p className="mt-3 text-base sm:text-lg text-white/80">
              All official notices, festival schedules, harvest seasons, and visitor advisories from
              the Municipal Tourism Office of Angat.
            </p>
            <div className="mt-6 max-w-xl">
              <div className="flex items-center bg-white rounded-2xl px-4 py-2 shadow-lg">
                <Search className="w-5 h-5 text-[#5A667D] shrink-0" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search announcements, events, or advisories..."
                  className="w-full px-3 py-2 text-sm sm:text-base text-[#141D2E] placeholder:text-[#5A667D] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1877F2] hover:bg-[#1465D1] text-white text-xs sm:text-sm font-bold shadow-md self-start lg:self-auto"
          >
            <span>Follow @angat.tourism</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
          {(
            [
              { key: 'all', label: `All Updates (${publishedAnnouncements.length})` },
              { key: 'pinned', label: 'Pinned & Featured' },
              { key: 'facebook', label: 'From Facebook' },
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pagination.visibleItems.map((item) => {
                const isFb = item.source === 'facebook' || Boolean(item.facebookPostUrl);
                const fullGallery: DestinationMedia[] = [
                  ...(item.imageUrl
                    ? [
                        {
                          id: `${item.id}-cover`,
                          url: item.imageUrl,
                          caption: item.title,
                          alt: item.title,
                        },
                      ]
                    : []),
                  ...(item.gallery ?? []),
                ];

                return (
                  <article
                    key={item.id}
                    className={`flex flex-col rounded-3xl overflow-hidden border transition-all ${
                      item.pinned
                        ? 'bg-navy-900 text-white border-gold-400/65 shadow-xl'
                        : 'bg-white text-ink-900 border-[#E5DFD3] shadow-xs hover:shadow-lg'
                    }`}
                  >
                    {item.imageUrl && (
                      <button
                        type="button"
                        onClick={() => openLightbox(fullGallery, 0)}
                        className="relative aspect-[16/10] w-full overflow-hidden bg-navy-950 block cursor-pointer"
                      >
                        <img
                          src={item.imageUrl}
                          alt={localize(item.title)}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                        <span
                          className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            item.pinned
                              ? 'bg-gold-400 text-navy-950'
                              : isFb
                              ? 'bg-[#1877F2] text-white'
                              : 'bg-navy-900/85 text-gold-300'
                          }`}
                        >
                          {item.pinned && <Pin className="w-3 h-3" />}
                          <span>{item.pinned ? 'Pinned Advisory' : localize(item.tag)}</span>
                        </span>
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/55 border border-white/25 text-[10px] font-bold text-white">
                          <Expand className="w-3 h-3 text-gold-300" />
                          {item.gallery && item.gallery.length > 0 && (
                            <span>+{item.gallery.length}</span>
                          )}
                        </span>
                      </button>
                    )}

                    <div className="p-6 flex-1 flex flex-col">
                      <div
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold mb-2 ${
                          item.pinned ? 'text-gold-300' : 'text-[#B88424]'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.eventDate}</span>
                      </div>

                      <h2 className="font-editorial text-xl font-semibold leading-snug">
                        {localize(item.title)}
                      </h2>
                      <p
                        className={`mt-2.5 text-sm leading-relaxed flex-1 ${
                          item.pinned ? 'text-white/82' : 'text-[#2D3B55]'
                        }`}
                      >
                        {localize(item.body)}
                      </p>

                      <div className="mt-5 pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
                        {item.ctaUrl && item.ctaLabel ? (
                          item.ctaUrl.startsWith('http') ? (
                            <a
                              href={item.ctaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                                item.pinned ? 'text-gold-400' : 'text-[#1877F2]'
                              }`}
                            >
                              <span>{localize(item.ctaLabel)}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <Link
                              to={item.ctaUrl}
                              className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                                item.pinned ? 'text-gold-400' : 'text-navy-900'
                              }`}
                            >
                              <span>{localize(item.ctaLabel)}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )
                        ) : (
                          <span />
                        )}

                        {item.videos && item.videos.length > 0 && onPlayVideo && (
                          <button
                            type="button"
                            onClick={() => {
                              const first = item.videos![0];
                              onPlayVideo({
                                id: `ann-vid-${item.id}-${first.id}`,
                                slug: `${item.slug}-${first.id}`,
                                title: first.title,
                                description: first.description || item.body,
                                categoryLabel: { en: 'Event & Advisory', fil: 'Kaganapan at Abiso' },
                                durationLabel: first.durationLabel || '00:30',
                                thumbnailUrl: first.thumbnailUrl || item.imageUrl || '/images/media/cinema-festival-dance.jpg',
                                sourceType: first.sourceType,
                                sourceUrl: first.sourceUrl,
                                startSeconds: first.startSeconds ?? 0,
                                status: 'published',
                              });
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400 text-navy-950 text-[11px] font-bold cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Watch Video</span>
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
              itemLabel="announcements"
              onLoadMore={pagination.loadMore}
              sentinelRef={pagination.sentinelRef}
            />
          </>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E7E2D8] p-12 text-center max-w-lg mx-auto my-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-navy-900">
              No announcements match your filter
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
