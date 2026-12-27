import { NavLink, useLocation } from 'react-router-dom';
import { Compass, Home, Info, Map as MapIcon, Route } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function MobileBottomNav() {
  const { t } = useLanguage();
  const { pathname } = useLocation();

  // Hide on individual destination & product detail pages so the sticky "Get Directions + Share" dock has the bottom slot cleanly
  const isDetailPage =
    (pathname.startsWith('/destinations/') && pathname.length > '/destinations/'.length) ||
    (pathname.startsWith('/products/') && pathname.length > '/products/'.length);
  if (isDetailPage) return null;

  const items = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/destinations', label: t.nav.placesShort, icon: Compass },
    { to: '/map', label: t.nav.mapShort, icon: MapIcon },
    { to: '/itineraries', label: t.nav.trailsShort, icon: Route },
    { to: '/plan-your-visit', label: t.nav.guideShort, icon: Info },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-navy-950/95 backdrop-blur-xl border-t border-white/15 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_28px_rgba(4,13,36,0.4)]"
    >
      <div className="grid grid-cols-5 items-center h-[52px] px-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-0.5 py-1 px-1 rounded-xl text-[10px] font-semibold transition-all ${
                isActive
                  ? 'text-[var(--theme-accent-gold)]'
                  : 'text-white/70 active:bg-white/10'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute top-0 inset-x-3 h-[2px] rounded-full bg-[var(--theme-accent-gold)]" />
                )}
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate max-w-full leading-none">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
