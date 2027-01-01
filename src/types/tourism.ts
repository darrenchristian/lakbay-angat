export type Language = 'en' | 'fil';

export interface LocalizedText {
  en: string;
  fil: string;
}

export type PublishStatus = 'draft' | 'published';

export type StaffRole = string;

export type StaffPermission =
  | 'manage_destinations'
  | 'manage_announcements'
  | 'manage_products'
  | 'manage_media'
  | 'publish_content'
  | 'manage_hero_video'
  | 'manage_cutouts'
  | 'manage_theme_footer'
  | 'manage_users_roles';

export interface StaffRoleDefinition {
  id: string;
  name: string;
  description: string;
  permissions: StaffPermission[];
  isSystem?: boolean;
}

export interface StaffUser {
  id: string;
  email: string;
  fullName: string;
  role: StaffRole;
  permissions?: StaffPermission[];
  authSource: 'local' | 'supabase';
}

export interface StaffAccountSummary {
  id: string;
  email: string;
  fullName: string;
  role: string;
  createdAt?: string;
  lastSignInAt?: string | null;
}

export type CutoutGroup = 'officials' | 'tourism-staff' | 'cso-partners';

export type CutoutHierarchyTier = 'mayor' | 'tourism-officer' | 'councilor' | 'staff-partner';

export type CategorySlug = string;

export type CategoryIconName =
  | 'Landmark'
  | 'Mountain'
  | 'Sprout'
  | 'Trees'
  | 'UtensilsCrossed'
  | 'Compass'
  | 'Waves'
  | 'Camera'
  | 'Music'
  | 'ShoppingBag'
  | 'Church'
  | 'Tent'
  | 'Coffee'
  | 'Sparkles'
  | 'MapPin';

export interface Category {
  id: string;
  slug: CategorySlug;
  name: LocalizedText;
  shortName: LocalizedText;
  brochureHeading: string;
  tagline: LocalizedText;
  description: LocalizedText;
  heroImage: string;
  accentHex: string;
  badgeClass: string;
  pinHex: string;
  iconName: CategoryIconName;
}

export interface DestinationMedia {
  id: string;
  url: string;
  caption: LocalizedText;
  alt: LocalizedText;
  isPrimary?: boolean;
  featured?: boolean;
}

export interface ModuleVideoAttachment {
  id: string;
  title: LocalizedText;
  description?: LocalizedText;
  sourceType: 'mp4' | 'hls' | 'youtube';
  sourceUrl: string;
  thumbnailUrl: string;
  durationLabel: string;
  startSeconds?: number;
  featured?: boolean;
}

export interface VenueSpotlight {
  id: string;
  name: string;
  subtitle: LocalizedText;
  locationNote: LocalizedText;
  imageUrl: string;
  googleMapsQuery: string;
}

export interface Destination {
  id: string;
  slug: string;
  categorySlug: CategorySlug;
  name: LocalizedText;
  tagline: LocalizedText;
  /** Verbatim English brochure copy from Canva DAHeaUTWUdY + natural Filipino translation */
  brochureDescription: LocalizedText;
  visitorNotes: LocalizedText;
  barangay: string;
  addressLabel: LocalizedText;
  coordinates: {
    lat: number;
    lng: number;
  };
  googleMapsQuery: string;
  bestTimeToVisit: LocalizedText;
  highlights: LocalizedText[];
  heroImage: string;
  gallery: DestinationMedia[];
  videos?: ModuleVideoAttachment[];
  spotlights?: VenueSpotlight[];
  featured?: boolean;
  yearEstablished?: string;
  status?: PublishStatus;
}

export interface ItineraryStop {
  timeLabel: LocalizedText;
  destinationSlug: string;
  activityNote: LocalizedText;
}

export interface Itinerary {
  id: string;
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  durationLabel: LocalizedText;
  audienceLabel: LocalizedText;
  coverImage: string;
  accentCategory: CategorySlug;
  stops: ItineraryStop[];
}

export interface HeritageMilestone {
  id: string;
  eraLabel: string;
  title: LocalizedText;
  narrative: LocalizedText;
  destinationSlug: string;
  imageUrl: string;
}

export interface DestinationFilter {
  categorySlug?: CategorySlug | 'all';
  query?: string;
  language?: Language;
}

export interface FeaturedCarouselSettings {
  autoSlide: boolean;
  intervalSeconds: number;
}

export interface FeaturedBanner {
  id: string;
  slug: string;
  badge: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  ctaLabel: LocalizedText;
  ctaTo: string;
  imageUrl: string;
  accentHex: string;
  active: boolean;
  status?: PublishStatus;
  sourceKind?: 'custom' | 'destination' | 'announcement' | 'product' | 'video' | 'image';
  video?: FeaturedVideo;
  photo?: DestinationMedia;
}

export interface FeaturedVideo {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  categoryLabel: LocalizedText;
  durationLabel: string;
  thumbnailUrl: string;
  sourceType: 'hls' | 'mp4' | 'youtube';
  sourceUrl: string;
  startSeconds?: number;
  featured?: boolean;
  status?: PublishStatus;
  sourceOriginLabel?: LocalizedText;
  isAutoLinked?: boolean;
}

export interface FeaturedImage {
  id: string;
  title: LocalizedText;
  caption: LocalizedText;
  locationLabel: string;
  categorySlug: CategorySlug;
  imageUrl: string;
  spanWide?: boolean;
  destinationSlug?: string;
  featured?: boolean;
  status?: PublishStatus;
  sourceOriginLabel?: LocalizedText;
  isAutoLinked?: boolean;
}

export type UnifiedFeaturedItemKind =
  | 'destination'
  | 'announcement'
  | 'product'
  | 'video'
  | 'image'
  | 'banner';

export interface UnifiedFeaturedStripItem {
  id: string;
  kind: UnifiedFeaturedItemKind;
  badge: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  locationOrMeta: string;
  imageUrl: string;
  accentHex: string;
  to?: string;
  externalUrl?: string;
  video?: FeaturedVideo;
  photo?: DestinationMedia;
}

export interface Announcement {
  id: string;
  slug: string;
  title: LocalizedText;
  body: LocalizedText;
  tag: LocalizedText;
  eventDate: string;
  ctaLabel?: LocalizedText;
  ctaUrl?: string;
  imageUrl?: string;
  gallery?: DestinationMedia[];
  videos?: ModuleVideoAttachment[];
  pinned?: boolean;
  featured?: boolean;
  source?: 'manual' | 'facebook';
  facebookPostId?: string;
  facebookPostUrl?: string;
  status: PublishStatus;
}

export interface LocalProduct {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  categoryLabel: LocalizedText;
  priceRange: string;
  sellerName: string;
  barangay: string;
  contactNote?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  googleMapsQuery?: string;
  imageUrl: string;
  gallery?: DestinationMedia[];
  videos?: ModuleVideoAttachment[];
  featured?: boolean;
  status: PublishStatus;
}

export interface ThemeColors {
  navyDark: string;
  navyPrimary: string;
  accentBlue: string;
  accentGold: string;
  accentGoldLight: string;
  surfaceBg: string;
  cardBg: string;
  textPrimary: string;
  textMuted: string;
}

export type HeroMediaMode = 'video' | 'image' | 'slideshow';

export type HeroSlideTransition = 'crossfade' | 'ken-burns';

export interface HeroSlide {
  id: string;
  imageUrl: string;
  caption?: string;
}

export interface HeroVideoSettings {
  sourceUrl: string;
  sourceType: 'hls' | 'mp4';
  posterUrl: string;
  durationSeconds: number;
  durationLabel: string;
  useFullVideo: boolean;
  trimStartSeconds: number;
  trimEndSeconds: number;
  defaultSoundEnabled: boolean;
  showAudioToggle: boolean;
  mediaMode?: HeroMediaMode;
  showWatchFilmButton?: boolean;
  singleImageUrl?: string;
  heroSlides?: HeroSlide[];
  slideshowDurationSeconds?: number;
  slideshowTransition?: HeroSlideTransition;
  stickyBackgroundOnScroll?: boolean;
  scrollBackgroundOpacity?: number;
}

export type PrideStatIcon =
  | 'landmark'
  | 'map-pin'
  | 'clock'
  | 'compass'
  | 'sparkles'
  | 'mountain'
  | 'sprout'
  | 'utensils'
  | 'calendar'
  | 'heart'
  | 'none';

export interface PrideStat {
  id?: string;
  value: string;
  label: LocalizedText;
  icon?: PrideStatIcon;
  linkUrl?: string;
}

export interface SectionVisibility {
  featuredStrip: boolean;
  prideStats: boolean;
  featuredBanners: boolean;
  announcements: boolean;
  localProducts: boolean;
  pillars: boolean;
  destinationsDirectory: boolean;
  featuredVideos: boolean;
  featuredImages: boolean;
  leadershipSection: boolean;
  floatingCutouts: boolean;
  heritageTimeline: boolean;
  interactiveMap: boolean;
  itineraries: boolean;
  planVisitBanner: boolean;
}

export interface FacebookIntegrationSettings {
  pageUrl: string;
  pageHandle: string;
  showEmbedFeed: boolean;
  lastSyncedAt?: string;
}

export interface HeritageSectionSettings {
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  milestones: HeritageMilestone[];
}

export interface ItinerariesSectionSettings {
  teaserEyebrow: LocalizedText;
  teaserTitle: LocalizedText;
  teaserDescription: LocalizedText;
  pageEyebrow: LocalizedText;
  pageTitle: LocalizedText;
  pageSubtitle: LocalizedText;
  itineraries: Itinerary[];
}

export interface VisitorEtiquetteTip {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
}

export interface PlanVisitSectionSettings {
  bannerEyebrow: LocalizedText;
  bannerTitle: LocalizedText;
  bannerDescription: LocalizedText;
  bannerCta: LocalizedText;
  pageEyebrow: LocalizedText;
  pageTitle: LocalizedText;
  pageSubtitle: LocalizedText;
  gettingHereTitle: LocalizedText;
  byCarTitle: LocalizedText;
  byCarSteps: LocalizedText[];
  byCommuteTitle: LocalizedText;
  byCommuteSteps: LocalizedText[];
  tipsTitle: LocalizedText;
  tips: VisitorEtiquetteTip[];
  officeNote: LocalizedText;
  googleMapsHallUrl: string;
}

export type NavbarLogoSource = 'tourism-office' | 'angat-seal' | 'custom';

export type LogoBackdropShape = 'auto-contour' | 'arch' | 'circle' | 'rounded' | 'none';

export interface LogoBackdropSettings {
  enabled: boolean;
  shape: LogoBackdropShape;
  color: string;
  paddingPx: number;
}

export interface NavbarLogoSettings {
  source: NavbarLogoSource;
  customLogoUrl?: string;
  backdrop: LogoBackdropSettings;
}

export type HomepageSectionKey =
  | 'featuredBanners'
  | 'announcements'
  | 'localProducts'
  | 'pillars'
  | 'destinationsDirectory'
  | 'featuredVideos'
  | 'featuredImages'
  | 'leadershipSection'
  | 'heritageTimeline'
  | 'interactiveMap'
  | 'itineraries'
  | 'planVisitBanner';

export interface HomepageSectionStyle {
  bgMode: 'default' | 'color' | 'image';
  bgColor?: string;
  bgImageUrl?: string;
  overlayOpacity?: number;
  textTone?: 'auto' | 'light' | 'dark';
}

export interface HomepageSectionsConfig {
  order: HomepageSectionKey[];
  styles: Partial<Record<HomepageSectionKey, HomepageSectionStyle>>;
}

export interface SiteSettings {
  brandName: string;
  municipality: string;
  tagline: LocalizedText;
  mayorTagline: string;
  logos: {
    angatSeal: string;
    asensoAtReporma: string;
    tourismOffice: string;
  };
  navbarLogo?: NavbarLogoSettings;
  heroText: {
    badge: LocalizedText;
    titleLine1: LocalizedText;
    titleLine2: LocalizedText;
    subtitle: LocalizedText;
    searchPlaceholder: LocalizedText;
    exploreBtn: LocalizedText;
    watchFilmBtn: LocalizedText;
  };
  prideStats: PrideStat[];
  heroVideo: HeroVideoSettings;
  facebookIntegration?: FacebookIntegrationSettings;
  heritageSection?: HeritageSectionSettings;
  itinerariesSection?: ItinerariesSectionSettings;
  planVisitSection?: PlanVisitSectionSettings;
  footer: {
    prideQuote: LocalizedText;
    brochureCredit: LocalizedText;
    rights: LocalizedText;
    officeName: LocalizedText;
    address: string;
    officeHours: LocalizedText;
    phone: string;
    email: string;
    facebookUrl: string;
    facebookLabel: string;
  };
  themeColors: ThemeColors;
  sectionVisibility: SectionVisibility;
  homepageSections?: HomepageSectionsConfig;
  featuredCarousel?: FeaturedCarouselSettings;
  categories?: Category[];
}

export interface OfficialRecord {
  id: string;
  name: string;
  roleTitle: LocalizedText;
  officeBadge: LocalizedText;
  welcomeQuote: LocalizedText;
  cutoutImageUrl: string;
  dropInFileName?: string;
  group?: CutoutGroup;
  hierarchyTier?: CutoutHierarchyTier;
  showInFloatingCorner?: boolean;
  isMayorFeatured?: boolean;
  isPlaceholder?: boolean;
}

export interface DailyVisitPoint {
  date: string;
  label: string;
  views: number;
  uniqueSessions: number;
}

export interface TopPageMetric {
  path: string;
  views: number;
}

export interface VisitorAnalyticsSummary {
  totalViews: number;
  uniqueSessions: number;
  todayViews: number;
  mobileSharePercent: number;
  dailySeries: DailyVisitPoint[];
  topPages: TopPageMetric[];
}

export interface CmsState {
  settings: SiteSettings;
  officials: OfficialRecord[];
  roles: StaffRoleDefinition[];
  destinations: Destination[];
  announcements: Announcement[];
  products: LocalProduct[];
  banners: FeaturedBanner[];
  videos: FeaturedVideo[];
  images: FeaturedImage[];
  updatedAt: string;
}
