import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Expand, Images, MapPin } from 'lucide-react';
import type { Category, CategorySlug, DestinationMedia, FeaturedImage } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';
import { PhotoLightbox } from '@/components/PhotoLightbox';

interface FeaturedImagesGalleryProps {
  images: FeaturedImage[];
  categories: Category[];
  sectionNumber?: string;
}

export function FeaturedImagesGallery({
  images,
  categories,
  sectionNumber = '04',
}: FeaturedImagesGalleryProps) {
  const { t, localize } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [activeCat, setActiveCat] = useState<CategorySlug | 'all'>('all');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  const visibleImages = useMemo(() => {
    const filtered = activeCat === 'all' ? images : images.filter((img) => img.categorySlug === activeCat);
    return filtered.slice(0, 8);
  }, [activeCat, images]);

  const lightboxItems = useMemo<DestinationMedia[]>(
    () =>
      visibleImages.map((img) => ({
        id: img.id,
        url: img.imageUrl,
        caption: {
          en: `${img.title.en} — ${img.caption.en} (${img.locationLabel})`,
          fil: `${img.title.fil} — ${img.caption.fil} (${img.locationLabel})`,
        },
        alt: img.title,
      })),
    [visibleImages]
  );

  const openPhoto = (idx: number) => {
    setLightboxIdx(idx);
    setLightboxOpen(true);
  };

  return (
    <section className="py-12 sm:py-22 bg-ivory-50 border-b border-[#E5DFD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="max-w-3xl mb-8">
          <div className="flex items-center gap-3 mb-2.5">
            <span className="font-editorial italic text-lg text-[#B88424]">{sectionNumber}</span>
            <span className="h-px w-8 bg-[#B88424]/50" />
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#B88424]">
              <Images className="w-3.5 h-3.5" />
              <span>{t.sections.imagesEyebrow}</span>
            </div>
          </div>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-navy-900 tracking-tight">
            {t.sections.imagesTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-lg text-[#2D3B55] leading-relaxed">
            {t.sections.imagesDesc}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-7">
          <button
            type="button"
            onClick={() => setActiveCat('all')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
              activeCat === 'all'
                ? 'bg-navy-900 text-gold-300 shadow-md'
                : 'bg-white text-[#2D3B55] hover:bg-[#F3EFE6] border border-[#E5DFD3]'
            }`}
          >
            {t.sections.imagesAllFilter} ({images.length})
          </button>

          {categories.map((cat) => {
            const count = images.filter((i) => i.categorySlug === cat.slug).length;
            if (count === 0) return null;
            const active = activeCat === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setActiveCat(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                  active
                    ? 'text-white shadow-md'
                    : 'bg-white text-[#2D3B55] hover:bg-[#F3EFE6] border border-[#E5DFD3]'
                }`}
                style={active ? { backgroundColor: cat.accentHex } : undefined}
              >
                {localize(cat.shortName)} ({count})
              </button>
            );
          })}
        </div>

        {/* Responsive Editorial Photo Grid (2-col Mobile / 4-col Desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-[170px] sm:auto-rows-[210px]">
          {visibleImages.map((img, idx) => {
            const isWide = Boolean(img.spanWide) && activeCat === 'all';
            return (
              <motion.button
                key={img.id}
                type="button"
                onClick={() => openPhoto(idx)}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.2) }}
                className={`group relative rounded-2xl overflow-hidden bg-navy-900 border border-[#E5DFD3] shadow-xs hover:shadow-xl text-left cursor-pointer ${
                  isWide ? 'col-span-2' : 'col-span-1'
                }`}
              >
                <img
                  src={img.imageUrl}
                  alt={localize(img.title)}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/88 via-navy-950/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

                <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-3.5 h-3.5 text-gold-300" />
                </span>

                <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4">
                  <p className="inline-flex items-center gap-1 text-[10px] font-semibold text-gold-300">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{img.locationLabel}</span>
                  </p>
                  <h3 className="font-editorial text-xs sm:text-base font-semibold text-white leading-tight truncate mt-0.5">
                    {localize(img.title)}
                  </h3>
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            to={activeCat === 'all' ? '/gallery' : `/gallery?category=${encodeURIComponent(activeCat)}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-navy-900 hover:opacity-92 text-gold-300 text-xs sm:text-sm font-bold shadow-md transition-all hover:-translate-y-0.5"
          >
            <span>Open Full Photo Gallery ({images.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <PhotoLightbox
        items={lightboxItems}
        initialIndex={lightboxIdx}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </section>
  );
}
