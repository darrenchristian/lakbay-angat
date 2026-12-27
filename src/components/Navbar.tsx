import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Film, Globe } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCms } from '@/context/CmsContext';
import {
  BrandLogoBadge,
  resolveNavbarLogoAlt,
  resolveNavbarLogoUrl,
} from '@/components/BrandLogoBadge';

interface NavbarProps {
  onOpenFilm: () => void;
}

export function Navbar({ onOpenFilm }: NavbarProps) {
  const { language, toggleLanguage, t, localize } = useLanguage();
  const { state } = useCms();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnMobile, setHiddenOnMobile] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (y < 80) {
        setHiddenOnMobile(false);
      } else if (y > lastScrollY.current + 6) {
        setHiddenOnMobile(true);
      } else if (y < lastScrollY.current - 6) {
        setHiddenOnMobile(false);
      }
      lastScrollY.current = y;
    };

    lastScrollY.current = window.scrollY;
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const solidBar = !isHome || scrolled;
  const { brandName, tagline } = state.settings;
  const navbarLogoUrl = resolveNavbarLogoUrl(state.settings);
  const navbarLogoAlt = resolveNavbarLogoAlt(state.settings);
  const navbarLogoBackdrop = state.settings.navbarLogo?.backdrop;

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/destinations', label: t.nav.destinations },
    { to: '/map', label: language === 'fil' ? 'Mapa' : t.nav.map },
    { to: '/itineraries', label: t.nav.itineraries },
    { to: '/plan-your-visit', label: t.nav.planVisit },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 pointer-events-none overflow-visible transition-transform duration-300 md:translate-y-0 md:px-6 md:pt-5 ${
        hiddenOnMobile ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div
        className={`pointer-events-auto max-w-7xl mx-auto overflow-visible transition-all duration-300 rounded-none md:rounded-full border-b md:border ${
          solidBar
            ? 'bg-[var(--theme-navy-primary)]/95 backdrop-blur-xl shadow-[0_12px_32px_-10px_rgba(4,13,36,0.55)] border-white/15'
            : 'bg-[var(--theme-navy-dark)]/72 md:bg-[var(--theme-navy-dark)]/62 backdrop-blur-md border-white/12 md:border-white/15 shadow-md md:shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between h-12 md:h-16 px-3 md:px-5 gap-2 overflow-visible">
          {/* Protruding Navbar Logo with Shape-Matched Background Padding */}
          <Link to="/" className="flex items-center gap-2 md:gap-3 group min-w-0 overflow-visible">
            <BrandLogoBadge
              src={navbarLogoUrl}
              alt={navbarLogoAlt}
              backdrop={navbarLogoBackdrop}
              contourScale={0.78}
              className="relative z-10 -mb-3 md:mb-0 md:-my-4 md:-ml-1 transition-transform duration-300 group-hover:scale-105"
              imgClassName="w-12 h-12 md:w-[78px] md:h-[78px]"
            />
            <div className="leading-tight truncate">
              <div className="flex items-center gap-1.5">
                <span className="font-editorial text-[16px] md:text-lg font-semibold tracking-tight text-white">
                  {brandName}
                </span>
                <span className="hidden md:inline-block h-1.5 w-1.5 rounded-full bg-[var(--theme-accent-gold)]" />
              </div>
              <p className="hidden sm:block text-[10px] md:text-[11px] text-[var(--theme-accent-gold-light)]/90 font-medium tracking-wide truncate">
                {localize(tagline)}
              </p>
            </div>
          </Link>

          {/* Desktop Center Pill Navigation */}
          <nav
            className="hidden md:flex items-center gap-0.5 lg:gap-1 bg-white/[0.06] rounded-full p-1 border border-white/10"
            aria-label="Main navigation"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3 lg:px-3.5 py-1.5 rounded-full text-xs lg:text-[13px] font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[var(--theme-accent-gold)] text-[var(--theme-navy-dark)] shadow-xs'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Compact Utility Controls */}
          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenFilm}
              aria-label={t.nav.watchFilm}
              className="inline-flex items-center gap-1.5 px-2.5 md:px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--theme-accent-gold)]/18 hover:bg-[var(--theme-accent-gold)]/28 text-[var(--theme-accent-gold-light)] border border-[var(--theme-accent-gold)]/40 transition-colors cursor-pointer"
            >
              <Film className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">{t.nav.watchFilm}</span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language between English and Filipino"
              className="inline-flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 rounded-full text-xs font-bold bg-white text-[var(--theme-navy-dark)] hover:opacity-90 transition-opacity shadow-xs cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--theme-accent-blue)] shrink-0" />
              <span className="md:hidden">{language === 'en' ? 'EN' : 'FIL'}</span>
              <span className="hidden md:inline">
                {language === 'en' ? 'EN · FIL' : 'FIL · EN'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
