import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Film,
  Globe,
  Home,
  Images,
  Info,
  Map as MapIcon,
  Megaphone,
  Menu,
  Route,
  ShoppingBag,
  X,
} from 'lucide-react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (menuOpen) {
        setHiddenOnMobile(false);
        lastScrollY.current = y;
        return;
      }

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
  }, [location.pathname, menuOpen]);

  const solidBar = !isHome || scrolled || menuOpen;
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

  const drawerItems = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/destinations', label: t.nav.destinations, icon: Compass },
    {
      to: '/products',
      label: language === 'fil' ? 'Lokal na Produkto' : 'Local Products',
      icon: ShoppingBag,
    },
    {
      to: '/announcements',
      label: language === 'fil' ? 'Mga Anunsyo' : 'Announcements',
      icon: Megaphone,
    },
    {
      to: '/videos',
      label: language === 'fil' ? 'Mga Video' : 'Videos',
      icon: Film,
    },
    {
      to: '/gallery',
      label: language === 'fil' ? 'Galerya ng Larawan' : 'Photo Gallery',
      icon: Images,
    },
    { to: '/map', label: language === 'fil' ? 'Mapa' : t.nav.map, icon: MapIcon },
    { to: '/itineraries', label: t.nav.itineraries, icon: Route },
    { to: '/plan-your-visit', label: t.nav.planVisit, icon: Info },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 pointer-events-none overflow-visible transition-transform duration-300 px-3 pt-2.5 md:translate-y-0 md:px-6 md:pt-5 ${
        hiddenOnMobile && !menuOpen ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Floating Frosted-Glass Pill Bar (Unified Mobile & Desktop Aesthetic) */}
      <div
        className={`pointer-events-auto max-w-7xl mx-auto overflow-visible transition-all duration-300 rounded-2xl md:rounded-full border ${
          solidBar
            ? 'bg-[var(--theme-navy-primary)]/92 backdrop-blur-xl shadow-[0_14px_34px_-12px_rgba(4,13,36,0.65)] border-white/18'
            : 'bg-[var(--theme-navy-dark)]/62 backdrop-blur-xl border-white/16 shadow-[0_10px_28px_-10px_rgba(4,13,36,0.5)]'
        }`}
      >
        <div className="flex items-center justify-between h-[52px] md:h-16 px-2.5 md:px-5 gap-2 overflow-visible">
          {/* Protruding Navbar Logo with Shape-Matched Background Padding */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 md:gap-3 group min-w-0 overflow-visible"
          >
            <BrandLogoBadge
              src={navbarLogoUrl}
              alt={navbarLogoAlt}
              backdrop={navbarLogoBackdrop}
              contourScale={0.78}
              className="relative z-10 -my-2 md:-my-4 md:-ml-1 transition-transform duration-300 group-hover:scale-105 shrink-0"
              imgClassName="w-11 h-11 md:w-[78px] md:h-[78px]"
            />
            <div className="leading-tight truncate">
              <div className="flex items-center gap-1.5">
                <span className="font-editorial text-[15px] md:text-lg font-semibold tracking-tight text-white truncate">
                  {brandName}
                </span>
                <span className="hidden md:inline-block h-1.5 w-1.5 rounded-full bg-[var(--theme-accent-gold)]" />
              </div>
              <p className="text-[9.5px] md:text-[11px] text-[var(--theme-accent-gold-light)]/90 font-medium tracking-wide truncate max-w-[140px] sm:max-w-[220px] md:max-w-none">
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

          {/* Cohesive Glass Utility Controls */}
          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenFilm}
              aria-label={t.nav.watchFilm}
              className="inline-flex items-center justify-center gap-1.5 w-8 h-8 md:w-auto md:h-auto md:px-3.5 md:py-1.5 rounded-full text-xs font-bold bg-[var(--theme-accent-gold)]/18 hover:bg-[var(--theme-accent-gold)]/28 text-[var(--theme-accent-gold-light)] border border-[var(--theme-accent-gold)]/40 transition-colors cursor-pointer"
            >
              <Film className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">{t.nav.watchFilm}</span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language between English and Filipino"
              className="inline-flex items-center justify-center gap-1 px-2.5 md:px-3 h-8 md:h-auto md:py-1.5 rounded-full text-[11px] md:text-xs font-bold bg-white/12 hover:bg-white/22 md:bg-white text-white md:text-[var(--theme-navy-dark)] border border-white/20 md:border-transparent transition-all shadow-xs cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--theme-accent-gold-light)] md:text-[var(--theme-accent-blue)] shrink-0" />
              <span className="md:hidden">{language === 'en' ? 'EN' : 'FIL'}</span>
              <span className="hidden md:inline">
                {language === 'en' ? 'EN · FIL' : 'FIL · EN'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/12 hover:bg-white/22 text-white border border-white/20 transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Animated Frosted-Glass Mobile Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMenuOpen(false)}
              className="md:hidden pointer-events-auto fixed inset-0 -z-10 bg-navy-950/55 backdrop-blur-[2px]"
            />
            <motion.nav
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              aria-label="Mobile directory menu"
              className="md:hidden pointer-events-auto mt-2 max-w-7xl mx-auto rounded-3xl bg-[var(--theme-navy-primary)]/96 backdrop-blur-2xl border border-white/18 shadow-[0_24px_56px_-12px_rgba(4,13,36,0.75)] p-3.5"
            >
              <div className="px-2 pb-2 mb-2 border-b border-white/10 flex items-center justify-between">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[var(--theme-accent-gold-light)]">
                  Explore Lakbay Angat
                </span>
                <span className="text-[10px] text-white/60 font-medium">All Directories</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {drawerItems.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all border ${
                        isActive
                          ? 'bg-[var(--theme-accent-gold)] text-[var(--theme-navy-dark)] border-[var(--theme-accent-gold)] shadow-xs'
                          : 'bg-white/[0.05] text-white/90 border-white/10 hover:bg-white/12'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0 opacity-90" />
                    <span className="truncate">{label}</span>
                  </NavLink>
                ))}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
