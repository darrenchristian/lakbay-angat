import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Expand, History } from 'lucide-react';
import type { DestinationMedia, HeritageMilestone } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';
import { useLightbox } from '@/context/LightboxContext';

interface HeritageTimelineProps {
  milestones: HeritageMilestone[];
  eyebrow?: string;
  title?: string;
  description?: string;
  sectionNumber?: string;
}

export function HeritageTimeline({
  milestones,
  eyebrow,
  title,
  description,
  sectionNumber = '06',
}: HeritageTimelineProps) {
  const { t, localize } = useLanguage();
  const { openLightbox } = useLightbox();
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState(milestones[0]?.id ?? '');

  const activeMilestone = milestones.find((m) => m.id === activeId) ?? milestones[0];
  if (!activeMilestone) return null;

  const milestoneMedia: DestinationMedia[] = milestones.map((m) => ({
    id: m.id,
    url: m.imageUrl,
    caption: {
      en: `${m.eraLabel} — ${m.title.en}`,
      fil: `${m.eraLabel} — ${m.title.fil}`,
    },
    alt: m.title,
  }));

  return (
    <section className="py-12 sm:py-24 bg-[#F3EFE6] border-y border-[#E7E2D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-navy-900/8 text-navy-900 text-xs font-bold uppercase tracking-widest mb-3">
            <span className="font-editorial italic text-sm text-[#B88424]">{sectionNumber}</span>
            <History className="w-3.5 h-3.5 text-[#B88424]" />
            <span>{eyebrow || t.sections.timelineEyebrow}</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-navy-900">
            {title || t.sections.timelineTitle}
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#33415C]">
            {description || t.sections.timelineDesc}
          </p>
        </div>

        {/* Interactive Era Selector Pills */}
        <div className="relative flex items-center justify-start sm:justify-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar pb-2 mb-8">
          {milestones.map((m) => {
            const isActive = m.id === activeMilestone.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveId(m.id)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-navy-900 text-gold-300 shadow-lg scale-105'
                    : 'bg-white text-[#33415C] hover:bg-navy-900/10 border border-[#E7E2D8]'
                }`}
              >
                {m.eraLabel}
              </button>
            );
          })}
        </div>

        {/* Active Milestone Editorial Spread */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeMilestone.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-[#E7E2D8] shadow-lg"
          >
            <button
              type="button"
              onClick={() => {
                const idx = milestones.findIndex((m) => m.id === activeMilestone.id);
                openLightbox(milestoneMedia, Math.max(0, idx));
              }}
              aria-label={`View ${localize(activeMilestone.title)} photo full-screen`}
              className="group relative lg:col-span-6 aspect-[16/10] w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#0B2259] block cursor-pointer"
            >
              <img
                src={activeMilestone.imageUrl}
                alt={localize(activeMilestone.title)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm border border-white/25 flex items-center justify-center">
                <Expand className="w-3.5 h-3.5 text-gold-300" />
              </span>
            </button>

            <div className="lg:col-span-6 space-y-4 sm:px-3">
              <span className="inline-block font-editorial text-3xl sm:text-4xl font-bold text-[#B88424]">
                {activeMilestone.eraLabel}
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 leading-snug">
                {localize(activeMilestone.title)}
              </h3>
              <p className="text-base text-[#33415C] leading-relaxed">
                {localize(activeMilestone.narrative)}
              </p>
              {activeMilestone.destinationSlug && (
                <div className="pt-2">
                  <Link
                    to={`/destinations/${activeMilestone.destinationSlug}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-navy-900 hover:opacity-92 text-white text-xs sm:text-sm font-bold transition-opacity"
                  >
                    <span>{t.destination.viewDetails}</span>
                    <ArrowRight className="w-4 h-4 text-gold-300" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
