import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Expand,
  ExternalLink,
  Megaphone,
  Pin,
  Play,
  Share2,
} from 'lucide-react';
import type { Announcement, DestinationMedia, FeaturedVideo } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';
import { useCms } from '@/context/CmsContext';
import { useLightbox } from '@/context/LightboxContext';
import {
  OFFICIAL_FB_PAGE_URL,
  buildFacebookPageEmbedUrl,
} from '@/services/facebookSyncService';

interface AnnouncementsSectionProps {
  announcements: Announcement[];
  onPlayVideo?: (video: FeaturedVideo) => void;
}

function FacebookIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.9h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94z" />
    </svg>
  );
}

export function AnnouncementsSection({ announcements, onPlayVideo }: AnnouncementsSectionProps) {
  const { t, localize } = useLanguage();
  const { state } = useCms();
  const { openLightbox } = useLightbox();
  const prefersReducedMotion = useReducedMotion();
  const [mobileEmbedOpen, setMobileEmbedOpen] = useState(false);

  const photoAnnouncements = announcements.slice(0, 6).filter((a) => Boolean(a.imageUrl));
  const previewAnnouncements = announcements.slice(0, 6);
  const announcementMedia: DestinationMedia[] = photoAnnouncements.map((a) => ({
    id: a.id,
    url: a.imageUrl!,
    caption: {
      en: `${a.title.en} (${a.eventDate})`,
      fil: `${a.title.fil} (${a.eventDate})`,
    },
    alt: a.title,
  }));

  const fbConfig = state.settings.facebookIntegration;
  const pageUrl = fbConfig?.pageUrl || state.settings.footer.facebookUrl || OFFICIAL_FB_PAGE_URL;
  const pageHandle = fbConfig?.pageHandle || '@angat.tourism';
  const showEmbedFeed = fbConfig?.showEmbedFeed !== false;
  const tourismLogo = state.settings.logos.tourismOffice;

  if (!announcements.length && !showEmbedFeed) return null;

  const embedUrl = buildFacebookPageEmbedUrl(pageUrl, 480);

  return (
    <section
      id="announcements"
      className="py-12 sm:py-20 bg-[var(--theme-card-bg)] border-b border-[#E5DFD3] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5 mb-6 sm:mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 mb-2">
              <Megaphone className="w-4 h-4 text-[#B88424]" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#B88424]">
                {t.sections.announcementsEyebrow}
              </span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-navy-900">
              {t.sections.announcementsTitle}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-ink-500 leading-relaxed">
              {t.sections.announcementsDesc}
            </p>
          </div>

          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1877F2] hover:bg-[#1465D1] text-white text-xs sm:text-sm font-bold shadow-md transition-colors self-start md:self-auto shrink-0"
          >
            <FacebookIcon className="w-4 h-4" />
            <span>Follow {pageHandle}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-85" />
          </a>
        </div>

        <div className={showEmbedFeed ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start' : ''}>
          {/* Native Curated Announcement Cards */}
          <div className={showEmbedFeed ? 'lg:col-span-8' : ''}>
            {announcements.length > 1 && (
              <div className="flex md:hidden items-center justify-end mb-2">
                <span className="text-[11px] font-medium text-ink-500">{t.hero.swipeHint} →</span>
              </div>
            )}
            <div
              className={`flex md:grid ${
                showEmbedFeed ? 'md:grid-cols-2' : 'md:grid-cols-3'
              } gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-2 md:pb-0`}
            >
              {previewAnnouncements.map((item, idx) => {
                const isFb = item.source === 'facebook' || Boolean(item.facebookPostUrl);
                return (
                  <motion.article
                    key={item.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                    className={`snap-start shrink-0 w-[78vw] max-w-[285px] md:w-auto md:max-w-none flex flex-col rounded-2xl sm:rounded-3xl overflow-hidden border transition-all duration-300 ${
                      item.pinned
                        ? 'bg-navy-900 text-white border-gold-400/65 shadow-xl'
                        : 'bg-ivory-50 text-ink-900 border-[#E5DFD3] shadow-xs hover:shadow-lg'
                    }`}
                  >
                    {item.imageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          if (item.gallery && item.gallery.length > 0) {
                            const fullGallery: DestinationMedia[] = [
                              {
                                id: `${item.id}-cover`,
                                url: item.imageUrl!,
                                caption: item.title,
                                alt: item.title,
                              },
                              ...item.gallery,
                            ];
                            openLightbox(fullGallery, 0);
                          } else {
                            const pos = photoAnnouncements.findIndex((p) => p.id === item.id);
                            openLightbox(announcementMedia, Math.max(0, pos));
                          }
                        }}
                        aria-label={`View ${localize(item.title)} image full-screen`}
                        className="relative aspect-[16/10] w-full overflow-hidden bg-navy-950 block cursor-pointer group/img"
                      >
                        <img
                          src={item.imageUrl}
                          alt={localize(item.title)}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" />
                        <span
                          className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            item.pinned
                              ? 'bg-gold-400 text-navy-950'
                              : isFb
                              ? 'bg-[#1877F2] text-white'
                              : 'bg-navy-900/85 text-gold-300 backdrop-blur-sm'
                          }`}
                        >
                          {item.pinned ? (
                            <Pin className="w-3 h-3" />
                          ) : isFb ? (
                            <FacebookIcon className="w-3 h-3" />
                          ) : null}
                          <span>{item.pinned ? t.sections.pinnedLabel : localize(item.tag)}</span>
                        </span>
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/25 text-[10px] font-bold text-white">
                          <Expand className="w-3 h-3 text-gold-300" />
                          {item.gallery && item.gallery.length > 0 && (
                            <span>+{item.gallery.length}</span>
                          )}
                        </span>
                      </button>
                    )}

                    <div className="p-4 sm:p-6 flex-1 flex flex-col">
                      <div
                        className={`flex items-center justify-between gap-2 text-xs font-semibold mb-2 ${
                          item.pinned ? 'text-gold-300' : 'text-[#B88424]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.eventDate}</span>
                        </span>
                        {isFb && !item.imageUrl && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#1877F2]">
                            <Share2 className="w-3 h-3" /> Facebook
                          </span>
                        )}
                      </div>

                      <h3
                        className={`font-editorial text-lg sm:text-xl font-semibold leading-snug ${
                          item.pinned ? 'text-white' : 'text-navy-900'
                        }`}
                      >
                        {localize(item.title)}
                      </h3>

                      <p
                        className={`mt-1.5 sm:mt-2.5 text-xs sm:text-sm leading-relaxed flex-1 line-clamp-3 sm:line-clamp-4 ${
                          item.pinned ? 'text-white/82' : 'text-[#2D3B55]'
                        }`}
                      >
                        {localize(item.body)}
                      </p>

                      {((item.ctaUrl && item.ctaLabel) || (item.videos && item.videos.length > 0)) && (
                        <div className="mt-5 pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
                          {item.ctaUrl && item.ctaLabel ? (
                            item.ctaUrl.startsWith('http') ? (
                              <a
                                href={item.ctaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                                  item.pinned
                                    ? 'text-gold-400 hover:text-gold-300'
                                    : isFb
                                    ? 'text-[#1877F2] hover:underline'
                                    : 'text-navy-900 hover:text-azure-600'
                                }`}
                              >
                                <span>{localize(item.ctaLabel)}</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            ) : (
                              <Link
                                to={item.ctaUrl}
                                className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                                  item.pinned
                                    ? 'text-gold-400 hover:text-gold-300'
                                    : 'text-navy-900 hover:text-azure-600'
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
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gold-400 text-navy-950 text-[11px] font-bold hover:bg-gold-300 cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>Watch Video{item.videos.length > 1 ? ` (${item.videos.length})` : ''}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>

            <div className="mt-5 flex justify-start">
              <Link
                to="/announcements"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-navy-900 hover:opacity-92 text-gold-300 text-xs sm:text-sm font-bold shadow-sm transition-all"
              >
                <span>
                  Browse All Announcements
                  {announcements.length > 6 ? ` (${announcements.length})` : ''}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Live Official @angat.tourism Facebook Card (Compact on Mobile, Full Feed on Desktop) */}
          {showEmbedFeed && (
            <aside className="lg:col-span-4">
              {/* Mobile / Tablet Compact Social Card (avoids blank/clipped 480px iframe) */}
              <div className="lg:hidden rounded-3xl overflow-hidden bg-navy-900 text-white border border-gold-400/40 shadow-lg">
                <div className="p-4 flex items-center gap-3.5">
                  {tourismLogo ? (
                    <img
                      src={tourismLogo}
                      alt="Angat Tourism Office"
                      className="w-12 h-12 rounded-2xl object-contain bg-white/10 p-1 shrink-0"
                    />
                  ) : (
                    <span className="w-11 h-11 rounded-full bg-[#1877F2] text-white flex items-center justify-center shrink-0">
                      <FacebookIcon className="w-5 h-5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-gold-300">
                      <FacebookIcon className="w-3.5 h-3.5 text-[#5CA4FF]" />
                      <span className="truncate">{pageHandle}</span>
                    </div>
                    <p className="font-editorial text-base font-semibold leading-snug text-white">
                      Municipal Tourism Office - Angat
                    </p>
                    <p className="text-[11px] text-white/70 leading-snug mt-0.5">
                      Latest advisories, fiesta schedules &amp; photo updates.
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 flex flex-wrap items-center gap-2">
                  <a
                    href={pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#1877F2] hover:bg-[#1465D1] text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    <FacebookIcon className="w-3.5 h-3.5" />
                    <span>Open Facebook Page</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setMobileEmbedOpen((v) => !v)}
                    className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white/90 text-xs font-semibold border border-white/15 cursor-pointer"
                  >
                    <span>{mobileEmbedOpen ? 'Hide feed' : 'Preview feed'}</span>
                    {mobileEmbedOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {mobileEmbedOpen && (
                  <div className="bg-white border-t border-white/10">
                    <iframe
                      title="Municipal Tourism Office - Angat Facebook Feed Preview"
                      src={embedUrl}
                      width="100%"
                      height="380"
                      style={{ border: 'none', overflow: 'hidden', width: '100%', minHeight: 380 }}
                      scrolling="no"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>

              {/* Desktop Full Framed Live Feed */}
              <div className="hidden lg:block rounded-3xl overflow-hidden bg-navy-950 border border-gold-400/40 shadow-xl">
                <div className="px-5 py-3.5 bg-navy-900 border-b border-white/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center shrink-0">
                      <FacebookIcon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        Live from {pageHandle}
                      </p>
                      <p className="text-[10px] text-gold-300 truncate">
                        Municipal Tourism Office - Angat
                      </p>
                    </div>
                  </div>
                  <a
                    href={pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open @angat.tourism on Facebook"
                    className="text-white/75 hover:text-gold-300 p-1 shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="bg-white min-h-[480px] flex flex-col">
                  <iframe
                    title="Municipal Tourism Office - Angat Facebook Feed"
                    src={embedUrl}
                    width="100%"
                    height="480"
                    style={{ border: 'none', overflow: 'hidden', width: '100%', minHeight: 480 }}
                    scrolling="no"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    loading="lazy"
                  />
                </div>

                <div className="px-5 py-3 bg-navy-900 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-white/65">Feed blocked by browser?</span>
                  <a
                    href={pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-gold-300 hover:underline shrink-0"
                  >
                    <span>Open full page</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
