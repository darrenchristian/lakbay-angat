import { Bus, Car, Clock, ExternalLink, HeartHandshake, Mail, MapPin, Phone } from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';
import { useCms } from '@/context/CmsContext';
import { useLanguage } from '@/context/LanguageContext';
import { BrandLogoBadge } from '@/components/BrandLogoBadge';
import { LeadershipShowcase } from '@/components/LeadershipShowcase';

export function PlanVisitPage() {
  const { t, localize } = useLanguage();
  const { state } = useCms();
  const { footer, municipality, planVisitSection } = state.settings;

  const byCarSteps = planVisitSection
    ? planVisitSection.byCarSteps.map((s) => localize(s))
    : t.planPage.byCarSteps;
  const byCommuteSteps = planVisitSection
    ? planVisitSection.byCommuteSteps.map((s) => localize(s))
    : t.planPage.byCommuteSteps;
  const tips = planVisitSection
    ? planVisitSection.tips.map((tip) => ({
        title: localize(tip.title),
        body: localize(tip.body),
      }))
    : t.planPage.tips;
  const hallMapUrl =
    planVisitSection?.googleMapsHallUrl?.trim() || siteConfig.tourismOffice.googleMapsHallUrl;

  return (
    <div className="min-h-screen bg-ivory-50">
      {/* Header */}
      <div className="bg-navy-900 text-white pt-26 sm:pt-30 pb-14 sm:pb-16 border-b border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300 mb-2">
            {planVisitSection ? localize(planVisitSection.pageEyebrow) : t.planPage.eyebrow}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold">
            {planVisitSection ? localize(planVisitSection.pageTitle) : t.planPage.title}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-2xl">
            {planVisitSection ? localize(planVisitSection.pageSubtitle) : t.planPage.subtitle}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
        {/* Getting Here */}
        <section>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B2259] mb-7">
            {planVisitSection ? localize(planVisitSection.gettingHereTitle) : t.planPage.gettingHereTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Private Vehicle */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7E2D8] shadow-xs">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#0B2259] text-[#F2D28B] text-xs font-bold mb-5">
                <Car className="w-4 h-4" />
                <span>{planVisitSection ? localize(planVisitSection.byCarTitle) : t.planPage.byCarTitle}</span>
              </div>
              <ol className="space-y-4">
                {byCarSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-[#33415C]">
                    <span className="w-6 h-6 rounded-full bg-[#F3EFE6] text-[#0B2259] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Public Commute */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7E2D8] shadow-xs">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#1D56B8] text-white text-xs font-bold mb-5">
                <Bus className="w-4 h-4" />
                <span>
                  {planVisitSection ? localize(planVisitSection.byCommuteTitle) : t.planPage.byCommuteTitle}
                </span>
              </div>
              <ol className="space-y-4">
                {byCommuteSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-[#33415C]">
                    <span className="w-6 h-6 rounded-full bg-[#F3EFE6] text-[#0B2259] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Visitor Etiquette */}
        <section>
          <div className="flex items-center gap-2.5 mb-7">
            <HeartHandshake className="w-6 h-6 text-[#B88424]" />
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B2259]">
              {planVisitSection ? localize(planVisitSection.tipsTitle) : t.planPage.tipsTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tips.map((tip, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl p-6 border border-[#E7E2D8] shadow-xs space-y-2.5"
              >
                <h3 className="font-editorial text-lg font-semibold text-[#0B2259]">
                  {tip.title}
                </h3>
                <p className="text-sm text-[#33415C] leading-relaxed">{tip.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tourism Office Contact Card */}
        <section className="bg-navy-900 text-white rounded-3xl p-8 sm:p-10 border border-gold-400/40 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-4">
                {state.settings.logos.tourismOffice && (
                  <BrandLogoBadge
                    src={state.settings.logos.tourismOffice}
                    alt="Angat Tourism Office"
                    backdrop={state.settings.navbarLogo?.backdrop}
                    contourScale={0.85}
                    imgClassName="h-20 sm:h-24 w-auto"
                  />
                )}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-300 block">
                    {municipality}
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                    {localize(footer.officeName)}
                  </h2>
                </div>
              </div>
              <p className="text-white/80 text-sm sm:text-base leading-relaxed">
                {planVisitSection ? localize(planVisitSection.officeNote) : t.planPage.officeNote}
              </p>
            </div>

            <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold-300 shrink-0 mt-1" />
                <span>{footer.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-gold-300 shrink-0" />
                <span>{localize(footer.officeHours)}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gold-300 shrink-0" />
                <span>{footer.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gold-300 shrink-0" />
                <span>{footer.email}</span>
              </div>
              <div className="pt-2">
                <a
                  href={hallMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gold-400 text-navy-950 text-xs font-bold"
                >
                  <span>Locate Municipal Hall</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Municipal Leadership Cutout Showcase */}
      {state.settings.sectionVisibility.leadershipSection && <LeadershipShowcase />}
    </div>
  );
}
