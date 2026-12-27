import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Landmark, Mountain, Sprout, Trees, UtensilsCrossed } from 'lucide-react';
import type { Category, CategorySlug } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';

interface CategoryBentoProps {
  categories: Category[];
  counts: Record<CategorySlug, number>;
}

const iconMap = {
  Landmark,
  Mountain,
  Sprout,
  Trees,
  UtensilsCrossed,
} as const;

export function CategoryBento({ categories, counts }: CategoryBentoProps) {
  const { t, localize } = useLanguage();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="py-12 sm:py-24 editorial-grid-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-6 sm:mb-12">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-2.5">
              <span className="font-editorial italic text-lg text-[#B88424]">01</span>
              <span className="h-px w-8 bg-[#B88424]/50" />
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#B88424]">
                {t.sections.pillarsEyebrow}
              </p>
            </div>
            <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-navy-900 tracking-tight">
              {t.sections.pillarsTitle}
            </h2>
            <p className="mt-2.5 sm:mt-3.5 text-sm sm:text-lg text-[#2D3B55] leading-relaxed">
              {t.sections.pillarsDesc}
            </p>
          </div>
          <span className="md:hidden text-[11px] font-medium text-ink-500 self-end shrink-0">
            {t.hero.swipeHint} →
          </span>
        </div>

        {/* Horizontal Swipe Rail on Mobile, Asymmetric Magazine Bento Grid on Desktop */}
        <div className="flex md:grid md:grid-cols-6 lg:grid-cols-12 gap-4 md:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-2 md:pb-0">
          {categories.map((cat, idx) => {
            const Icon = iconMap[cat.iconName];
            const count = counts[cat.slug] ?? 0;

            const spanClass =
              idx === 0
                ? 'snap-start shrink-0 w-[74vw] max-w-[265px] md:w-auto md:max-w-none md:col-span-6 lg:col-span-7 min-h-[215px] sm:min-h-[390px]'
                : idx === 1
                ? 'snap-start shrink-0 w-[74vw] max-w-[265px] md:w-auto md:max-w-none md:col-span-6 lg:col-span-5 min-h-[215px] sm:min-h-[390px]'
                : 'snap-start shrink-0 w-[74vw] max-w-[265px] md:w-auto md:max-w-none md:col-span-2 lg:col-span-4 min-h-[215px] sm:min-h-[320px]';

            return (
              <motion.div
                key={cat.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className={spanClass}
              >
                <Link
                  to={`/categories/${cat.slug}`}
                  className="group relative flex flex-col justify-between h-full w-full rounded-3xl overflow-hidden shadow-md hover:shadow-2xl border border-[#E7E2D8] transition-all duration-500"
                >
                  <img
                    src={cat.heroImage}
                    alt={localize(cat.name)}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#061333]/92 via-[#061333]/38 to-[#061333]/20 group-hover:from-[#061333]/95 transition-colors" />

                  {/* Top Row Badges */}
                  <div className="relative z-10 p-4 sm:p-6 flex items-center justify-between">
                    <span
                      className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[10.5px] sm:text-xs font-bold text-white shadow-sm backdrop-blur-md border border-white/20"
                      style={{ backgroundColor: `${cat.accentHex}D9` }}
                    >
                      <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F2D28B]" />
                      <span>
                        {count} {count === 1 ? 'Collection' : 'Landmarks'}
                      </span>
                    </span>

                    <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/15 group-hover:bg-gold-400 text-white group-hover:text-navy-950 backdrop-blur-md flex items-center justify-center transition-all duration-300 group-hover:rotate-12">
                      <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </span>
                  </div>

                  {/* Bottom Text */}
                  <div className="relative z-10 p-4 sm:p-7">
                    <div className="h-0.5 w-8 sm:w-10 bg-gold-400 mb-2 sm:mb-3 transition-all duration-300 group-hover:w-16" />
                    <h3 className="font-editorial text-xl sm:text-3xl font-semibold text-white leading-tight">
                      {localize(cat.name)}
                    </h3>
                    <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-white/80 line-clamp-2 max-w-xl">
                      {localize(cat.tagline)}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
