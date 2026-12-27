import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Palette, RotateCcw } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import {
  BrandLogoBadge,
  DEFAULT_LOGO_BACKDROP,
  resolveNavbarLogoAlt,
  resolveNavbarLogoUrl,
} from '@/components/BrandLogoBadge';
import { THEME_PRESETS } from '@/data/defaultSiteSettings';
import type {
  LogoBackdropShape,
  NavbarLogoSettings,
  NavbarLogoSource,
  SectionVisibility,
  SiteSettings,
  ThemeColors,
} from '@/types/tourism';
import {
  AdminLockNotice,
  ImageUploadField,
  LocalizedInput,
  LocalizedTextarea,
} from '@/components/core/CoreUiHelpers';

const COLOR_FIELDS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'navyDark', label: 'Deep Dark Base' },
  { key: 'navyPrimary', label: 'Primary Brand Navy' },
  { key: 'accentBlue', label: 'Secondary Accent Blue' },
  { key: 'accentGold', label: 'Primary Gold Highlight' },
  { key: 'accentGoldLight', label: 'Light Gold Tint' },
  { key: 'surfaceBg', label: 'Page Background' },
  { key: 'cardBg', label: 'Card Background' },
  { key: 'textPrimary', label: 'Primary Text' },
  { key: 'textMuted', label: 'Muted Text' },
];

const VISIBILITY_LABELS: { key: keyof SectionVisibility; label: string }[] = [
  { key: 'featuredStrip', label: 'Featured Destinations Strip (Below Hero)' },
  { key: 'prideStats', label: 'Angat Highlights Strip' },
  { key: 'featuredBanners', label: 'Featured Banners Carousel' },
  { key: 'announcements', label: 'Announcements & Events' },
  { key: 'localProducts', label: 'Local Products & Pasalubong' },
  { key: 'pillars', label: 'Explore by Experience Grid' },
  { key: 'destinationsDirectory', label: 'Destinations Directory Showcase' },
  { key: 'featuredVideos', label: 'Featured Videos Cinema Hub' },
  { key: 'featuredImages', label: 'Featured Images Gallery' },
  { key: 'leadershipSection', label: 'Municipal Leadership Standees Section' },
  { key: 'floatingCutouts', label: 'Floating Corner Cutouts' },
  { key: 'heritageTimeline', label: 'Heritage Timeline' },
  { key: 'interactiveMap', label: 'Interactive Map Preview' },
  { key: 'itineraries', label: 'Curated Itineraries Teaser' },
  { key: 'planVisitBanner', label: 'Plan Your Visit Callout Banner' },
];

export function CoreThemeBrandingManager() {
  const { state, hasPermission, saveSiteSettings } = useCms();
  const canEditGlobalSite = hasPermission('manage_theme_footer');
  const [draft, setDraft] = useState<SiteSettings>(() =>
    JSON.parse(JSON.stringify(state.settings))
  );
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(state.settings)));
  }, [state.settings]);

  const handleSave = async () => {
    await saveSiteSettings(draft);
    setSavedMsg('Theme palette, logos, branding, footer, and section visibility applied live!');
    setTimeout(() => setSavedMsg(null), 3200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Theme, Logos, Footer &amp; Sections
          </h2>
          <p className="text-xs sm:text-sm text-ink-500">
            Every visible color, seal, tagline, footer detail, and homepage band is customizable.
          </p>
        </div>

        {canEditGlobalSite && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-gold-300 text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto shadow-md"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save &amp; Apply Live</span>
          </button>
        )}
      </div>

      {!canEditGlobalSite && <AdminLockNotice />}

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm font-semibold text-emerald-900">
          {savedMsg}
        </div>
      )}

      {/* Theme Colors & Presets */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFEAE0]">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#B88424]" />
            <h3 className="font-editorial text-xl font-semibold text-navy-900">Color Palette</h3>
          </div>
          {canEditGlobalSite && (
            <button
              type="button"
              onClick={() =>
                setDraft({ ...draft, themeColors: { ...THEME_PRESETS[0].colors } })
              }
              className="inline-flex items-center gap-1 text-xs font-bold text-azure-600 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Official Angat Colors</span>
            </button>
          )}
        </div>

        {/* Presets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={!canEditGlobalSite}
              onClick={() => setDraft({ ...draft, themeColors: { ...preset.colors } })}
              className="text-left p-3.5 rounded-2xl border border-[#E5DFD3] hover:border-gold-400 bg-ivory-50 transition-all cursor-pointer disabled:opacity-60"
            >
              <div className="flex items-center gap-1.5 mb-2">
                {[
                  preset.colors.navyDark,
                  preset.colors.navyPrimary,
                  preset.colors.accentBlue,
                  preset.colors.accentGold,
                ].map((hex) => (
                  <span
                    key={hex}
                    className="w-5 h-5 rounded-full border border-black/15"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <p className="text-xs font-bold text-navy-900">{preset.label}</p>
            </button>
          ))}
        </div>

        {/* Custom Color Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {COLOR_FIELDS.map(({ key, label }) => (
            <div key={key} className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                {label}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  disabled={!canEditGlobalSite}
                  value={draft.themeColors[key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      themeColors: { ...draft.themeColors, [key]: e.target.value },
                    })
                  }
                  className="w-11 h-9 rounded-lg border border-[#DDD6C7] cursor-pointer disabled:opacity-50"
                />
                <input
                  type="text"
                  disabled={!canEditGlobalSite}
                  value={draft.themeColors[key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      themeColors: { ...draft.themeColors, [key]: e.target.value },
                    })
                  }
                  className="flex-1 px-3 py-2 rounded-xl border border-[#DDD6C7] text-xs font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navbar Logo & Shape-Matched Background Padding */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-5">
        <div className="pb-2 border-b border-[#EFEAE0]">
          <h3 className="font-editorial text-xl font-semibold text-navy-900">
            Navbar Logo &amp; Shape Background Padding
          </h3>
          <p className="text-xs text-ink-500 mt-0.5">
            Choose which logo appears in the top navbar and add a crisp die-cut contour or badge
            padding so dark lettering pops cleanly on navy backgrounds.
          </p>
        </div>

        {(() => {
          const navLogo: NavbarLogoSettings = draft.navbarLogo ?? {
            source: 'tourism-office',
            customLogoUrl: '',
            backdrop: { ...DEFAULT_LOGO_BACKDROP },
          };
          const updateNavLogo = (partial: Partial<NavbarLogoSettings>) => {
            setDraft({
              ...draft,
              navbarLogo: { ...navLogo, ...partial },
            });
          };
          const updateBackdrop = (partial: Partial<NavbarLogoSettings['backdrop']>) => {
            updateNavLogo({
              backdrop: { ...navLogo.backdrop, ...partial },
            });
          };

          const previewSrc = resolveNavbarLogoUrl(draft);
          const previewAlt = resolveNavbarLogoAlt(draft);

          return (
            <div className="space-y-5">
              {/* Live Dark-Navbar Preview */}
              <div className="rounded-2xl p-6 sm:p-7 bg-[#E9E4D9] flex items-center justify-center overflow-visible">
                <div
                  className="w-full max-w-xl rounded-full px-5 h-16 flex items-center gap-3 shadow-xl border border-white/15 overflow-visible"
                  style={{ backgroundColor: draft.themeColors.navyPrimary }}
                >
                  <BrandLogoBadge
                    src={previewSrc}
                    alt={previewAlt}
                    backdrop={navLogo.backdrop}
                    contourScale={0.78}
                    className="-my-4 -ml-1"
                    imgClassName="w-[74px] h-[74px]"
                  />
                  <div className="min-w-0 leading-tight">
                    <p className="font-editorial text-lg font-semibold text-white truncate">
                      {draft.brandName}
                    </p>
                    <p
                      className="text-[11px] font-medium truncate"
                      style={{ color: draft.themeColors.accentGoldLight }}
                    >
                      {draft.tagline.en}
                    </p>
                  </div>
                </div>
              </div>

              {/* Active Logo Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  Active Navbar Logo
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'tourism-office' as NavbarLogoSource, label: 'Angat Tourism Logo' },
                      { id: 'angat-seal' as NavbarLogoSource, label: 'Municipal Seal' },
                      { id: 'custom' as NavbarLogoSource, label: 'Custom Logo Upload' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!canEditGlobalSite}
                      onClick={() => updateNavLogo({ source: opt.id })}
                      className={`px-4 py-2.5 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer disabled:opacity-50 ${
                        navLogo.source === opt.id
                          ? 'bg-navy-900 text-gold-300 border-gold-400 shadow-sm'
                          : 'bg-ivory-50 text-navy-900 border-[#E5DFD3] hover:border-navy-900/35'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {navLogo.source === 'custom' && (
                  <div className="pt-2">
                    <ImageUploadField
                      label="Custom Navbar Logo PNG"
                      value={navLogo.customLogoUrl ?? ''}
                      onChange={(customLogoUrl) => updateNavLogo({ customLogoUrl })}
                      folder="logos"
                      accept="image/png,image/svg+xml,image/webp"
                      checkerboard
                      helperText="Upload a transparent PNG so Auto Logo Shape traces its exact contour."
                      disabled={!canEditGlobalSite}
                    />
                  </div>
                )}
              </div>

              {/* Background Padding Toggle */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4">
                <div>
                  <p className="text-sm font-bold text-navy-900">
                    Shape-Matched Background Padding
                  </p>
                  <p className="text-xs text-ink-500">
                    Also applied wherever the Tourism Logo sits on dark navy (Footer, Leadership,
                    Plan Your Visit &amp; Core).
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    disabled={!canEditGlobalSite}
                    checked={navLogo.backdrop.enabled}
                    onChange={(e) => updateBackdrop({ enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#DDD6C7] rounded-full peer peer-checked:bg-navy-900 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 peer-disabled:opacity-50" />
                </label>
              </div>

              {navLogo.backdrop.enabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
                  {/* Shape Style */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      Background Shape
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'auto-contour' as LogoBackdropShape, label: 'Auto Logo Shape' },
                          { id: 'arch' as LogoBackdropShape, label: 'Arch / Dome' },
                          { id: 'circle' as LogoBackdropShape, label: 'Circle' },
                          { id: 'rounded' as LogoBackdropShape, label: 'Rounded Square' },
                          { id: 'none' as LogoBackdropShape, label: 'None' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!canEditGlobalSite}
                          onClick={() => updateBackdrop({ shape: opt.id })}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                            navLogo.backdrop.shape === opt.id
                              ? 'bg-navy-900 text-gold-300 border-navy-900'
                              : 'bg-white text-ink-700 border-[#DDD6C7] hover:bg-ivory-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Background Color + Quick Swatches */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
                      Background Padding Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        disabled={!canEditGlobalSite}
                        value={navLogo.backdrop.color}
                        onChange={(e) => updateBackdrop({ color: e.target.value })}
                        className="w-11 h-9 rounded-lg border border-[#DDD6C7] cursor-pointer disabled:opacity-50"
                      />
                      <input
                        type="text"
                        disabled={!canEditGlobalSite}
                        value={navLogo.backdrop.color}
                        onChange={(e) => updateBackdrop({ color: e.target.value })}
                        className="w-28 px-3 py-2 rounded-xl border border-[#DDD6C7] text-xs font-mono"
                      />
                      <div className="flex items-center gap-1.5">
                        {['#FFFFFF', '#FBF9F5', '#F5C431', '#081840'].map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            disabled={!canEditGlobalSite}
                            onClick={() => updateBackdrop({ color: hex })}
                            title={hex}
                            className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                              navLogo.backdrop.color.toUpperCase() === hex
                                ? 'border-azure-600 scale-110'
                                : 'border-[#CCC5B6]'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Padding Thickness Slider */}
                  <div className="md:col-span-2 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-navy-900">
                      <span>Padding Thickness</span>
                      <span className="px-2 py-0.5 rounded-full bg-navy-900 text-gold-300 font-mono">
                        {navLogo.backdrop.paddingPx}px
                      </span>
                    </div>
                    <input
                      type="range"
                      disabled={!canEditGlobalSite}
                      min={1}
                      max={14}
                      value={navLogo.backdrop.paddingPx}
                      onChange={(e) => updateBackdrop({ paddingPx: Number(e.target.value) })}
                      className="w-full accent-navy-900"
                    />
                    <div className="flex items-center justify-between text-[11px] text-ink-500">
                      <span>1px · Subtle Edge</span>
                      <span>14px · Bold Sticker Frame</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* Logos & Branding */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-5">
        <h3 className="font-editorial text-xl font-semibold text-navy-900 pb-2 border-b border-[#EFEAE0]">
          Logos &amp; Brand Identity
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Brand Name
            </label>
            <input
              type="text"
              disabled={!canEditGlobalSite}
              value={draft.brandName}
              onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Municipality Label
            </label>
            <input
              type="text"
              disabled={!canEditGlobalSite}
              value={draft.municipality}
              onChange={(e) => setDraft({ ...draft, municipality: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Mayor&apos;s Tagline
            </label>
            <input
              type="text"
              disabled={!canEditGlobalSite}
              value={draft.mayorTagline}
              onChange={(e) => setDraft({ ...draft, mayorTagline: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
            />
          </div>
        </div>

        <LocalizedInput
          label="Site Tagline"
          value={draft.tagline}
          disabled={!canEditGlobalSite}
          onChange={(tagline) => setDraft({ ...draft, tagline })}
        />

        <ImageUploadField
          label="Municipal Seal (Navbar + Footer)"
          value={draft.logos.angatSeal}
          onChange={(angatSeal) => setDraft({ ...draft, logos: { ...draft.logos, angatSeal } })}
          folder="logos"
          accept="image/png,image/svg+xml,image/webp"
          checkerboard
          helperText="Transparent PNG recommended — rendered with no white box."
          disabled={!canEditGlobalSite}
        />

        <ImageUploadField
          label="Angat Tourism Office Logo (Navbar, Footer, Plan Your Visit, Leadership & Core)"
          value={draft.logos.tourismOffice}
          onChange={(tourismOffice) =>
            setDraft({ ...draft, logos: { ...draft.logos, tourismOffice } })
          }
          folder="logos"
          accept="image/png,image/svg+xml,image/webp"
          checkerboard
          helperText="Transparent PNG displayed alongside official municipal emblems."
          disabled={!canEditGlobalSite}
        />

        <ImageUploadField
          label="Asenso at Reporma Logo (Footer Only)"
          value={draft.logos.asensoAtReporma}
          onChange={(asensoAtReporma) =>
            setDraft({ ...draft, logos: { ...draft.logos, asensoAtReporma } })
          }
          folder="logos"
          accept="image/png,image/svg+xml,image/webp"
          checkerboard
          helperText="Displayed exclusively in the footer with transparent background."
          disabled={!canEditGlobalSite}
        />
      </div>

      {/* Footer Details */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-4">
        <h3 className="font-editorial text-xl font-semibold text-navy-900 pb-2 border-b border-[#EFEAE0]">
          Footer &amp; Tourism Office Details
        </h3>

        <LocalizedTextarea
          label="Footer Pride Quote"
          value={draft.footer.prideQuote}
          disabled={!canEditGlobalSite}
          onChange={(prideQuote) => setDraft({ ...draft, footer: { ...draft.footer, prideQuote } })}
          rows={2}
        />
        <LocalizedInput
          label="Brochure Credit"
          value={draft.footer.brochureCredit}
          disabled={!canEditGlobalSite}
          onChange={(brochureCredit) =>
            setDraft({ ...draft, footer: { ...draft.footer, brochureCredit } })
          }
        />
        <LocalizedInput
          label="Copyright / Rights Text"
          value={draft.footer.rights}
          disabled={!canEditGlobalSite}
          onChange={(rights) => setDraft({ ...draft, footer: { ...draft.footer, rights } })}
        />
        <LocalizedInput
          label="Office Name"
          value={draft.footer.officeName}
          disabled={!canEditGlobalSite}
          onChange={(officeName) => setDraft({ ...draft, footer: { ...draft.footer, officeName } })}
        />
        <LocalizedInput
          label="Office Hours"
          value={draft.footer.officeHours}
          disabled={!canEditGlobalSite}
          onChange={(officeHours) =>
            setDraft({ ...draft, footer: { ...draft.footer, officeHours } })
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Address
            </label>
            <input
              type="text"
              disabled={!canEditGlobalSite}
              value={draft.footer.address}
              onChange={(e) => setDraft({ ...draft, footer: { ...draft.footer, address: e.target.value } })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Phone Number
            </label>
            <input
              type="text"
              disabled={!canEditGlobalSite}
              value={draft.footer.phone}
              onChange={(e) => setDraft({ ...draft, footer: { ...draft.footer, phone: e.target.value } })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Email Address
            </label>
            <input
              type="email"
              disabled={!canEditGlobalSite}
              value={draft.footer.email}
              onChange={(e) => setDraft({ ...draft, footer: { ...draft.footer, email: e.target.value } })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-ink-500">
              Facebook Page URL
            </label>
            <input
              type="text"
              disabled={!canEditGlobalSite}
              value={draft.footer.facebookUrl}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  footer: { ...draft.footer, facebookUrl: e.target.value },
                  facebookIntegration: {
                    pageUrl: e.target.value,
                    pageHandle: draft.facebookIntegration?.pageHandle ?? '@angat.tourism',
                    showEmbedFeed: draft.facebookIntegration?.showEmbedFeed ?? true,
                  },
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
            />
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-ivory-50 border border-[#E5DFD3] cursor-pointer">
          <span className="text-xs font-bold text-navy-900">
            Show &quot;Live from {draft.facebookIntegration?.pageHandle ?? '@angat.tourism'}&quot;
            Facebook Feed in Announcements
          </span>
          <input
            type="checkbox"
            disabled={!canEditGlobalSite}
            checked={draft.facebookIntegration?.showEmbedFeed ?? true}
            onChange={(e) =>
              setDraft({
                ...draft,
                facebookIntegration: {
                  pageUrl: draft.facebookIntegration?.pageUrl ?? draft.footer.facebookUrl,
                  pageHandle: draft.facebookIntegration?.pageHandle ?? '@angat.tourism',
                  showEmbedFeed: e.target.checked,
                },
              })
            }
            className="w-4 h-4 accent-[#1877F2]"
          />
        </label>
      </div>

      {/* Section Visibility Toggles */}
      <div className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-[#EFEAE0]">
          <Eye className="w-5 h-5 text-[#B88424]" />
          <h3 className="font-editorial text-xl font-semibold text-navy-900">
            Homepage Section Visibility
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {VISIBILITY_LABELS.map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-ivory-50 border border-[#E5DFD3] cursor-pointer"
            >
              <span className="text-xs font-semibold text-navy-900">{label}</span>
              <input
                type="checkbox"
                disabled={!canEditGlobalSite}
                checked={draft.sectionVisibility[key]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    sectionVisibility: {
                      ...draft.sectionVisibility,
                      [key]: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 accent-navy-900 shrink-0"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
