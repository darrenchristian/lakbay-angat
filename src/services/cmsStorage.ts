import {
  ALL_STAFF_PERMISSIONS,
  DEFAULT_HOMEPAGE_SECTION_ORDER,
  DEFAULT_STAFF_ROLES,
  createDefaultCmsState,
  defaultSiteSettings,
} from '@/data/defaultSiteSettings';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  Announcement,
  Category,
  CmsState,
  Destination,
  FeaturedBanner,
  FeaturedCarouselSettings,
  FeaturedImage,
  FeaturedVideo,
  HeroVideoSettings,
  HomepageSectionKey,
  HomepageSectionStyle,
  HomepageSectionsConfig,
  LocalProduct,
  NavbarLogoSettings,
  PublishStatus,
  StaffAccountSummary,
  StaffPermission,
  StaffRole,
  StaffRoleDefinition,
  StaffUser,
  UnifiedFeaturedStripItem,
} from '@/types/tourism';
import { categories as defaultCategories } from '@/data/categories';

export const CMS_STORAGE_KEY = 'lakbay-angat-cms-state-v1';
export const CMS_LOCAL_SESSION_KEY = 'lakbay-angat-core-session-v1';

export const DEMO_LOCAL_ACCOUNTS: Record<string, { password: string; user: StaffUser }> = {
  'admin@angat.gov.ph': {
    password: 'angat-admin-2026',
    user: {
      id: 'local-admin-1',
      email: 'admin@angat.gov.ph',
      fullName: 'Tourism Administrator',
      role: 'admin',
      permissions: [...ALL_STAFF_PERMISSIONS],
      authSource: 'local',
    },
  },
  'editor@angat.gov.ph': {
    password: 'angat-editor-2026',
    user: {
      id: 'local-editor-1',
      email: 'editor@angat.gov.ph',
      fullName: 'Tourism Content Editor',
      role: 'editor',
      permissions: [
        'manage_destinations',
        'manage_announcements',
        'manage_products',
        'manage_media',
      ],
      authSource: 'local',
    },
  },
};

export type CmsContentTable =
  | 'destinations'
  | 'announcements'
  | 'local_products'
  | 'featured_banners'
  | 'featured_videos'
  | 'featured_images';

export function clampHeroVideoTrim(video: HeroVideoSettings): HeroVideoSettings {
  const maxDur = Math.max(5, Math.floor(video.durationSeconds || 207));
  const start = Math.max(0, Math.min(Math.floor(video.trimStartSeconds || 0), maxDur - 2));
  const rawEnd = Math.floor(video.trimEndSeconds || maxDur);
  const end = Math.max(start + 2, Math.min(rawEnd, maxDur));
  const rawOpacity = Number(video.scrollBackgroundOpacity);
  const scrollBackgroundOpacity = Number.isFinite(rawOpacity)
    ? Math.max(55, Math.min(88, Math.round(rawOpacity)))
    : 74;
  return {
    ...video,
    durationSeconds: maxDur,
    trimStartSeconds: start,
    trimEndSeconds: end,
    stickyBackgroundOnScroll: Boolean(video.stickyBackgroundOnScroll),
    scrollBackgroundOpacity,
  };
}

export function normalizeNavbarLogoSettings(
  input?: Partial<NavbarLogoSettings> | null
): NavbarLogoSettings {
  const def = defaultSiteSettings.navbarLogo!;
  const rawPad = Number(input?.backdrop?.paddingPx);
  const paddingPx = Number.isFinite(rawPad) ? Math.max(0, Math.min(14, Math.round(rawPad))) : def.backdrop.paddingPx;
  const source =
    input?.source === 'angat-seal' || input?.source === 'custom' || input?.source === 'tourism-office'
      ? input.source
      : def.source;
  const shape =
    input?.backdrop?.shape === 'arch' ||
    input?.backdrop?.shape === 'circle' ||
    input?.backdrop?.shape === 'rounded' ||
    input?.backdrop?.shape === 'none' ||
    input?.backdrop?.shape === 'auto-contour'
      ? input.backdrop.shape
      : def.backdrop.shape;

  return {
    source,
    customLogoUrl: typeof input?.customLogoUrl === 'string' ? input.customLogoUrl : '',
    backdrop: {
      enabled: input?.backdrop?.enabled !== undefined ? Boolean(input.backdrop.enabled) : def.backdrop.enabled,
      shape,
      color:
        typeof input?.backdrop?.color === 'string' && input.backdrop.color.trim()
          ? input.backdrop.color.trim()
          : def.backdrop.color,
      paddingPx,
    },
  };
}

export function getPermissionsForRole(
  role: StaffRole | null | undefined,
  roles: StaffRoleDefinition[] = DEFAULT_STAFF_ROLES,
  explicitPermissions?: StaffPermission[]
): StaffPermission[] {
  if (!role) return [];
  if (role === 'admin') return [...ALL_STAFF_PERMISSIONS];
  if (explicitPermissions && explicitPermissions.length > 0) return explicitPermissions;
  const matched = roles.find((r) => r.id === role);
  return matched ? [...matched.permissions] : [];
}

export function roleHasPermission(
  user: StaffUser | null | undefined,
  permission: StaffPermission,
  roles: StaffRoleDefinition[] = DEFAULT_STAFF_ROLES
): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  const perms = getPermissionsForRole(user.role, roles, user.permissions);
  return perms.includes(permission);
}

export function canRolePublish(
  role: StaffRole | null | undefined,
  roles: StaffRoleDefinition[] = DEFAULT_STAFF_ROLES,
  explicitPermissions?: StaffPermission[]
): boolean {
  if (!role) return false;
  if (role === 'admin') return true;
  return getPermissionsForRole(role, roles, explicitPermissions).includes('publish_content');
}

export function canRoleEditGlobalSite(
  role: StaffRole | null | undefined,
  roles: StaffRoleDefinition[] = DEFAULT_STAFF_ROLES,
  explicitPermissions?: StaffPermission[]
): boolean {
  if (!role) return false;
  if (role === 'admin') return true;
  const perms = getPermissionsForRole(role, roles, explicitPermissions);
  return (
    perms.includes('manage_hero_video') ||
    perms.includes('manage_cutouts') ||
    perms.includes('manage_theme_footer')
  );
}

export function resolveSaveStatusForRole(
  role: StaffRole,
  requestedStatus: PublishStatus,
  roles: StaffRoleDefinition[] = DEFAULT_STAFF_ROLES,
  explicitPermissions?: StaffPermission[]
): PublishStatus {
  if (!canRolePublish(role, roles, explicitPermissions)) return 'draft';
  return requestedStatus;
}

/**
 * When a user with Publish permission stars an item as Featured,
 * automatically publish Drafts so it appears live on the homepage immediately.
 */
export function resolveFeatureToggleStatus(
  currentStatus: PublishStatus | undefined,
  nextFeatured: boolean,
  canPublish: boolean
): PublishStatus {
  const safeCurrent: PublishStatus = currentStatus ?? 'published';
  if (nextFeatured && canPublish) return 'published';
  return safeCurrent;
}

/**
 * Build a Google Maps link for a Local Product using exact lat/lng when provided,
 * falling back cleanly to googleMapsQuery or seller + barangay.
 */
export function buildProductGoogleMapsUrl(product: LocalProduct): string {
  if (
    product.coordinates &&
    Number.isFinite(product.coordinates.lat) &&
    Number.isFinite(product.coordinates.lng)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${product.coordinates.lat},${product.coordinates.lng}`;
  }
  const fallbackQuery =
    product.googleMapsQuery?.trim() || `${product.sellerName} ${product.barangay} Angat Bulacan`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery)}`;
}

export function normalizeFeaturedCarouselSettings(
  input?: Partial<FeaturedCarouselSettings> | null
): FeaturedCarouselSettings {
  const rawSec = Number(input?.intervalSeconds);
  const intervalSeconds = Number.isFinite(rawSec)
    ? Math.max(2, Math.min(30, Math.round(rawSec)))
    : 5;
  return {
    autoSlide: input?.autoSlide !== undefined ? Boolean(input.autoSlide) : true,
    intervalSeconds,
  };
}

/**
 * Safely normalize staff-configured homepage section ordering & per-section backgrounds:
 * - Preserves valid custom order without duplicates
 * - Appends any missing default sections so nothing is accidentally dropped
 * - Clamps overlayOpacity safely between 0 and 85
 */
export function normalizeHomepageSections(
  input?: Partial<HomepageSectionsConfig> | null
): HomepageSectionsConfig {
  const validSet = new Set<HomepageSectionKey>(DEFAULT_HOMEPAGE_SECTION_ORDER);
  const seen = new Set<HomepageSectionKey>();
  const order: HomepageSectionKey[] = [];

  if (Array.isArray(input?.order)) {
    for (const rawKey of input.order) {
      if (validSet.has(rawKey) && !seen.has(rawKey)) {
        seen.add(rawKey);
        order.push(rawKey);
      }
    }
  }
  for (const fallbackKey of DEFAULT_HOMEPAGE_SECTION_ORDER) {
    if (!seen.has(fallbackKey)) {
      order.push(fallbackKey);
    }
  }

  const styles: Partial<Record<HomepageSectionKey, HomepageSectionStyle>> = {};
  const rawStyles = input?.styles;
  if (rawStyles && typeof rawStyles === 'object') {
    for (const key of DEFAULT_HOMEPAGE_SECTION_ORDER) {
      const s = rawStyles[key];
      if (!s || typeof s !== 'object') continue;
      const bgMode: HomepageSectionStyle['bgMode'] =
        s.bgMode === 'color' || s.bgMode === 'image' ? s.bgMode : 'default';
      const rawOpacity = Number(s.overlayOpacity);
      const overlayOpacity = Number.isFinite(rawOpacity)
        ? Math.max(0, Math.min(85, Math.round(rawOpacity)))
        : 45;
      const textTone: HomepageSectionStyle['textTone'] =
        s.textTone === 'light' || s.textTone === 'dark' ? s.textTone : 'auto';
      styles[key] = {
        bgMode,
        bgColor: typeof s.bgColor === 'string' && s.bgColor.trim() ? s.bgColor.trim() : undefined,
        bgImageUrl:
          typeof s.bgImageUrl === 'string' && s.bgImageUrl.trim() ? s.bgImageUrl.trim() : undefined,
        overlayOpacity,
        textTone,
      };
    }
  }

  return { order, styles };
}

/**
 * Derive unified Homepage Featured Highlights banners directly from ALL published
 * ⭐ Featured Destinations, Announcements, Local Products, Featured Videos (incl. auto-linked),
 * Starred Images, and Custom Promo Banners — zero arbitrary 3–4 item cutoff.
 */
export function buildUnifiedFeaturedBanners(params: {
  destinations: Destination[];
  announcements: Announcement[];
  products: LocalProduct[];
  videos?: FeaturedVideo[];
  images?: FeaturedImage[];
  customBanners: FeaturedBanner[];
}): FeaturedBanner[] {
  const fromAnnouncements: FeaturedBanner[] = params.announcements
    .filter((a) => a.status === 'published' && (a.featured || a.pinned))
    .map((a) => ({
      id: `auto-ann-${a.id}`,
      slug: a.slug,
      badge: {
        en: a.pinned ? 'Featured Advisory' : 'Featured Event',
        fil: a.pinned ? 'Mahalagang Abiso' : 'Tampok na Kaganapan',
      },
      title: a.title,
      subtitle: a.body,
      ctaLabel: a.ctaLabel?.en ? a.ctaLabel : { en: 'View Advisory', fil: 'Tingnan ang Abiso' },
      ctaTo: a.ctaUrl || '/#announcements',
      imageUrl: a.imageUrl || '/images/media/cinema-festival-dance.jpg',
      accentHex: '#B88424',
      active: true,
      status: 'published',
      sourceKind: 'announcement',
    }));

  const fromDestinations: FeaturedBanner[] = params.destinations
    .filter((d) => (d.status ?? 'published') === 'published' && d.featured)
    .map((d) => ({
      id: `auto-dest-${d.id}`,
      slug: d.slug,
      badge: {
        en: `Featured Destination · ${d.barangay}`,
        fil: `Tampok na Pook · ${d.barangay}`,
      },
      title: d.name,
      subtitle: d.tagline,
      ctaLabel: { en: 'Explore Landmark', fil: 'Tuklasin ang Pook' },
      ctaTo: `/destinations/${d.slug}`,
      imageUrl: d.heroImage,
      accentHex: '#1D56B8',
      active: true,
      status: 'published',
      sourceKind: 'destination',
    }));

  const fromProducts: FeaturedBanner[] = params.products
    .filter((p) => p.status === 'published' && p.featured)
    .map((p) => ({
      id: `auto-prod-${p.id}`,
      slug: p.slug,
      badge: {
        en: `Featured Pasalubong · ${p.priceRange}`,
        fil: `Tampok na Produkto · ${p.priceRange}`,
      },
      title: p.name,
      subtitle: p.description,
      ctaLabel: { en: 'View Product', fil: 'Tingnan ang Produkto' },
      ctaTo: `/products/${p.slug}`,
      imageUrl: p.imageUrl,
      accentHex: '#0F6B4A',
      active: true,
      status: 'published',
      sourceKind: 'product',
    }));

  const fromVideos: FeaturedBanner[] = (params.videos ?? [])
    .filter((v) => (v.status ?? 'published') === 'published' && (v.featured || v.isAutoLinked))
    .map((v) => ({
      id: `auto-vid-${v.id}`,
      slug: v.slug,
      badge: {
        en: `Featured Video · ${v.durationLabel}`,
        fil: `Tampok na Video · ${v.durationLabel}`,
      },
      title: v.title,
      subtitle: v.sourceOriginLabel || v.description,
      ctaLabel: { en: 'Play Video', fil: 'Panoorin ang Video' },
      ctaTo: '/#featured-videos',
      imageUrl: v.thumbnailUrl,
      accentHex: '#9E2A2B',
      active: true,
      status: 'published',
      sourceKind: 'video',
      video: v,
    }));

  const fromImages: FeaturedBanner[] = (params.images ?? [])
    .filter((i) => (i.status ?? 'published') === 'published' && (i.featured || i.isAutoLinked))
    .map((i) => ({
      id: `auto-img-${i.id}`,
      slug: i.id,
      badge: {
        en: `Featured Photo · ${i.locationLabel}`,
        fil: `Tampok na Larawan · ${i.locationLabel}`,
      },
      title: i.title,
      subtitle: i.sourceOriginLabel || i.caption,
      ctaLabel: { en: 'Expand Photo', fil: 'Buksan ang Larawan' },
      ctaTo: '/#featured-images',
      imageUrl: i.imageUrl,
      accentHex: '#5B4B8A',
      active: true,
      status: 'published',
      sourceKind: 'image',
      photo: {
        id: i.id,
        url: i.imageUrl,
        caption: i.title,
        alt: i.title,
      },
    }));

  const custom: FeaturedBanner[] = params.customBanners
    .filter((b) => (b.status ?? 'published') === 'published' && b.active)
    .map((b) => ({ ...b, sourceKind: 'custom' as const }));

  // Balanced editorial mix: announcements first, destinations, products, videos, photos, then custom promos
  return [
    ...fromAnnouncements,
    ...fromDestinations,
    ...fromProducts,
    ...fromVideos,
    ...fromImages,
    ...custom,
  ];
}

function normalizeMediaUrlKey(url: string): string {
  return (url || '').trim().toLowerCase().replace(/\/+$/, '');
}

/**
 * Resolve active tourism categories from SiteSettings, falling back safely
 * to the 5 official default categories when none are saved yet.
 */
export function resolveActiveCategories(configured?: Category[] | null): Category[] {
  if (Array.isArray(configured) && configured.length > 0) {
    return configured.filter((c) => Boolean(c && c.slug && c.name?.en));
  }
  return defaultCategories;
}

/**
 * Cross-module Featured Videos hub:
 * Combines standalone published Featured Videos with any video attachments
 * marked `featured: true` inside published Destinations, Announcements, or Local Products.
 */
export function buildUnifiedFeaturedVideos(params: {
  videos: FeaturedVideo[];
  destinations: Destination[];
  announcements: Announcement[];
  products: LocalProduct[];
}): FeaturedVideo[] {
  const standalone = params.videos.filter((v) => (v.status ?? 'published') === 'published');
  const seenUrls = new Set(standalone.map((v) => normalizeMediaUrlKey(v.sourceUrl)));
  const linked: FeaturedVideo[] = [];

  const pushLinked = (
    item: {
      id: string;
      title: { en: string; fil: string };
      description?: { en: string; fil: string };
      sourceType: 'mp4' | 'hls' | 'youtube';
      sourceUrl: string;
      thumbnailUrl: string;
      durationLabel: string;
      startSeconds?: number;
      featured?: boolean;
    },
    fallbackThumb: string,
    categoryLabel: { en: string; fil: string },
    originLabel: { en: string; fil: string },
    slugPrefix: string
  ) => {
    if (!item.featured || !item.sourceUrl?.trim()) return;
    const key = normalizeMediaUrlKey(item.sourceUrl);
    if (seenUrls.has(key)) return;
    seenUrls.add(key);
    linked.push({
      id: `linked-vid-${slugPrefix}-${item.id}`,
      slug: `${slugPrefix}-${item.id}`,
      title: item.title,
      description:
        item.description?.en || item.description?.fil
          ? item.description
          : originLabel,
      categoryLabel,
      durationLabel: item.durationLabel || '00:30',
      thumbnailUrl: item.thumbnailUrl || fallbackThumb || '/images/destinations/angat-river.jpg',
      sourceType: item.sourceType,
      sourceUrl: item.sourceUrl,
      startSeconds: item.startSeconds ?? 0,
      featured: false,
      status: 'published',
      sourceOriginLabel: originLabel,
      isAutoLinked: true,
    });
  };

  for (const dest of params.destinations) {
    if ((dest.status ?? 'published') !== 'published') continue;
    for (const vid of dest.videos ?? []) {
      pushLinked(
        vid,
        dest.heroImage,
        { en: 'Destination Video', fil: 'Video ng Pook' },
        { en: `From Destination: ${dest.name.en}`, fil: `Mula sa Pook: ${dest.name.fil || dest.name.en}` },
        `dest-${dest.slug}`
      );
    }
  }

  for (const ann of params.announcements) {
    if (ann.status !== 'published') continue;
    for (const vid of ann.videos ?? []) {
      pushLinked(
        vid,
        ann.imageUrl || '/images/media/cinema-festival-dance.jpg',
        { en: 'Event & Advisory', fil: 'Kaganapan at Abiso' },
        { en: `From Advisory: ${ann.title.en}`, fil: `Mula sa Abiso: ${ann.title.fil || ann.title.en}` },
        `ann-${ann.slug}`
      );
    }
  }

  for (const prod of params.products) {
    if (prod.status !== 'published') continue;
    for (const vid of prod.videos ?? []) {
      pushLinked(
        vid,
        prod.imageUrl,
        { en: 'Local Product', fil: 'Lokal na Produkto' },
        { en: `From Pasalubong: ${prod.name.en}`, fil: `Mula sa Produkto: ${prod.name.fil || prod.name.en}` },
        `prod-${prod.slug}`
      );
    }
  }

  return [...standalone, ...linked];
}

/**
 * Cross-module Featured Images hub:
 * Combines standalone published Featured Images with any gallery photos
 * marked `featured: true` inside published Destinations, Announcements, or Local Products.
 */
export function buildUnifiedFeaturedImages(params: {
  images: FeaturedImage[];
  destinations: Destination[];
  announcements: Announcement[];
  products: LocalProduct[];
  fallbackCategorySlug?: string;
}): FeaturedImage[] {
  const standalone = params.images.filter((i) => (i.status ?? 'published') === 'published');
  const seenUrls = new Set(standalone.map((i) => normalizeMediaUrlKey(i.imageUrl)));
  const linked: FeaturedImage[] = [];
  const defaultCatSlug = params.fallbackCategorySlug || defaultCategories[0].slug;

  for (const dest of params.destinations) {
    if ((dest.status ?? 'published') !== 'published') continue;
    for (const media of dest.gallery ?? []) {
      if (!media.featured || !media.url?.trim()) continue;
      const key = normalizeMediaUrlKey(media.url);
      if (seenUrls.has(key)) continue;
      seenUrls.add(key);
      linked.push({
        id: `linked-img-dest-${dest.id}-${media.id}`,
        title: media.caption?.en ? media.caption : dest.name,
        caption: dest.tagline,
        locationLabel: `${dest.name.en} · ${dest.barangay}`,
        categorySlug: dest.categorySlug || defaultCatSlug,
        imageUrl: media.url,
        destinationSlug: dest.slug,
        status: 'published',
        sourceOriginLabel: {
          en: `From Destination: ${dest.name.en}`,
          fil: `Mula sa Pook: ${dest.name.fil || dest.name.en}`,
        },
        isAutoLinked: true,
      });
    }
  }

  for (const ann of params.announcements) {
    if (ann.status !== 'published') continue;
    for (const media of ann.gallery ?? []) {
      if (!media.featured || !media.url?.trim()) continue;
      const key = normalizeMediaUrlKey(media.url);
      if (seenUrls.has(key)) continue;
      seenUrls.add(key);
      linked.push({
        id: `linked-img-ann-${ann.id}-${media.id}`,
        title: media.caption?.en ? media.caption : ann.title,
        caption: ann.body,
        locationLabel: ann.eventDate || 'Angat Tourism Update',
        categorySlug: defaultCatSlug,
        imageUrl: media.url,
        status: 'published',
        sourceOriginLabel: {
          en: `From Advisory: ${ann.title.en}`,
          fil: `Mula sa Abiso: ${ann.title.fil || ann.title.en}`,
        },
        isAutoLinked: true,
      });
    }
  }

  for (const prod of params.products) {
    if (prod.status !== 'published') continue;
    for (const media of prod.gallery ?? []) {
      if (!media.featured || !media.url?.trim()) continue;
      const key = normalizeMediaUrlKey(media.url);
      if (seenUrls.has(key)) continue;
      seenUrls.add(key);
      linked.push({
        id: `linked-img-prod-${prod.id}-${media.id}`,
        title: media.caption?.en ? media.caption : prod.name,
        caption: prod.description,
        locationLabel: `${prod.sellerName} · ${prod.barangay}`,
        categorySlug: 'food-gastronomy',
        imageUrl: media.url,
        status: 'published',
        sourceOriginLabel: {
          en: `From Pasalubong: ${prod.name.en}`,
          fil: `Mula sa Produkto: ${prod.name.fil || prod.name.en}`,
        },
        isAutoLinked: true,
      });
    }
  }

  return [...standalone, ...linked];
}

/**
 * Unified Top Featured Strip below Hero ("FEATURED IN ANGAT"):
 * Surfaces ALL published items tagged Featured across Destinations, Announcements,
 * Local Products, Featured Videos (incl. auto-linked), Featured Images (starred), and Custom Banners.
 */
export function buildUnifiedFeaturedStrip(params: {
  destinations: Destination[];
  announcements: Announcement[];
  products: LocalProduct[];
  videos: FeaturedVideo[];
  images: FeaturedImage[];
  customBanners: FeaturedBanner[];
}): UnifiedFeaturedStripItem[] {
  const items: UnifiedFeaturedStripItem[] = [];

  for (const d of params.destinations) {
    if ((d.status ?? 'published') !== 'published' || !d.featured) continue;
    items.push({
      id: `strip-dest-${d.id}`,
      kind: 'destination',
      badge: { en: 'Destination', fil: 'Destinasyon' },
      title: d.name,
      subtitle: d.tagline,
      locationOrMeta: d.barangay,
      imageUrl: d.heroImage,
      accentHex: '#1D56B8',
      to: `/destinations/${d.slug}`,
    });
  }

  for (const a of params.announcements) {
    if (a.status !== 'published' || !(a.featured || a.pinned)) continue;
    const isExt = Boolean(a.ctaUrl && /^https?:\/\//i.test(a.ctaUrl));
    items.push({
      id: `strip-ann-${a.id}`,
      kind: 'announcement',
      badge: a.pinned
        ? { en: 'Pinned Advisory', fil: 'Mahalagang Abiso' }
        : { en: 'Event / Advisory', fil: 'Kaganapan / Abiso' },
      title: a.title,
      subtitle: a.body,
      locationOrMeta: a.eventDate,
      imageUrl: a.imageUrl || '/images/media/cinema-festival-dance.jpg',
      accentHex: '#B88424',
      to: isExt ? undefined : a.ctaUrl || '/#announcements',
      externalUrl: isExt ? a.ctaUrl : undefined,
    });
  }

  for (const p of params.products) {
    if (p.status !== 'published' || !p.featured) continue;
    items.push({
      id: `strip-prod-${p.id}`,
      kind: 'product',
      badge: { en: 'Pasalubong', fil: 'Produkto' },
      title: p.name,
      subtitle: p.description,
      locationOrMeta: `${p.priceRange} · ${p.barangay}`,
      imageUrl: p.imageUrl,
      accentHex: '#0F6B4A',
      to: `/products/${p.slug}`,
    });
  }

  for (const v of params.videos) {
    if ((v.status ?? 'published') !== 'published') continue;
    if (!v.featured && !v.isAutoLinked) continue;
    items.push({
      id: `strip-vid-${v.id}`,
      kind: 'video',
      badge: { en: 'Video', fil: 'Video' },
      title: v.title,
      subtitle: v.sourceOriginLabel || v.description,
      locationOrMeta: v.durationLabel,
      imageUrl: v.thumbnailUrl,
      accentHex: '#9E2A2B',
      video: v,
    });
  }

  for (const img of params.images) {
    if ((img.status ?? 'published') !== 'published') continue;
    if (!img.featured && !img.isAutoLinked) continue;
    items.push({
      id: `strip-img-${img.id}`,
      kind: 'image',
      badge: { en: 'Photo', fil: 'Larawan' },
      title: img.title,
      subtitle: img.sourceOriginLabel || img.caption,
      locationOrMeta: img.locationLabel,
      imageUrl: img.imageUrl,
      accentHex: '#5B4B8A',
      photo: {
        id: img.id,
        url: img.imageUrl,
        caption: img.title,
        alt: img.title,
      },
    });
  }

  for (const b of params.customBanners) {
    if ((b.status ?? 'published') !== 'published' || !b.active) continue;
    const isExt = /^https?:\/\//i.test(b.ctaTo || '');
    items.push({
      id: `strip-banner-${b.id}`,
      kind: 'banner',
      badge: b.badge || { en: 'Spotlight', fil: 'Tampok' },
      title: b.title,
      subtitle: b.subtitle,
      locationOrMeta: 'Angat Spotlight',
      imageUrl: b.imageUrl,
      accentHex: b.accentHex || '#0B2259',
      to: isExt ? undefined : b.ctaTo,
      externalUrl: isExt ? b.ctaTo : undefined,
    });
  }

  return items;
}

/**
 * Pure helper to map authoritative Supabase query rows into CmsState.
 * Empty tables (`[]`) with zero error stay empty so deleted rows never reappear from defaults.
 */
export function buildCmsStateFromSupabaseResults(
  fallback: CmsState,
  results: {
    settingsPayload?: Partial<CmsState['settings']> | null;
    destinations?: Array<{ payload: CmsState['destinations'][number]; status: PublishStatus }> | null;
    announcements?: Array<{ payload: CmsState['announcements'][number]; status: PublishStatus }> | null;
    products?: Array<{ payload: CmsState['products'][number]; status: PublishStatus }> | null;
    banners?: Array<{ payload: CmsState['banners'][number]; status: PublishStatus }> | null;
    videos?: Array<{ payload: CmsState['videos'][number]; status: PublishStatus }> | null;
    images?: Array<{ payload: CmsState['images'][number]; status: PublishStatus }> | null;
    officials?: Array<{ payload: CmsState['officials'][number] }> | null;
    roles?: StaffRoleDefinition[] | null;
  }
): CmsState {
  const s = results.settingsPayload;
  return {
    settings: s
      ? {
          ...defaultSiteSettings,
          ...s,
          logos: { ...defaultSiteSettings.logos, ...s.logos },
          navbarLogo: normalizeNavbarLogoSettings(s.navbarLogo),
          heroText: { ...defaultSiteSettings.heroText, ...s.heroText },
          heroVideo: clampHeroVideoTrim({
            ...defaultSiteSettings.heroVideo,
            ...s.heroVideo,
          }),
          facebookIntegration: {
            ...defaultSiteSettings.facebookIntegration!,
            ...s.facebookIntegration,
          },
          heritageSection: {
            ...defaultSiteSettings.heritageSection!,
            ...s.heritageSection,
            milestones: Array.isArray(s.heritageSection?.milestones)
              ? s.heritageSection.milestones
              : defaultSiteSettings.heritageSection!.milestones,
          },
          itinerariesSection: {
            ...defaultSiteSettings.itinerariesSection!,
            ...s.itinerariesSection,
            itineraries: Array.isArray(s.itinerariesSection?.itineraries)
              ? s.itinerariesSection.itineraries
              : defaultSiteSettings.itinerariesSection!.itineraries,
          },
          planVisitSection: {
            ...defaultSiteSettings.planVisitSection!,
            ...s.planVisitSection,
            byCarSteps: Array.isArray(s.planVisitSection?.byCarSteps)
              ? s.planVisitSection.byCarSteps
              : defaultSiteSettings.planVisitSection!.byCarSteps,
            byCommuteSteps: Array.isArray(s.planVisitSection?.byCommuteSteps)
              ? s.planVisitSection.byCommuteSteps
              : defaultSiteSettings.planVisitSection!.byCommuteSteps,
            tips: Array.isArray(s.planVisitSection?.tips)
              ? s.planVisitSection.tips
              : defaultSiteSettings.planVisitSection!.tips,
          },
          footer: { ...defaultSiteSettings.footer, ...s.footer },
          themeColors: { ...defaultSiteSettings.themeColors, ...s.themeColors },
          sectionVisibility: {
            ...defaultSiteSettings.sectionVisibility,
            ...s.sectionVisibility,
          },
          homepageSections: normalizeHomepageSections(s.homepageSections),
          featuredCarousel: normalizeFeaturedCarouselSettings(s.featuredCarousel),
          categories: Array.isArray(s.categories) && s.categories.length > 0 ? s.categories : undefined,
        }
      : fallback.settings,
    destinations: Array.isArray(results.destinations)
      ? results.destinations.map((r) => ({ ...r.payload, status: r.status }))
      : fallback.destinations,
    announcements: Array.isArray(results.announcements)
      ? results.announcements.map((r) => ({ ...r.payload, status: r.status }))
      : fallback.announcements,
    products: Array.isArray(results.products)
      ? results.products.map((r) => ({ ...r.payload, status: r.status }))
      : fallback.products,
    banners: Array.isArray(results.banners)
      ? results.banners.map((r) => ({ ...r.payload, status: r.status }))
      : fallback.banners,
    videos: Array.isArray(results.videos)
      ? results.videos.map((r) => ({ ...r.payload, status: r.status }))
      : fallback.videos,
    images: Array.isArray(results.images)
      ? results.images.map((r) => ({ ...r.payload, status: r.status }))
      : fallback.images,
    officials: Array.isArray(results.officials)
      ? results.officials.map((r) => ({
          ...r.payload,
          group: r.payload.group ?? 'officials',
          showInFloatingCorner:
            r.payload.showInFloatingCorner !== undefined ? r.payload.showInFloatingCorner : true,
        }))
      : fallback.officials,
    roles: Array.isArray(results.roles) && results.roles.length > 0 ? results.roles : fallback.roles,
    updatedAt: new Date().toISOString(),
  };
}

export function loadLocalCmsState(): CmsState {
  const fallback = createDefaultCmsState();
  if (typeof window === 'undefined' || isSupabaseConfigured) return fallback;
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    return {
      settings: {
        ...defaultSiteSettings,
        ...parsed.settings,
        logos: { ...defaultSiteSettings.logos, ...parsed.settings?.logos },
        navbarLogo: normalizeNavbarLogoSettings(parsed.settings?.navbarLogo),
        heroText: { ...defaultSiteSettings.heroText, ...parsed.settings?.heroText },
        heroVideo: clampHeroVideoTrim({
          ...defaultSiteSettings.heroVideo,
          ...parsed.settings?.heroVideo,
        }),
        facebookIntegration: {
          ...defaultSiteSettings.facebookIntegration!,
          ...parsed.settings?.facebookIntegration,
        },
        heritageSection: {
          ...defaultSiteSettings.heritageSection!,
          ...parsed.settings?.heritageSection,
          milestones: Array.isArray(parsed.settings?.heritageSection?.milestones)
            ? parsed.settings.heritageSection.milestones
            : defaultSiteSettings.heritageSection!.milestones,
        },
        itinerariesSection: {
          ...defaultSiteSettings.itinerariesSection!,
          ...parsed.settings?.itinerariesSection,
          itineraries: Array.isArray(parsed.settings?.itinerariesSection?.itineraries)
            ? parsed.settings.itinerariesSection.itineraries
            : defaultSiteSettings.itinerariesSection!.itineraries,
        },
        planVisitSection: {
          ...defaultSiteSettings.planVisitSection!,
          ...parsed.settings?.planVisitSection,
          byCarSteps: Array.isArray(parsed.settings?.planVisitSection?.byCarSteps)
            ? parsed.settings.planVisitSection.byCarSteps
            : defaultSiteSettings.planVisitSection!.byCarSteps,
          byCommuteSteps: Array.isArray(parsed.settings?.planVisitSection?.byCommuteSteps)
            ? parsed.settings.planVisitSection.byCommuteSteps
            : defaultSiteSettings.planVisitSection!.byCommuteSteps,
          tips: Array.isArray(parsed.settings?.planVisitSection?.tips)
            ? parsed.settings.planVisitSection.tips
            : defaultSiteSettings.planVisitSection!.tips,
        },
        footer: { ...defaultSiteSettings.footer, ...parsed.settings?.footer },
        themeColors: { ...defaultSiteSettings.themeColors, ...parsed.settings?.themeColors },
        sectionVisibility: {
          ...defaultSiteSettings.sectionVisibility,
          ...parsed.settings?.sectionVisibility,
        },
        homepageSections: normalizeHomepageSections(parsed.settings?.homepageSections),
        featuredCarousel: normalizeFeaturedCarouselSettings(parsed.settings?.featuredCarousel),
        categories:
          Array.isArray(parsed.settings?.categories) && parsed.settings.categories.length > 0
            ? parsed.settings.categories
            : undefined,
      },
      officials: parsed.officials?.length ? parsed.officials : fallback.officials,
      roles: parsed.roles?.length ? parsed.roles : fallback.roles,
      destinations: parsed.destinations?.length ? parsed.destinations : fallback.destinations,
      announcements: parsed.announcements ?? fallback.announcements,
      products: parsed.products ?? fallback.products,
      banners: parsed.banners ?? fallback.banners,
      videos: parsed.videos ?? fallback.videos,
      images: parsed.images ?? fallback.images,
      updatedAt: parsed.updatedAt ?? fallback.updatedAt,
    };
  } catch {
    return fallback;
  }
}

export function saveLocalCmsState(state: CmsState): void {
  if (typeof window === 'undefined' || isSupabaseConfigured) return;
  try {
    window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not persist CMS state to localStorage (storage quota may be full).', err);
  }
}

export async function loadCmsState(): Promise<CmsState> {
  const fallback = createDefaultCmsState();
  if (!isSupabaseConfigured || !supabase) return loadLocalCmsState();

  const [settingsRes, destRes, annRes, prodRes, bannerRes, videoRes, imgRes, offRes, rolesRes] =
    await Promise.all([
      supabase.from('site_settings').select('payload').eq('id', 'default').maybeSingle(),
      supabase.from('destinations').select('payload, status').order('sort_order'),
      supabase.from('announcements').select('payload, status').order('sort_order'),
      supabase.from('local_products').select('payload, status').order('sort_order'),
      supabase.from('featured_banners').select('payload, status').order('sort_order'),
      supabase.from('featured_videos').select('payload, status').order('sort_order'),
      supabase.from('featured_images').select('payload, status').order('sort_order'),
      supabase.from('municipal_officials').select('payload').order('sort_order'),
      supabase
        .from('staff_roles')
        .select('id, name, description, permissions, is_system')
        .order('is_system', { ascending: false }),
    ]);

  const contentErrors = [
    settingsRes.error,
    destRes.error,
    annRes.error,
    prodRes.error,
    bannerRes.error,
    videoRes.error,
    imgRes.error,
    offRes.error,
  ].filter(Boolean);

  if (contentErrors.length > 0) {
    console.error('Supabase CMS load errors:', contentErrors);
    throw contentErrors[0];
  }

  // `staff_roles` is restricted to signed-in staff via RLS; anon gracefully keeps defaults
  const loadedRoles: StaffRoleDefinition[] | null =
    !rolesRes.error && Array.isArray(rolesRes.data) && rolesRes.data.length > 0
      ? rolesRes.data.map((r) => ({
          id: String(r.id),
          name: String(r.name),
          description: String(r.description ?? ''),
          permissions: Array.isArray(r.permissions) ? (r.permissions as StaffPermission[]) : [],
          isSystem: Boolean(r.is_system),
        }))
      : null;

  return buildCmsStateFromSupabaseResults(fallback, {
    settingsPayload: settingsRes.data?.payload ?? null,
    destinations: (destRes.data ?? []) as Array<{
      payload: CmsState['destinations'][number];
      status: PublishStatus;
    }>,
    announcements: (annRes.data ?? []) as Array<{
      payload: CmsState['announcements'][number];
      status: PublishStatus;
    }>,
    products: (prodRes.data ?? []) as Array<{
      payload: CmsState['products'][number];
      status: PublishStatus;
    }>,
    banners: (bannerRes.data ?? []) as Array<{
      payload: CmsState['banners'][number];
      status: PublishStatus;
    }>,
    videos: (videoRes.data ?? []) as Array<{
      payload: CmsState['videos'][number];
      status: PublishStatus;
    }>,
    images: (imgRes.data ?? []) as Array<{
      payload: CmsState['images'][number];
      status: PublishStatus;
    }>,
    officials: (offRes.data ?? []) as Array<{ payload: CmsState['officials'][number] }>,
    roles: loadedRoles,
  });
}

function buildSupabaseRow(
  table: CmsContentTable,
  row: { id: string; slug?: string; categorySlug?: string; status?: PublishStatus; pinned?: boolean },
  sortOrder = 0
): Record<string, unknown> {
  const record: Record<string, unknown> = {
    id: row.id,
    status: row.status ?? 'draft',
    sort_order: sortOrder,
    payload: row,
  };
  if (table === 'destinations' && row.slug && row.categorySlug) {
    record.slug = row.slug;
    record.category_slug = row.categorySlug;
  }
  if (table === 'announcements') {
    record.pinned = Boolean(row.pinned);
  }
  return record;
}

export async function syncTableRowToSupabase(
  table: CmsContentTable,
  row: { id: string; slug?: string; categorySlug?: string; status?: PublishStatus; pinned?: boolean },
  sortOrder = 0
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from(table)
    .upsert(buildSupabaseRow(table, row, sortOrder), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteTableRowFromSupabase(
  table: CmsContentTable,
  id: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function syncSettingsToSupabase(settings: CmsState['settings']): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('site_settings')
    .upsert({ id: 'default', payload: settings }, { onConflict: 'id' });
  if (error) throw error;
}

export async function syncOfficialsToSupabase(officials: CmsState['officials']): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  const { data: existingRows, error: listErr } = await supabase
    .from('municipal_officials')
    .select('id');
  if (listErr) throw listErr;

  const keepIds = new Set(officials.map((o) => o.id));
  const idsToDelete = (existingRows ?? [])
    .map((r) => String(r.id))
    .filter((id) => !keepIds.has(id));

  if (officials.length > 0) {
    const rows = officials.map((o, idx) => ({ id: o.id, sort_order: idx, payload: o }));
    const { error } = await supabase.from('municipal_officials').upsert(rows, { onConflict: 'id' });
    if (error) throw error;
  }

  if (idsToDelete.length > 0) {
    const { error: delErr } = await supabase
      .from('municipal_officials')
      .delete()
      .in('id', idsToDelete);
    if (delErr) throw delErr;
  }
}

export async function syncRoleToSupabase(role: StaffRoleDefinition): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('staff_roles').upsert(
    {
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions,
      is_system: Boolean(role.isSystem),
    },
    { onConflict: 'id' }
  );
  if (error) throw error;
}

export async function deleteRoleFromSupabase(roleId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('staff_roles').delete().eq('id', roleId);
  if (error) throw error;
}

async function replaceContentTableInSupabase(
  table: CmsContentTable,
  items: Array<{ id: string; slug?: string; categorySlug?: string; status?: PublishStatus; pinned?: boolean }>
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  const { data: existingRows, error: listErr } = await supabase.from(table).select('id');
  if (listErr) throw listErr;

  const keepIds = new Set(items.map((item) => item.id));
  const idsToDelete = (existingRows ?? [])
    .map((r) => String(r.id))
    .filter((id) => !keepIds.has(id));

  if (items.length > 0) {
    const upsertRows = items.map((item, idx) => buildSupabaseRow(table, item, idx));
    const { error: upsertErr } = await supabase.from(table).upsert(upsertRows, { onConflict: 'id' });
    if (upsertErr) throw upsertErr;
  }

  if (idsToDelete.length > 0) {
    const { error: delErr } = await supabase.from(table).delete().in('id', idsToDelete);
    if (delErr) throw delErr;
  }
}

export async function replaceAllCmsInSupabase(state: CmsState): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await Promise.all([
    syncSettingsToSupabase(state.settings),
    syncOfficialsToSupabase(state.officials),
    replaceContentTableInSupabase('destinations', state.destinations),
    replaceContentTableInSupabase('announcements', state.announcements),
    replaceContentTableInSupabase('local_products', state.products),
    replaceContentTableInSupabase('featured_banners', state.banners),
    replaceContentTableInSupabase('featured_videos', state.videos),
    replaceContentTableInSupabase('featured_images', state.images),
  ]);
}

/**
 * Call the `manage-staff` Supabase Edge Function for Admin User CRUD & Password Reset,
 * or self-password update.
 */
export async function invokeManageStaff<T = { ok?: boolean; users?: StaffAccountSummary[]; user?: StaffAccountSummary }>(
  body: Record<string, unknown>
): Promise<T> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Staff account creation & password reset require the live Supabase server.');
  }
  const { data, error } = await supabase.functions.invoke('manage-staff', { body });
  if (error) {
    let message = error.message;
    try {
      const ctx = (error as { context?: Response }).context;
      if (ctx) {
        const json = await ctx.json();
        if (json?.error) message = String(json.error);
      }
    } catch {
      // keep default error message
    }
    throw new Error(message);
  }
  if (data?.error) {
    throw new Error(String(data.error));
  }
  return data as T;
}

/**
 * Upload an image file to Supabase Storage (`lakbay-media`) when configured,
 * or convert cleanly to a compressed Data URL in Local Studio Mode.
 */
export async function uploadMediaAsset(file: File, folder = 'uploads'): Promise<string> {
  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('lakbay-media')
      .upload(filePath, file, { upsert: true, cacheControl: '3600' });
    if (error) throw error;
    const { data } = supabase.storage.from('lakbay-media').getPublicUrl(filePath);
    return data.publicUrl;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const result = String(reader.result || '');
      if (file.type === 'image/png' || file.type === 'image/svg+xml' || file.size < 450_000) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

async function fetchStaffUserFromSupabase(userId: string, fallbackEmail = ''): Promise<StaffUser | null> {
  if (!supabase) return null;
  const { data: profile, error: profError } = await supabase
    .from('staff_profiles')
    .select('role, full_name, email')
    .eq('user_id', userId)
    .maybeSingle();

  if (profError || !profile) return null;

  let permissions: StaffPermission[] = [];
  if (profile.role === 'admin') {
    permissions = [...ALL_STAFF_PERMISSIONS];
  } else {
    const { data: roleRow } = await supabase
      .from('staff_roles')
      .select('permissions')
      .eq('id', profile.role)
      .maybeSingle();
    if (Array.isArray(roleRow?.permissions)) {
      permissions = roleRow.permissions as StaffPermission[];
    }
  }

  return {
    id: userId,
    email: profile.email || fallbackEmail,
    fullName: profile.full_name || fallbackEmail || 'Staff Member',
    role: String(profile.role),
    permissions,
    authSource: 'supabase',
  };
}

export async function signInStaff(email: string, password: string): Promise<StaffUser> {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) {
      throw new Error(error?.message || 'Invalid email or password.');
    }
    const staffUser = await fetchStaffUserFromSupabase(data.user.id, cleanEmail);
    if (!staffUser) {
      await supabase.auth.signOut();
      throw new Error('This account does not have an assigned Angat Tourism staff role.');
    }
    return staffUser;
  }

  const account = DEMO_LOCAL_ACCOUNTS[cleanEmail];
  if (!account || account.password !== password) {
    throw new Error('Invalid staff credentials. Use one of the demo Local Studio logins below.');
  }
  try {
    window.localStorage.setItem(CMS_LOCAL_SESSION_KEY, JSON.stringify(account.user));
  } catch {
    // ignore
  }
  return account.user;
}

export async function restoreStaffSession(): Promise<StaffUser | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    return fetchStaffUserFromSupabase(data.user.id, data.user.email || '');
  }

  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CMS_LOCAL_SESSION_KEY);
    return raw ? (JSON.parse(raw) as StaffUser) : null;
  } catch {
    return null;
  }
}

export async function signOutStaff(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(CMS_LOCAL_SESSION_KEY);
    } catch {
      // ignore
    }
  }
}
