import { Link } from 'react-router-dom';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useCms } from '@/context/CmsContext';
import { BrandLogoBadge } from '@/components/BrandLogoBadge';

export function Footer() {
  const { t, localize } = useLanguage();
  const { state, categories } = useCms();
  const { brandName, tagline, logos, footer } = state.settings;
  const hallMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    footer.address
  )}`;

  return (
    <footer className="relative z-10 bg-[var(--theme-navy-dark)] text-white border-t border-[var(--theme-accent-gold)]/30 pb-22 md:pb-0">
      <div className="h-1 w-full gold-rule" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Official Seal + Transparent Asenso at Reporma Tagline (FOOTER ONLY) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3.5">
              <img
                src={logos.angatSeal}
                alt="Official Seal of Bayan ng Angat"
                className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)]"
              />
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-white">
                  {brandName}
                </h2>
                <p className="text-xs text-[var(--theme-accent-gold-light)] font-medium">
                  {localize(tagline)}
                </p>
              </div>
            </div>

            {/* Asenso at Reporma + Angat Tourism Office Logos (shape-matched padding on dark navy) */}
            <div className="pt-1 flex flex-wrap items-center gap-5">
              {logos.tourismOffice && (
                <BrandLogoBadge
                  src={logos.tourismOffice}
                  alt="Angat Tourism Office — Explore the Sweetness of Angat"
                  backdrop={state.settings.navbarLogo?.backdrop}
                  contourScale={0.85}
                  imgClassName="h-18 sm:h-22 w-auto"
                />
              )}
              <img
                src={logos.asensoAtReporma}
                alt="Patuloy ang Asenso at Reporma"
                className="h-14 sm:h-18 w-auto object-contain drop-shadow-[0_4px_18px_rgba(255,255,255,0.18)]"
              />
            </div>

            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {localize(footer.prideQuote)}
            </p>
          </div>

          {/* Tourism Pillars */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--theme-accent-gold-light)]">
              {t.footer.exploreHeading}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/categories/${cat.slug}`}
                    className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors"
                  >
                    {localize(cat.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--theme-accent-gold-light)]">
              {t.footer.quickLinksHeading}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/destinations" className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors">
                  {t.nav.destinations}
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors">
                  Local Products
                </Link>
              </li>
              <li>
                <Link to="/announcements" className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors">
                  Announcements
                </Link>
              </li>
              <li>
                <Link to="/videos" className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors">
                  Videos
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link to="/map" className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors">
                  {t.sections.mapTitle}
                </Link>
              </li>
              <li>
                <Link to="/itineraries" className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors">
                  {t.nav.itineraries}
                </Link>
              </li>
              <li>
                <Link to="/plan-your-visit" className="text-white/75 hover:text-[var(--theme-accent-gold-light)] transition-colors">
                  {t.nav.planVisit}
                </Link>
              </li>
            </ul>
          </div>

          {/* Tourism Office Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--theme-accent-gold-light)]">
              {t.footer.contactHeading}
            </h3>
            <p className="text-sm font-semibold text-white/95">
              {localize(footer.officeName)}
            </p>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[var(--theme-accent-gold)] shrink-0 mt-0.5" />
                <a
                  href={hallMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {footer.address}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--theme-accent-gold)] shrink-0" />
                <span>{localize(footer.officeHours)}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[var(--theme-accent-gold)] shrink-0" />
                <span>{footer.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[var(--theme-accent-gold)] shrink-0" />
                <a href={`mailto:${footer.email}`} className="hover:text-white transition-colors">
                  {footer.email}
                </a>
              </li>
              <li className="pt-1">
                <a
                  href={footer.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--theme-accent-gold-light)] hover:underline font-medium"
                >
                  <span>{footer.facebookLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-7 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55 text-center sm:text-left">
          <p>© {new Date().getFullYear()} {localize(footer.rights)}</p>
          <p>{localize(footer.brochureCredit)}</p>
        </div>
      </div>
    </footer>
  );
}
