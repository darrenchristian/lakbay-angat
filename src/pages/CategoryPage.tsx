import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { DestinationCard } from '@/components/DestinationCard';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { localize, t } = useLanguage();
  const { categories: allCategories, getCategoryBySlug, getFilteredDestinations } = useCms();
  const [copied, setCopied] = useState(false);

  const category = slug ? getCategoryBySlug(slug) : undefined;
  if (!category) {
    return <Navigate to="/destinations" replace />;
  }

  const destinations = getFilteredDestinations({ categorySlug: category.slug });

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const title = localize(category.name);
    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch {
        // user dismissed
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-ivory-50">
      {/* Editorial Category Hero */}
      <div className="relative pt-24 sm:pt-32 pb-14 sm:pb-24 bg-navy-950 text-white overflow-hidden">
        <img
          src={category.heroImage}
          alt={localize(category.name)}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/75 to-navy-950/65" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-300 hover:underline mb-4 sm:mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.destination.backToDirectory}</span>
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
            <div className="max-w-3xl">
              <span
                className="inline-block px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase text-white mb-3"
                style={{ backgroundColor: category.accentHex }}
              >
                {category.brochureHeading}
              </span>
              <h1 className="font-editorial text-3xl sm:text-5xl font-semibold leading-tight">
                {localize(category.name)}
              </h1>
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-white/85 leading-relaxed">
                {localize(category.description)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-md border border-[#F5C431]/45 text-xs sm:text-sm font-bold text-[#FCE08B] transition-colors self-start lg:self-auto cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? t.destination.linkCopied : t.destination.shareBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sibling Pillars Switcher + Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
          {allCategories.map((cat) => {
            const active = cat.slug === category.slug;
            return (
              <Link
                key={cat.slug}
                to={`/categories/${cat.slug}`}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 ${
                  active
                    ? 'text-white shadow-md'
                    : 'bg-white text-[#2D3B55] hover:bg-[#F3EFE6] border border-[#E5DFD3]'
                }`}
                style={active ? { backgroundColor: cat.accentHex } : undefined}
              >
                {localize(cat.shortName)}
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} category={category} />
          ))}
        </div>
      </div>
    </div>
  );
}
