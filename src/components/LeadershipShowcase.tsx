import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Quote, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCms } from '@/context/CmsContext';
import { BrandLogoBadge } from '@/components/BrandLogoBadge';
import { buildLeadershipShowcaseRows, resolveCutoutHierarchyTier } from '@/lib/cutoutHierarchy';
import type { OfficialRecord } from '@/types/tourism';

export function LeadershipShowcase({ sectionNumber = '05' }: { sectionNumber?: string }) {
  const { t, localize } = useLanguage();
  const { state } = useCms();
  const prefersReducedMotion = useReducedMotion();
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const officials = state.officials;
  const { logos, municipality } = state.settings;

  const { leadershipRow, teamRow } = useMemo(
    () => buildLeadershipShowcaseRows(officials),
    [officials]
  );

  useEffect(() => {
    let clearTimer: number | undefined;

    const checkHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash.startsWith('official-')) {
        setHighlightedId(hash);
        if (clearTimer) window.clearTimeout(clearTimer);
        clearTimer = window.setTimeout(() => setHighlightedId(null), 2600);
      }
    };

    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => {
      window.removeEventListener('hashchange', checkHash);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, []);

  if (officials.length === 0) return null;

  const renderCard = (
    official: OfficialRecord,
    idx: number,
    extraClass = ''
  ) => {
    const isMayor = resolveCutoutHierarchyTier(official) === 'mayor';
    const anchorId = `official-${official.id}`;
    const isHighlighted = highlightedId === anchorId;

    return (
      <motion.div
        key={official.id}
        id={anchorId}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.5, delay: Math.min(idx * 0.06, 0.3) }}
        className={`${extraClass} group flex flex-col scroll-mt-28`}
      >
        <div
          className={`relative flex items-end justify-center px-2 ${
            isMayor ? 'h-72 sm:h-84' : 'h-64 sm:h-72'
          }`}
        >
          <div
            className={`absolute bottom-0 w-52 h-52 rounded-full blur-2xl pointer-events-none transition-opacity duration-500 ${
              isMayor || isHighlighted
                ? 'bg-gradient-to-t from-[var(--theme-accent-gold)]/35 via-[#56CCF2]/20 to-transparent opacity-95'
                : 'bg-gradient-to-t from-[var(--theme-accent-blue)]/35 to-transparent opacity-75 group-hover:opacity-100'
            }`}
          />

          <div
            className={`absolute bottom-0 inset-x-6 h-3 rounded-t-full ${
              isMayor || isHighlighted
                ? 'bg-gradient-to-r from-[#B88424] via-[var(--theme-accent-gold-light)] to-[#B88424]'
                : 'bg-gradient-to-r from-[#18429E] via-[#56CCF2]/70 to-[#18429E]'
            }`}
          />

          <div className="relative z-10 h-full w-full flex items-end justify-center pb-1">
            <img
              src={official.cutoutImageUrl}
              alt={official.name}
              loading="lazy"
              className="h-full w-auto max-w-[92%] mx-auto object-contain object-bottom cardboard-cutout-img select-none transition-transform duration-500 group-hover:scale-[1.03] group-hover:-translate-y-1"
            />
          </div>
        </div>

        <div
          className={`relative rounded-3xl p-5 sm:p-7 flex-1 transition-all duration-300 ${
            isHighlighted
              ? 'bg-[var(--theme-navy-primary)] border-2 border-[var(--theme-accent-gold)] ring-4 ring-[var(--theme-accent-gold)]/35 shadow-[0_24px_65px_-10px_rgba(245,196,49,0.45)]'
              : isMayor
              ? 'bg-[var(--theme-navy-primary)] border-2 border-[var(--theme-accent-gold)]/65 shadow-[0_24px_60px_-15px_rgba(245,196,49,0.22)]'
              : 'bg-[var(--theme-navy-primary)]/80 border border-white/15 hover:border-[#56CCF2]/45 shadow-xl'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                isMayor || isHighlighted
                  ? 'bg-[var(--theme-accent-gold)] text-[var(--theme-navy-dark)]'
                  : 'bg-white/10 text-[var(--theme-accent-gold-light)] border border-white/15'
              }`}
            >
              {isMayor && <Sparkles className="w-3 h-3" />}
              <span>{localize(official.officeBadge)}</span>
            </span>

            {official.isPlaceholder && (
              <span className="text-[10px] font-medium text-white/55 italic">
                {t.sections.placeholderNote}
              </span>
            )}
          </div>

          <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-white leading-snug">
            {official.name}
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-[#56CCF2] mt-0.5">
            {localize(official.roleTitle)}
          </p>

          <div className="mt-4 pt-4 border-t border-white/10 relative">
            <Quote className="w-4 h-4 text-[var(--theme-accent-gold)]/70 mb-1.5" />
            <p className="text-sm text-white/85 leading-relaxed italic">
              “{localize(official.welcomeQuote)}”
            </p>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <section
      id="leadership"
      className="relative py-12 sm:py-26 bg-[var(--theme-navy-dark)] text-white overflow-hidden scroll-mt-24"
    >
      <div className="absolute top-0 inset-x-0 h-px gold-rule" />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full bg-[var(--theme-accent-blue)]/25 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-[420px] h-[280px] rounded-full bg-[var(--theme-accent-gold)]/12 blur-[110px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="font-editorial italic text-lg text-[var(--theme-accent-gold)]">
                {sectionNumber}
              </span>
              <span className="h-px w-8 bg-[var(--theme-accent-gold)]/60" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--theme-accent-gold-light)]">
                {t.sections.leadershipEyebrow}
              </span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-white">
              {t.sections.leadershipTitle}
            </h2>
            <p className="mt-3.5 text-sm sm:text-lg text-white/75 leading-relaxed">
              {t.sections.leadershipDesc}
            </p>
          </div>

          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 self-start lg:self-auto">
            <img
              src={logos.angatSeal}
              alt="Official Seal of Bayan ng Angat, Bulacan"
              className="w-10 h-10 shrink-0 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
            />
            {logos.tourismOffice && (
              <BrandLogoBadge
                src={logos.tourismOffice}
                alt="Angat Tourism Office"
                backdrop={state.settings.navbarLogo?.backdrop}
                contourScale={0.55}
                imgClassName="h-10 w-auto"
              />
            )}
            <div className="leading-tight pr-1">
              <p className="text-xs font-bold text-white">{municipality}</p>
              <p className="text-[11px] text-[var(--theme-accent-gold-light)]">Est. 1683</p>
            </div>
          </div>
        </div>

        {/* Row 1: Tourism Officer (left) · Municipal Mayor (center, elevated) · Councilor (right) */}
        {leadershipRow.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-5 lg:gap-7 items-end">
            {leadershipRow.map((official, idx) => {
              const isMayor = resolveCutoutHierarchyTier(official) === 'mayor';
              return renderCard(official, idx, isMayor ? 'order-first md:order-none' : '');
            })}
          </div>
        )}

        {/* Row 2: Tourism Staff & CSO Partners centered neatly below officials */}
        {teamRow.length > 0 && (
          <div className="mt-12 sm:mt-16 flex flex-wrap justify-center gap-8 lg:gap-7 items-end">
            {teamRow.map((official, idx) =>
              renderCard(
                official,
                leadershipRow.length + idx,
                'w-full md:w-[calc(50%-0.75rem)] lg:w-[calc((100%-3.5rem)/3)]'
              )
            )}
          </div>
        )}
      </div>

      <div className="absolute bottom-0 inset-x-0 h-px gold-rule" />
    </section>
  );
}
