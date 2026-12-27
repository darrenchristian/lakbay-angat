import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Copy, Crosshair, ExternalLink, MapPin, ShoppingBag } from 'lucide-react';
import { AngatMap } from '@/components/AngatMap';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import { buildProductGoogleMapsUrl } from '@/services/cmsStorage';
import type { CategorySlug } from '@/types/tourism';

export function MapPage() {
  const { t, localize } = useLanguage();
  const { categories, publishedProducts, getFilteredDestinations } = useCms();
  const [searchParams] = useSearchParams();
  const initialSpot = searchParams.get('spot') ?? undefined;
  const initialProduct = searchParams.get('product') ?? undefined;

  const [activeCategory, setActiveCategory] = useState<CategorySlug | 'all' | 'products'>(
    initialProduct ? 'products' : 'all'
  );
  const [selectedSlug, setSelectedSlug] = useState<string | undefined>(initialSpot);
  const [selectedProductSlug, setSelectedProductSlug] = useState<string | undefined>(initialProduct);
  const [pickerMode, setPickerMode] = useState(false);
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const destinations = useMemo(() => {
    if (activeCategory === 'products') return [];
    return getFilteredDestinations({ categorySlug: activeCategory });
  }, [activeCategory, getFilteredDestinations]);

  const mappedProducts = useMemo(() => {
    if (activeCategory !== 'all' && activeCategory !== 'products') return [];
    return publishedProducts.filter(
      (p) =>
        p.coordinates &&
        Number.isFinite(p.coordinates.lat) &&
        Number.isFinite(p.coordinates.lng)
    );
  }, [activeCategory, publishedProducts]);

  const categoryMap = useMemo(
    () => new Map(categories.map((cat) => [cat.slug, cat])),
    [categories]
  );

  const handleMapPick = async (coords: { lat: number; lng: number }) => {
    if (!pickerMode) return;
    setPickedCoords(coords);
    const snippet = `{ lat: ${coords.lat}, lng: ${coords.lng} }`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="min-h-screen bg-ivory-50">
      {/* Header (extends behind floating pill navbar cleanly) */}
      <div className="bg-navy-900 text-white pt-26 sm:pt-30 pb-10 sm:pb-12 border-b border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FCE08B] mb-1.5">
              {t.mapPage.eyebrow}
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-semibold">
              {t.mapPage.title}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-white/80 max-w-2xl">
              {t.mapPage.subtitle}
            </p>
          </div>

          {/* 1-Click Coordinate Verification & Copy Tool */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setPickerMode((v) => !v);
                setPickedCoords(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                pickerMode
                  ? 'bg-[#F5C431] text-[#040D24] shadow-lg'
                  : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
              }`}
            >
              <Crosshair className="w-4 h-4" />
              <span>{pickerMode ? t.mapPage.pinToolActive : t.mapPage.pinToolBtn}</span>
            </button>

            {pickerMode && pickedCoords && (
              <button
                type="button"
                onClick={() => handleMapPick(pickedCoords)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#040D24] border border-[#F5C431]/50 text-xs font-mono text-[#FCE08B] cursor-pointer"
              >
                <span>
                  {pickedCoords.lat}, {pickedCoords.lng}
                </span>
                {copied ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied && <span className="font-sans font-bold text-[#4ADE80]">{t.mapPage.copiedCoord}</span>}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-5">
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSelectedSlug(undefined);
              setSelectedProductSlug(undefined);
            }}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#081840] text-[#FCE08B] shadow-md'
                : 'bg-white text-[#2D3B55] hover:bg-[#F3EFE6] border border-[#E5DFD3]'
            }`}
          >
            {t.sections.allCategories}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('products');
              setSelectedSlug(undefined);
              setSelectedProductSlug(undefined);
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
              activeCategory === 'products'
                ? 'bg-[#0F6B4A] text-white shadow-md'
                : 'bg-white text-[#0F6B4A] hover:bg-[#F3EFE6] border border-[#0F6B4A]/35'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Local Products / Pasalubong</span>
          </button>
          {categories.map((cat) => {
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.slug);
                  setSelectedSlug(undefined);
                  setSelectedProductSlug(undefined);
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                  active
                    ? 'text-white shadow-md'
                    : 'bg-white text-[#2D3B55] hover:bg-[#F3EFE6] border border-[#E5DFD3]'
                }`}
                style={active ? { backgroundColor: cat.accentHex } : undefined}
              >
                {localize(cat.shortName)}
              </button>
            );
          })}
        </div>

        {/* Split Map + Synchronized Verified Landmark List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <AngatMap
              destinations={destinations}
              products={mappedProducts}
              categories={categories}
              selectedSlug={selectedSlug}
              selectedProductSlug={selectedProductSlug}
              onSelectDestination={(slug) => {
                setSelectedProductSlug(undefined);
                setSelectedSlug(slug);
              }}
              onSelectProduct={(slug) => {
                setSelectedSlug(undefined);
                setSelectedProductSlug(slug);
              }}
              onMapCoordinatePick={pickerMode ? handleMapPick : undefined}
              pickerMode={pickerMode}
              heightClass="h-[460px] sm:h-[600px]"
              interactiveScrollWheel
            />
          </div>

          <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E5DFD3] shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-navy-900 text-white flex items-center justify-between">
              <h2 className="font-editorial text-base font-semibold">
                {activeCategory === 'products' ? 'Local Products & Pasalubong' : t.mapPage.listHeading}
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gold-400/25 text-gold-300">
                {destinations.length + mappedProducts.length}
              </span>
            </div>

            <div className="max-h-[540px] overflow-y-auto divide-y divide-[#F3EFE6]">
              {mappedProducts.map((prod) => {
                const isSelected = prod.slug === selectedProductSlug;
                return (
                  <div
                    key={prod.id}
                    onClick={() => {
                      setSelectedSlug(undefined);
                      setSelectedProductSlug(prod.slug);
                    }}
                    className={`p-4 flex items-start gap-3.5 cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#E9F5F0]' : 'hover:bg-[#FBF9F5]'
                    }`}
                  >
                    <img
                      src={prod.imageUrl}
                      alt={localize(prod.name)}
                      loading="lazy"
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#0F6B4A]"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-block px-1.5 py-0.5 rounded bg-[#0F6B4A]/15 text-[#0F6B4A] text-[9.5px] font-bold uppercase mr-1.5 align-middle">
                        Pasalubong
                      </span>
                      <span className="text-[11px] font-semibold text-[#5A667D] align-middle">
                        {prod.barangay}
                      </span>
                      <h3 className="font-editorial text-sm font-semibold text-[#081840] truncate mt-0.5">
                        {localize(prod.name)}
                      </h3>
                      <div className="mt-1.5 flex items-center gap-3 text-xs font-bold">
                        <Link
                          to={`/products/${prod.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[#0F6B4A] hover:underline"
                        >
                          View Product
                        </Link>
                        <a
                          href={buildProductGoogleMapsUrl(prod)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-0.5 text-[#5A667D] hover:text-[#081840]"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>Maps</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}

              {destinations.map((dest) => {
                const cat = categoryMap.get(dest.categorySlug);
                const isSelected = dest.slug === selectedSlug;

                return (
                  <div
                    key={dest.id}
                    onClick={() => {
                      setSelectedProductSlug(undefined);
                      setSelectedSlug(dest.slug);
                    }}
                    className={`p-4 flex items-start gap-3.5 cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#F3EFE6]' : 'hover:bg-[#FBF9F5]'
                    }`}
                  >
                    <img
                      src={dest.heroImage}
                      alt={localize(dest.name)}
                      loading="lazy"
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#081840]"
                    />
                    <div className="min-w-0 flex-1">
                      {cat && (
                        <span
                          className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
                          style={{ backgroundColor: cat.accentHex }}
                        />
                      )}
                      <span className="text-[11px] font-semibold text-[#5A667D] align-middle">
                        {dest.barangay}
                      </span>
                      <h3 className="font-editorial text-sm font-semibold text-[#081840] truncate mt-0.5">
                        {localize(dest.name)}
                      </h3>
                      <div className="mt-1.5 flex items-center gap-3 text-xs font-bold">
                        <Link
                          to={`/destinations/${dest.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[#1D56B8] hover:underline"
                        >
                          {t.destination.viewDetails}
                        </Link>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            dest.googleMapsQuery
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-0.5 text-[#5A667D] hover:text-[#081840]"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>Maps</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
