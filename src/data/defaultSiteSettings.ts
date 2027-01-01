import { municipalOfficials } from '@/config/officialsConfig';
import { siteConfig } from '@/config/siteConfig';
import { defaultAnnouncements, defaultLocalProducts } from '@/data/announcementsAndProducts';
import { destinations } from '@/data/destinations';
import { featuredBanners, featuredImages, featuredVideos } from '@/data/featuredMedia';
import { heritageMilestones } from '@/data/heritageTimeline';
import { itineraries as defaultItineraries } from '@/data/itineraries';
import { uiTranslations } from '@/i18n/translations';
import type {
  CmsState,
  HomepageSectionKey,
  HomepageSectionsConfig,
  SiteSettings,
  StaffPermission,
  StaffRoleDefinition,
  ThemeColors,
} from '@/types/tourism';

export const DEFAULT_HOMEPAGE_SECTION_ORDER: HomepageSectionKey[] = [
  'featuredBanners',
  'announcements',
  'localProducts',
  'pillars',
  'destinationsDirectory',
  'featuredVideos',
  'featuredImages',
  'leadershipSection',
  'heritageTimeline',
  'interactiveMap',
  'itineraries',
  'planVisitBanner',
];

export const defaultHomepageSections: HomepageSectionsConfig = {
  order: [...DEFAULT_HOMEPAGE_SECTION_ORDER],
  styles: {},
};

export const ALL_STAFF_PERMISSIONS: StaffPermission[] = [
  'manage_destinations',
  'manage_announcements',
  'manage_products',
  'manage_media',
  'publish_content',
  'manage_hero_video',
  'manage_cutouts',
  'manage_theme_footer',
  'manage_users_roles',
];

export const DEFAULT_STAFF_ROLES: StaffRoleDefinition[] = [
  {
    id: 'admin',
    name: 'Administrator',
    description: 'Full access to publish content, customize website design, and manage staff accounts & roles.',
    permissions: [...ALL_STAFF_PERMISSIONS],
    isSystem: true,
  },
  {
    id: 'editor',
    name: 'Content Editor',
    description: 'Can create and edit drafts for Destinations, Announcements, Local Products, and Featured Media.',
    permissions: [
      'manage_destinations',
      'manage_announcements',
      'manage_products',
      'manage_media',
    ],
    isSystem: true,
  },
];

export const THEME_PRESETS: { id: string; label: string; colors: ThemeColors }[] = [
  {
    id: 'official-angat',
    label: 'Official Angat Navy & Gold',
    colors: {
      navyDark: '#040D24',
      navyPrimary: '#081840',
      accentBlue: '#1D56B8',
      accentGold: '#F5C431',
      accentGoldLight: '#FCE08B',
      surfaceBg: '#FBF9F5',
      cardBg: '#FFFFFF',
      textPrimary: '#0D1627',
      textMuted: '#5A667D',
    },
  },
  {
    id: 'sierra-emerald',
    label: 'Sierra Madre Emerald',
    colors: {
      navyDark: '#061F18',
      navyPrimary: '#0C3B2E',
      accentBlue: '#1F6F54',
      accentGold: '#E8B93B',
      accentGoldLight: '#F7DF94',
      surfaceBg: '#F7FAF7',
      cardBg: '#FFFFFF',
      textPrimary: '#10241D',
      textMuted: '#526860',
    },
  },
  {
    id: 'heritage-terracotta',
    label: 'Baroque Stone & Terracotta',
    colors: {
      navyDark: '#21110D',
      navyPrimary: '#472118',
      accentBlue: '#8C3B27',
      accentGold: '#E6A93B',
      accentGoldLight: '#F7D89C',
      surfaceBg: '#FBF7F2',
      cardBg: '#FFFFFF',
      textPrimary: '#241714',
      textMuted: '#6C5A55',
    },
  },
  {
    id: 'midnight-royal',
    label: 'Midnight Sapphire',
    colors: {
      navyDark: '#050814',
      navyPrimary: '#0F1B3D',
      accentBlue: '#3B82F6',
      accentGold: '#FBBF24',
      accentGoldLight: '#FDE68A',
      surfaceBg: '#F5F7FC',
      cardBg: '#FFFFFF',
      textPrimary: '#0B132B',
      textMuted: '#52607A',
    },
  },
];

export const defaultSiteSettings: SiteSettings = {
  brandName: siteConfig.brandName,
  municipality: siteConfig.municipality,
  tagline: {
    en: siteConfig.tagline.en,
    fil: siteConfig.tagline.fil,
  },
  mayorTagline: siteConfig.mayorTagline,
  logos: {
    angatSeal: siteConfig.logos.angatSeal,
    asensoAtReporma: siteConfig.logos.asensoAtReporma,
    tourismOffice: siteConfig.logos.tourismOffice,
  },
  navbarLogo: {
    source: 'tourism-office',
    customLogoUrl: '',
    backdrop: {
      enabled: true,
      shape: 'auto-contour',
      color: '#FFFFFF',
      paddingPx: 5,
    },
  },
  heroText: {
    badge: {
      en: 'Municipality of Angat · Bulacan, Philippines',
      fil: 'Bayan ng Angat · Bulacan, Pilipinas',
    },
    titleLine1: {
      en: 'Where Living Heritage',
      fil: 'Kung Saan Nagtatagpo ang',
    },
    titleLine2: {
      en: 'Meets the Sierra Madre',
      fil: 'Pamana at Sierra Madre',
    },
    subtitle: {
      en: 'Step inside 340+ years of Baroque artistry, ancestral craftsmanship, lush river highlands, sustainable farms, and warm Bulakenyo hospitality.',
      fil: 'Damhin ang mahigit 340 taon ng sining-Baroko, sinaunang tahanan, luntiang ilog at kabundukan, masaganang sakahan, at mainit na pagtanggap ng mga Angateño.',
    },
    searchPlaceholder: {
      en: 'Search churches, Pugpog highlands, farms, cafés...',
      fil: 'Maghanap ng simbahan, Pugpog, sakahan, kapihan...',
    },
    exploreBtn: {
      en: 'Explore Destinations',
      fil: 'Tuklasin ang mga Destinasyon',
    },
    watchFilmBtn: {
      en: 'Watch Official Film',
      fil: 'Panoorin ang Video',
    },
  },
  prideStats: [
    {
      id: 'heritage-1683',
      value: '1683',
      icon: 'landmark',
      linkUrl: '/categories/heritage-religious',
      label: {
        en: '340+ Years of Living Heritage',
        fil: 'Mahigit 340 Taon ng Buhay na Pamana',
      },
    },
    {
      id: 'barangays-16',
      value: '16 Barangays',
      icon: 'map-pin',
      linkUrl: '/map',
      label: {
        en: 'From Historic Town to Sierra Madre Foothills',
        fil: 'Mula Kabayanan Hanggang Paanan ng Sierra Madre',
      },
    },
    {
      id: 'travel-time',
      value: '~1 Hour',
      icon: 'clock',
      linkUrl: '/plan-your-visit',
      label: {
        en: 'Scenic Drive North of Metro Manila',
        fil: 'Biyahe Pahilaga Mula sa Kamaynilaan',
      },
    },
    {
      id: 'year-round',
      value: 'Year-Round',
      icon: 'compass',
      linkUrl: '/destinations',
      label: {
        en: 'Faith, Nature, Farms, Resorts & Local Food',
        fil: 'Pananampalataya, Kalikasan, Sakahan at Pagkain',
      },
    },
  ],
  heroVideo: {
    sourceUrl: siteConfig.video.hlsManifestUrl,
    sourceType: 'hls',
    posterUrl: siteConfig.video.posterUrl,
    durationSeconds: 207,
    durationLabel: siteConfig.video.durationLabel,
    useFullVideo: true,
    trimStartSeconds: 0,
    trimEndSeconds: 207,
    defaultSoundEnabled: false,
    showAudioToggle: true,
    mediaMode: 'video',
    showWatchFilmButton: true,
    singleImageUrl: siteConfig.video.posterUrl,
    heroSlides: [],
    slideshowDurationSeconds: 5,
    slideshowTransition: 'crossfade',
    stickyBackgroundOnScroll: false,
    scrollBackgroundOpacity: 74,
  },
  facebookIntegration: {
    pageUrl: siteConfig.tourismOffice.facebookUrl,
    pageHandle: '@angat.tourism',
    showEmbedFeed: true,
  },
  heritageSection: {
    eyebrow: {
      en: uiTranslations.en.sections.timelineEyebrow,
      fil: uiTranslations.fil.sections.timelineEyebrow,
    },
    title: {
      en: uiTranslations.en.sections.timelineTitle,
      fil: uiTranslations.fil.sections.timelineTitle,
    },
    description: {
      en: uiTranslations.en.sections.timelineDesc,
      fil: uiTranslations.fil.sections.timelineDesc,
    },
    milestones: JSON.parse(JSON.stringify(heritageMilestones)),
  },
  itinerariesSection: {
    teaserEyebrow: {
      en: uiTranslations.en.sections.itinerariesEyebrow,
      fil: uiTranslations.fil.sections.itinerariesEyebrow,
    },
    teaserTitle: {
      en: uiTranslations.en.sections.itinerariesTitle,
      fil: uiTranslations.fil.sections.itinerariesTitle,
    },
    teaserDescription: {
      en: uiTranslations.en.sections.itinerariesDesc,
      fil: uiTranslations.fil.sections.itinerariesDesc,
    },
    pageEyebrow: {
      en: uiTranslations.en.itinerariesPage.eyebrow,
      fil: uiTranslations.fil.itinerariesPage.eyebrow,
    },
    pageTitle: {
      en: uiTranslations.en.itinerariesPage.title,
      fil: uiTranslations.fil.itinerariesPage.title,
    },
    pageSubtitle: {
      en: uiTranslations.en.itinerariesPage.subtitle,
      fil: uiTranslations.fil.itinerariesPage.subtitle,
    },
    itineraries: JSON.parse(JSON.stringify(defaultItineraries)),
  },
  planVisitSection: {
    bannerEyebrow: {
      en: uiTranslations.en.sections.planBannerEyebrow,
      fil: uiTranslations.fil.sections.planBannerEyebrow,
    },
    bannerTitle: {
      en: uiTranslations.en.sections.planBannerTitle,
      fil: uiTranslations.fil.sections.planBannerTitle,
    },
    bannerDescription: {
      en: uiTranslations.en.sections.planBannerDesc,
      fil: uiTranslations.fil.sections.planBannerDesc,
    },
    bannerCta: {
      en: uiTranslations.en.sections.planBannerCta,
      fil: uiTranslations.fil.sections.planBannerCta,
    },
    pageEyebrow: {
      en: uiTranslations.en.planPage.eyebrow,
      fil: uiTranslations.fil.planPage.eyebrow,
    },
    pageTitle: {
      en: uiTranslations.en.planPage.title,
      fil: uiTranslations.fil.planPage.title,
    },
    pageSubtitle: {
      en: uiTranslations.en.planPage.subtitle,
      fil: uiTranslations.fil.planPage.subtitle,
    },
    gettingHereTitle: {
      en: uiTranslations.en.planPage.gettingHereTitle,
      fil: uiTranslations.fil.planPage.gettingHereTitle,
    },
    byCarTitle: {
      en: uiTranslations.en.planPage.byCarTitle,
      fil: uiTranslations.fil.planPage.byCarTitle,
    },
    byCarSteps: uiTranslations.en.planPage.byCarSteps.map((en, i) => ({
      en,
      fil: uiTranslations.fil.planPage.byCarSteps[i] ?? en,
    })),
    byCommuteTitle: {
      en: uiTranslations.en.planPage.byCommuteTitle,
      fil: uiTranslations.fil.planPage.byCommuteTitle,
    },
    byCommuteSteps: uiTranslations.en.planPage.byCommuteSteps.map((en, i) => ({
      en,
      fil: uiTranslations.fil.planPage.byCommuteSteps[i] ?? en,
    })),
    tipsTitle: {
      en: uiTranslations.en.planPage.tipsTitle,
      fil: uiTranslations.fil.planPage.tipsTitle,
    },
    tips: uiTranslations.en.planPage.tips.map((tip, i) => ({
      id: `tip-${i + 1}`,
      title: {
        en: tip.title,
        fil: uiTranslations.fil.planPage.tips[i]?.title ?? tip.title,
      },
      body: {
        en: tip.body,
        fil: uiTranslations.fil.planPage.tips[i]?.body ?? tip.body,
      },
    })),
    officeNote: {
      en: uiTranslations.en.planPage.officeNote,
      fil: uiTranslations.fil.planPage.officeNote,
    },
    googleMapsHallUrl: siteConfig.tourismOffice.googleMapsHallUrl,
  },
  footer: {
    prideQuote: {
      en: 'Proudly celebrating the heritage, nature, farms, and people of Angat, Bulacan.',
      fil: 'Buong pagmamalaking itinatampok ang pamana, kalikasan, sakahan, at mamamayan ng Angat, Bulacan.',
    },
    brochureCredit: {
      en: 'Digital companion to the official Angat Tourism Brochure.',
      fil: 'Opisyal na digital na katuwang ng Angat Tourism Brochure.',
    },
    rights: {
      en: 'Municipality of Angat, Bulacan · Lakbay Angat.',
      fil: 'Pamahalaang Bayan ng Angat, Bulacan · Lakbay Angat.',
    },
    officeName: {
      en: siteConfig.tourismOffice.name.en,
      fil: siteConfig.tourismOffice.name.fil,
    },
    address: siteConfig.tourismOffice.address,
    officeHours: {
      en: siteConfig.tourismOffice.officeHours.en,
      fil: siteConfig.tourismOffice.officeHours.fil,
    },
    phone: siteConfig.tourismOffice.phonePlaceholder,
    email: siteConfig.tourismOffice.emailPlaceholder,
    facebookUrl: siteConfig.tourismOffice.facebookUrl,
    facebookLabel: siteConfig.tourismOffice.facebookLabel,
  },
  themeColors: { ...THEME_PRESETS[0].colors },
  homepageSections: {
    order: [...DEFAULT_HOMEPAGE_SECTION_ORDER],
    styles: {},
  },
  featuredCarousel: {
    autoSlide: true,
    intervalSeconds: 5,
  },
  sectionVisibility: {
    featuredStrip: false,
    prideStats: true,
    featuredBanners: true,
    announcements: true,
    localProducts: true,
    pillars: true,
    destinationsDirectory: true,
    featuredVideos: true,
    featuredImages: true,
    leadershipSection: true,
    floatingCutouts: true,
    heritageTimeline: true,
    interactiveMap: true,
    itineraries: true,
    planVisitBanner: true,
  },
};

export function createDefaultCmsState(): CmsState {
  return {
    settings: JSON.parse(JSON.stringify(defaultSiteSettings)) as SiteSettings,
    officials: JSON.parse(JSON.stringify(municipalOfficials)),
    roles: JSON.parse(JSON.stringify(DEFAULT_STAFF_ROLES)),
    destinations: destinations.map((d) => ({
      ...JSON.parse(JSON.stringify(d)),
      status: d.status ?? 'published',
    })),
    announcements: JSON.parse(JSON.stringify(defaultAnnouncements)),
    products: JSON.parse(JSON.stringify(defaultLocalProducts)),
    banners: featuredBanners.map((b) => ({
      ...JSON.parse(JSON.stringify(b)),
      status: b.status ?? 'published',
    })),
    videos: featuredVideos.map((v) => ({
      ...JSON.parse(JSON.stringify(v)),
      status: v.status ?? 'published',
    })),
    images: featuredImages.map((i) => ({
      ...JSON.parse(JSON.stringify(i)),
      status: i.status ?? 'published',
    })),
    updatedAt: new Date().toISOString(),
  };
}
