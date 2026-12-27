import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCms } from '@/context/CmsContext';
import { buildFloatingPyramid, type PositionedFloatingCutout } from '@/lib/cutoutHierarchy';

export function FloatingLeadershipCutout() {
  const { t, localize } = useLanguage();
  const { state } = useCms();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [dismissed, setDismissed] = useState(false);
  const [sectionInView, setSectionInView] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const isMapPage = pathname === '/map';
  const isCorePage = pathname.startsWith('/core');
  const isDetailPage =
    (pathname.startsWith('/destinations/') && pathname.length > '/destinations/'.length) ||
    (pathname.startsWith('/products/') && pathname.length > '/products/'.length);

  useEffect(() => {
    if (isMapPage || isCorePage) {
      setSectionInView(false);
      return;
    }

    const el = document.getElementById('leadership');
    if (!el) {
      setSectionInView(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setSectionInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [pathname, isMapPage, isCorePage]);

  if (
    isMapPage ||
    isCorePage ||
    dismissed ||
    !state.settings.sectionVisibility.floatingCutouts
  ) {
    return null;
  }

  // Only render cutouts pinned to the floating corner
  const pinned = state.officials.filter((o) => o.showInFloatingCorner !== false);
  if (pinned.length === 0) return null;

  // Classic V-formation pyramid:
  // Center front: Mayor (z-40, tallest) · Left: Tourism Officer (z-30) · Right: Councilor (z-20)
  // Outer wings:  Staff & Partners (z-10, 9, 8... clearly visible behind outer shoulders)
  const pyramid = buildFloatingPyramid(pinned);

  const handleSelectOfficial = (officialId: string) => {
    setHoveredId(null);
    const targetId = `official-${officialId}`;
    const el = document.getElementById(targetId);
    if (el) {
      window.history.replaceState(null, '', `${pathname}#${targetId}`);
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      navigate(`/#${targetId}`);
    }
  };

  const bottomClass = isDetailPage
    ? 'bottom-[calc(64px+env(safe-area-inset-bottom))] md:bottom-0'
    : 'bottom-[calc(52px+env(safe-area-inset-bottom))] md:bottom-0';

  const firstMobileIdx = pyramid.findIndex((p) => p.mobileVisible);

  const renderStandee = (entry: PositionedFloatingCutout, idx: number) => {
    const { official, baseZIndex, isCenter, row, mobileVisible } = entry;
    const isHovered = hoveredId === official.id;
    const someoneElseHovered = hoveredId !== null && !isHovered;

    // Explicit aspect-locked standee boxes + zero parent filter/opacity (avoids iOS WebKit
    // nested filter+opacity GPU layer offset bug that shifted back-row silhouettes left).
    const boxClass =
      row === 'back'
        ? 'w-[25px] h-[44px] sm:w-[50px] sm:h-[96px]'
        : isCenter
        ? 'w-[36px] h-[64px] sm:w-[74px] sm:h-[138px]'
        : entry.tier === 'tourism-officer'
        ? 'w-[31px] h-[54px] sm:w-[62px] sm:h-[116px]'
        : 'w-[29px] h-[50px] sm:w-[58px] sm:h-[110px]';

    const overlapClass =
      idx === 0
        ? 'ml-0'
        : idx === firstMobileIdx
        ? 'ml-0 md:-ml-6'
        : '-ml-3 sm:-ml-6';

    return (
      <button
        key={official.id}
        type="button"
        onMouseEnter={() => setHoveredId(official.id)}
        onFocus={() => setHoveredId(official.id)}
        onBlur={() => setHoveredId(null)}
        onClick={() => handleSelectOfficial(official.id)}
        aria-label={`${official.name} — ${localize(official.roleTitle)}`}
        style={{ zIndex: isHovered ? 50 : baseZIndex }}
        className={`${
          mobileVisible ? 'block' : 'hidden md:block'
        } relative shrink-0 p-0 border-0 appearance-none ${overlapClass} cursor-pointer focus:outline-none transition-transform duration-200 origin-bottom ${boxClass} ${
          isHovered
            ? 'scale-110 -translate-y-1.5'
            : someoneElseHovered
            ? 'opacity-75 scale-95'
            : ''
        }`}
      >
        <AnimatePresence>
          {isHovered && (
            <motion.span
              initial={{ opacity: 0, y: 6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.94 }}
              transition={{ duration: 0.16 }}
              className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[var(--theme-navy-primary)] border border-[var(--theme-accent-gold)]/75 text-[10px] sm:text-[11px] font-bold text-[var(--theme-accent-gold-light)] shadow-xl whitespace-nowrap pointer-events-none"
            >
              {localize(official.roleTitle)}
            </motion.span>
          )}
        </AnimatePresence>

        <img
          src={official.cutoutImageUrl}
          alt={official.name}
          className="block w-full h-full object-contain object-bottom pointer-events-none drop-shadow-[0_6px_14px_rgba(4,13,36,0.68)]"
        />
      </button>
    );
  };

  return (
    <AnimatePresence>
      {!sectionInView && (
        <motion.aside
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          aria-label={t.floatingLeaders.ariaLabel}
          onMouseLeave={() => setHoveredId(null)}
          className={`group/widget fixed right-2.5 sm:right-6 ${bottomClass} z-30 flex items-end select-none`}
        >
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t.floatingLeaders.dismissLabel}
            className="absolute -top-2 -right-1 z-[60] w-5 h-5 rounded-full bg-[var(--theme-navy-dark)]/80 hover:bg-[var(--theme-navy-dark)] text-white/80 hover:text-white border border-white/20 shadow flex items-center justify-center md:opacity-0 md:group-hover/widget:opacity-100 transition-opacity cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>

          <div className="relative flex flex-nowrap items-end">
            {pyramid.map(renderStandee)}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
