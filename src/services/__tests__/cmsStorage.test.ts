import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ANGAT_BARANGAYS, isOfficialAngatBarangay } from '@/data/barangays';
import { siteConfig } from '@/config/siteConfig';
import {
  DEFAULT_HOMEPAGE_SECTION_ORDER,
  DEFAULT_STAFF_ROLES,
  THEME_PRESETS,
  createDefaultCmsState,
  defaultSiteSettings,
} from '@/data/defaultSiteSettings';
import { aggregateVisitorAnalytics } from '@/services/analyticsService';
import {
  buildCmsStateFromSupabaseResults,
  buildProductGoogleMapsUrl,
  buildUnifiedFeaturedBanners,
  buildUnifiedFeaturedImages,
  buildUnifiedFeaturedStrip,
  buildUnifiedFeaturedVideos,
  canRoleEditGlobalSite,
  canRolePublish,
  clampHeroVideoTrim,
  normalizeFeaturedCarouselSettings,
  normalizeHomepageSections,
  normalizeNavbarLogoSettings,
  resolveActiveCategories,
  resolveFeatureToggleStatus,
  resolveSaveStatusForRole,
  roleHasPermission,
} from '@/services/cmsStorage';
import {
  MAX_VIDEO_UPLOAD_BYTES,
  normalizeTusUploadUrl,
  normalizeYouTubeUrl,
  validateVideoFile,
} from '@/services/videoUploadService';
import {
  OFFICIAL_FB_PAGE_URL,
  buildFacebookPageEmbedUrl,
  extractHeadlineFromCaption,
  isValidFacebookPostUrl,
} from '@/services/facebookSyncService';

const publicDir = path.resolve(__dirname, '../../../public');
const srcDir = path.resolve(__dirname, '../../');

describe('Lakbay Angat V9 — RBAC, 16 Barangays, Unified Featuring, Analytics & Assets', () => {
  it('verifies all 16 official PSA Barangays of Angat and zero Poblacion references in data/translations', () => {
    expect(ANGAT_BARANGAYS).toHaveLength(16);
    expect(isOfficialAngatBarangay('Brgy. Sto. Cristo')).toBe(true);
    expect(isOfficialAngatBarangay('Brgy. Poblacion')).toBe(false);

    const state = createDefaultCmsState();
    for (const dest of state.destinations) {
      expect(
        isOfficialAngatBarangay(dest.barangay),
        `Destination ${dest.slug} has invalid barangay: ${dest.barangay}`
      ).toBe(true);
    }
    for (const prod of state.products) {
      expect(
        isOfficialAngatBarangay(prod.barangay),
        `Product ${prod.slug} has invalid barangay: ${prod.barangay}`
      ).toBe(true);
    }

    const filesToScan = [
      'data/destinations.ts',
      'data/announcementsAndProducts.ts',
      'data/featuredMedia.ts',
      'data/itineraries.ts',
      'i18n/translations.ts',
    ];
    for (const rel of filesToScan) {
      const content = fs.readFileSync(path.join(srcDir, rel), 'utf8');
      expect(content, `${rel} must not reference nonexistent Barangay Poblacion`).not.toMatch(
        /Poblacion/i
      );
    }
  });

  it('verifies Tourism Office logo exists and fits under Cloudflare 25 MiB limit', () => {
    expect(siteConfig.logos.tourismOffice).toBe('/images/logos/tourism-office.png');
    const full = path.join(publicDir, siteConfig.logos.tourismOffice.slice(1));
    expect(fs.existsSync(full)).toBe(true);
    const stat = fs.statSync(full);
    expect(stat.size).toBeGreaterThan(20_000);
    expect(stat.size).toBeLessThan(25 * 1024 * 1024);
  });

  it('enforces granular custom roles & permissions alongside built-in Admin and Editor presets', () => {
    expect(canRolePublish('admin')).toBe(true);
    expect(canRolePublish('editor')).toBe(false);
    expect(canRolePublish(null)).toBe(false);

    expect(canRoleEditGlobalSite('admin')).toBe(true);
    expect(canRoleEditGlobalSite('editor')).toBe(false);

    expect(resolveSaveStatusForRole('editor', 'published')).toBe('draft');
    expect(resolveSaveStatusForRole('admin', 'published')).toBe('published');

    const customRoles = [
      ...DEFAULT_STAFF_ROLES,
      {
        id: 'events-coord',
        name: 'Events Coordinator',
        description: 'Publishes announcements only',
        permissions: ['manage_announcements' as const, 'publish_content' as const],
      },
    ];
    const eventUser = {
      id: 'u-evt',
      email: 'events@angat.gov.ph',
      fullName: 'Events Staff',
      role: 'events-coord',
      authSource: 'supabase' as const,
    };
    expect(roleHasPermission(eventUser, 'manage_announcements', customRoles)).toBe(true);
    expect(roleHasPermission(eventUser, 'publish_content', customRoles)).toBe(true);
    expect(roleHasPermission(eventUser, 'manage_users_roles', customRoles)).toBe(false);
    expect(resolveSaveStatusForRole('events-coord', 'published', customRoles)).toBe('published');
  });

  it('builds unified Homepage Featured Carousel banners directly from featured Destinations, Products & Announcements', () => {
    const state = createDefaultCmsState();
    const unified = buildUnifiedFeaturedBanners({
      destinations: state.destinations,
      announcements: state.announcements,
      products: state.products,
      customBanners: state.banners,
    });
    expect(unified.some((b) => b.sourceKind === 'announcement')).toBe(true);
    expect(unified.some((b) => b.sourceKind === 'destination')).toBe(true);
    expect(unified.some((b) => b.sourceKind === 'product')).toBe(true);
  });

  it('aggregates daily visitor analytics, unique sessions, mobile share & top pages accurately', () => {
    const now = new Date();
    const iso = now.toISOString();
    const summary = aggregateVisitorAnalytics(
      [
        { path: '/', session_id: 's1', device_type: 'mobile', visited_at: iso },
        { path: '/destinations/sta-monica-parish-church', session_id: 's1', device_type: 'mobile', visited_at: iso },
        { path: '/', session_id: 's2', device_type: 'desktop', visited_at: iso },
      ],
      7
    );
    expect(summary.totalViews).toBe(3);
    expect(summary.uniqueSessions).toBe(2);
    expect(summary.todayViews).toBe(3);
    expect(summary.mobileSharePercent).toBe(67);
    expect(summary.dailySeries).toHaveLength(7);
    expect(summary.topPages[0]).toEqual({ path: '/', views: 2 });
  });

  it('clamps hero video trim windows safely inside total duration', () => {
    const base = defaultSiteSettings.heroVideo;
    const inverted = clampHeroVideoTrim({
      ...base,
      durationSeconds: 207,
      useFullVideo: false,
      trimStartSeconds: 120,
      trimEndSeconds: 90,
    });
    expect(inverted.trimStartSeconds).toBe(120);
    expect(inverted.trimEndSeconds).toBe(122);
    expect(THEME_PRESETS.length).toBeGreaterThanOrEqual(4);
  });

  it('treats Supabase empty arrays as authoritative instead of resurrecting deleted defaults', () => {
    const fallback = createDefaultCmsState();
    const mapped = buildCmsStateFromSupabaseResults(fallback, {
      settingsPayload: fallback.settings,
      destinations: [],
      announcements: [],
      products: [],
      banners: [],
      videos: [],
      images: [],
      officials: [],
    });
    expect(mapped.destinations).toEqual([]);
    expect(mapped.officials).toEqual([]);
  });

  it('converts normal YouTube URLs to embed format and enforces 500 MiB video upload cap', () => {
    expect(normalizeYouTubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toEqual({
      videoId: 'dQw4w9WgXcQ',
      embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    });
    expect(normalizeYouTubeUrl('https://youtu.be/dQw4w9WgXcQ?t=12')?.embedUrl).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ'
    );
    expect(normalizeYouTubeUrl('https://www.youtube.com/shorts/abc123XYZ')?.embedUrl).toBe(
      'https://www.youtube.com/embed/abc123XYZ'
    );
    expect(normalizeYouTubeUrl('/video/hls/angat-film.m3u8')).toBeNull();

    expect(
      validateVideoFile({ name: 'promo.mp4', type: 'video/mp4', size: 12 * 1024 * 1024 })
    ).toBeNull();
    expect(
      validateVideoFile({
        name: 'huge.mp4',
        type: 'video/mp4',
        size: MAX_VIDEO_UPLOAD_BYTES + 1024,
      })
    ).toMatch(/500 MB/);
    expect(
      validateVideoFile({ name: 'photo.jpg', type: 'image/jpeg', size: 5000 })
    ).toMatch(/MP4.*WebM/);
  });

  it('preserves hero mediaMode, slideshow settings, and Watch Official Film visibility toggle', () => {
    const trimmed = clampHeroVideoTrim({
      ...defaultSiteSettings.heroVideo,
      mediaMode: 'slideshow',
      showWatchFilmButton: false,
      slideshowDurationSeconds: 8,
      slideshowTransition: 'ken-burns',
      heroSlides: [{ id: 's1', imageUrl: '/images/media/cinema-river-aerial.jpg', caption: 'River' }],
    });
    expect(trimmed.mediaMode).toBe('slideshow');
    expect(trimmed.showWatchFilmButton).toBe(false);
    expect(trimmed.slideshowDurationSeconds).toBe(8);
    expect(trimmed.slideshowTransition).toBe('ken-burns');
    expect(trimmed.heroSlides).toHaveLength(1);
  });

  it('builds official @angat.tourism Facebook embed URL, validates post links & extracts headlines', () => {
    expect(siteConfig.tourismOffice.facebookUrl).toBe(OFFICIAL_FB_PAGE_URL);
    expect(defaultSiteSettings.footer.facebookUrl).toBe(OFFICIAL_FB_PAGE_URL);
    expect(defaultSiteSettings.facebookIntegration?.showEmbedFeed).toBe(true);

    const embed = buildFacebookPageEmbedUrl(OFFICIAL_FB_PAGE_URL);
    expect(embed).toContain('facebook.com/plugins/page.php');
    expect(embed).toContain(encodeURIComponent(OFFICIAL_FB_PAGE_URL));

    expect(
      isValidFacebookPostUrl('https://www.facebook.com/angat.tourism/posts/pfbid0abc123')
    ).toBe(true);
    expect(isValidFacebookPostUrl('https://fb.watch/xyz/')).toBe(true);
    expect(isValidFacebookPostUrl('https://evil.example.com/fake')).toBe(false);
    expect(isValidFacebookPostUrl('not-a-url')).toBe(false);

    expect(extractHeadlineFromCaption('Fiesta sa Angat 2026!\nJoin us at Brgy. Sto. Cristo.')).toBe(
      'Fiesta sa Angat 2026!'
    );
  });

  it('verifies every default image path used inside /core creation forms exists in public/', () => {
    const coreDir = path.resolve(__dirname, '../../components/core');
    const files = fs.readdirSync(coreDir).filter((f) => f.endsWith('.tsx'));
    const pathPattern = /['"](\/(?:images|video)\/[^'"\s]+)['"]/g;
    for (const file of files) {
      const content = fs.readFileSync(path.join(coreDir, file), 'utf8');
      for (const match of content.matchAll(pathPattern)) {
        const assetPath = match[1];
        if (assetPath.includes('...')) continue;
        expect(
          fs.existsSync(path.join(publicDir, assetPath.slice(1))),
          `Default path ${assetPath} in ${file} must exist in public/`
        ).toBe(true);
      }
    }
  });

  it('hydrates heritageSection, itinerariesSection, and planVisitSection defaults cleanly for legacy rows', () => {
    const fallback = createDefaultCmsState();
    const hydrated = buildCmsStateFromSupabaseResults(fallback, {
      settingsPayload: { brandName: 'Lakbay Angat' },
    });
    expect(hydrated.settings.heritageSection?.milestones.length).toBeGreaterThanOrEqual(5);
    expect(hydrated.settings.itinerariesSection?.itineraries.length).toBeGreaterThanOrEqual(3);
    expect(hydrated.settings.planVisitSection?.byCarSteps.length).toBeGreaterThanOrEqual(3);
    expect(hydrated.settings.planVisitSection?.byCommuteSteps.length).toBeGreaterThanOrEqual(3);
    expect(hydrated.settings.planVisitSection?.tips.length).toBeGreaterThanOrEqual(3);
  });

  it('defaults stickyBackgroundOnScroll to false and clamps scrollBackgroundOpacity between 55 and 88', () => {
    const defaults = createDefaultCmsState().settings.heroVideo;
    expect(defaults.stickyBackgroundOnScroll).toBe(false);
    expect(defaults.scrollBackgroundOpacity).toBe(74);

    const low = clampHeroVideoTrim({
      ...defaults,
      stickyBackgroundOnScroll: true,
      scrollBackgroundOpacity: 10,
    });
    expect(low.stickyBackgroundOnScroll).toBe(true);
    expect(low.scrollBackgroundOpacity).toBe(55);

    const high = clampHeroVideoTrim({
      ...defaults,
      scrollBackgroundOpacity: 99,
    });
    expect(high.scrollBackgroundOpacity).toBe(88);
  });

  it('defaults navbarLogo to tourism-office with white auto-contour padding and clamps paddingPx', () => {
    const def = createDefaultCmsState().settings.navbarLogo;
    expect(def?.source).toBe('tourism-office');
    expect(def?.backdrop.enabled).toBe(true);
    expect(def?.backdrop.shape).toBe('auto-contour');
    expect(def?.backdrop.color).toBe('#FFFFFF');
    expect(def?.backdrop.paddingPx).toBe(5);

    const clampedLow = normalizeNavbarLogoSettings({
      source: 'custom',
      backdrop: { enabled: true, shape: 'arch', color: '#F5C431', paddingPx: -5 },
    });
    expect(clampedLow.backdrop.paddingPx).toBe(0);
    expect(clampedLow.backdrop.shape).toBe('arch');

    const clampedHigh = normalizeNavbarLogoSettings({
      backdrop: { enabled: true, shape: 'circle', color: '#081840', paddingPx: 99 },
    });
    expect(clampedHigh.backdrop.paddingPx).toBe(14);
  });

  it('V21: resolves custom categories safely and interconnects featured videos, images & top strip', () => {
    const base = createDefaultCmsState();

    // Dynamic categories fallback & custom list
    expect(resolveActiveCategories(undefined)).toHaveLength(5);
    const customCat = {
      id: 'cat-eco',
      slug: 'eco-adventure',
      brochureHeading: 'ECO-ADVENTURE',
      name: { en: 'Eco-Adventure', fil: 'Eko-Adventura' },
      shortName: { en: 'Adventure', fil: 'Adventura' },
      tagline: { en: 'Trails & rivers', fil: 'Mga trail' },
      description: { en: 'Outdoor thrills', fil: 'Kalikasan' },
      heroImage: '/images/destinations/angat-river.jpg',
      accentHex: '#0D7C7B',
      badgeClass: 'text-white',
      pinHex: '#0D7C7B',
      iconName: 'Waves' as const,
    };
    const resolved = resolveActiveCategories([customCat]);
    expect(resolved).toHaveLength(1);
    expect(resolved[0].slug).toBe('eco-adventure');

    // Cross-module featured videos + deduplication
    const destWithMedia = {
      ...base.destinations[0],
      status: 'published' as const,
      featured: true,
      gallery: [
        {
          id: 'g-star',
          url: 'https://example.com/starred-dest-photo.jpg',
          caption: { en: 'Golden Hour', fil: 'Gintong Oras' },
          alt: { en: 'Golden Hour', fil: 'Gintong Oras' },
          featured: true,
        },
      ],
      videos: [
        {
          id: 'dv-1',
          title: { en: 'Drone Tour', fil: 'Drone Tour' },
          sourceType: 'mp4' as const,
          sourceUrl: 'https://example.com/dest-drone.mp4',
          thumbnailUrl: 'https://example.com/dest-drone.jpg',
          durationLabel: '01:12',
          featured: true,
        },
        {
          id: 'dv-hidden',
          title: { en: 'Unfeatured Clip', fil: 'Unfeatured Clip' },
          sourceType: 'mp4' as const,
          sourceUrl: 'https://example.com/unfeatured.mp4',
          thumbnailUrl: 'https://example.com/unfeatured.jpg',
          durationLabel: '00:25',
          featured: false,
        },
      ],
    };
    const annWithVideo = {
      ...base.announcements[0],
      status: 'published' as const,
      featured: true,
      videos: [
        {
          id: 'av-1',
          title: { en: 'Fiesta Teaser', fil: 'Fiesta Teaser' },
          sourceType: 'youtube' as const,
          sourceUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          thumbnailUrl: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
          durationLabel: 'YouTube',
          featured: true,
        },
      ],
    };

    const linkedVideos = buildUnifiedFeaturedVideos({
      videos: base.videos,
      destinations: [destWithMedia],
      announcements: [annWithVideo],
      products: base.products,
    });
    expect(linkedVideos.some((v) => v.sourceUrl === 'https://example.com/dest-drone.mp4')).toBe(true);
    expect(linkedVideos.some((v) => v.sourceUrl === 'https://example.com/unfeatured.mp4')).toBe(false);
    expect(
      linkedVideos.some((v) => v.sourceUrl === 'https://www.youtube.com/embed/dQw4w9WgXcQ')
    ).toBe(true);

    const linkedImages = buildUnifiedFeaturedImages({
      images: base.images,
      destinations: [destWithMedia],
      announcements: base.announcements,
      products: base.products,
    });
    expect(linkedImages.some((i) => i.imageUrl === 'https://example.com/starred-dest-photo.jpg')).toBe(
      true
    );

    const strip = buildUnifiedFeaturedStrip({
      destinations: [destWithMedia],
      announcements: [annWithVideo],
      products: base.products,
      videos: linkedVideos,
      images: linkedImages,
      customBanners: base.banners,
    });
    expect(strip.some((s) => s.kind === 'destination')).toBe(true);
    expect(strip.some((s) => s.kind === 'announcement')).toBe(true);
    expect(strip.some((s) => s.kind === 'product')).toBe(true);
    expect(strip.some((s) => s.kind === 'video')).toBe(true);
    expect(strip.some((s) => s.kind === 'image')).toBe(true);
  });

  it('V22: supports Local Product coordinates, /products/:slug links, and instant Feature auto-publish', () => {
    const base = createDefaultCmsState();

    // All default local products carry valid Angat coordinates
    for (const p of base.products) {
      expect(p.coordinates?.lat).toBeGreaterThan(14.85);
      expect(p.coordinates?.lat).toBeLessThan(15.05);
      expect(p.coordinates?.lng).toBeGreaterThan(120.9);
      expect(p.coordinates?.lng).toBeLessThan(121.15);
    }

    // Google Maps URL uses exact lat,lng when present and falls back cleanly otherwise
    const exact = buildProductGoogleMapsUrl(base.products[0]);
    expect(exact).toContain('14.891838,121.018589');
    const fallback = buildProductGoogleMapsUrl({
      ...base.products[0],
      coordinates: undefined,
      googleMapsQuery: undefined,
    });
    expect(fallback).toContain(encodeURIComponent(base.products[0].sellerName));

    // Featured product banners & strip route straight to /products/:slug
    const banners = buildUnifiedFeaturedBanners({
      destinations: base.destinations,
      announcements: base.announcements,
      products: base.products,
      customBanners: base.banners,
    });
    const prodBanner = banners.find((b) => b.sourceKind === 'product');
    expect(prodBanner?.ctaTo).toMatch(/^\/products\//);

    const strip = buildUnifiedFeaturedStrip({
      destinations: base.destinations,
      announcements: base.announcements,
      products: base.products,
      videos: base.videos,
      images: [
        {
          ...base.images[0],
          featured: true,
        },
      ],
      customBanners: base.banners,
    });
    const prodStrip = strip.find((s) => s.kind === 'product');
    expect(prodStrip?.to).toMatch(/^\/products\//);
    expect(strip.some((s) => s.kind === 'image')).toBe(true);

    // Starring a Draft auto-publishes for publishers, keeps Draft for non-publishers
    expect(resolveFeatureToggleStatus('draft', true, true)).toBe('published');
    expect(resolveFeatureToggleStatus('draft', true, false)).toBe('draft');
    expect(resolveFeatureToggleStatus('published', false, true)).toBe('published');
  });

  it('V24: normalizes proxy-returned TUS Location URLs to HTTPS /storage/v1/upload/resumable', () => {
    const prodEndpoint = 'https://lakbay-api.angat.site/storage/v1/upload/resumable';
    expect(
      normalizeTusUploadUrl(
        'http://lakbay-api.angat.site:8000/upload/resumable/abc123',
        prodEndpoint
      )
    ).toBe('https://lakbay-api.angat.site/storage/v1/upload/resumable/abc123');
    expect(normalizeTusUploadUrl('/upload/resumable/xyz789', prodEndpoint)).toBe(
      'https://lakbay-api.angat.site/storage/v1/upload/resumable/xyz789'
    );
    expect(
      normalizeTusUploadUrl(
        'https://lakbay-api.angat.site/storage/v1/upload/resumable/ok1',
        prodEndpoint
      )
    ).toBe('https://lakbay-api.angat.site/storage/v1/upload/resumable/ok1');

    const localEndpoint = 'http://127.0.0.1:54321/storage/v1/upload/resumable';
    expect(
      normalizeTusUploadUrl(
        'http://127.0.0.1:54321/storage/v1/upload/resumable/local1',
        localEndpoint
      )
    ).toBe('http://127.0.0.1:54321/storage/v1/upload/resumable/local1');
  });

  it('V25: consolidates all featured types into Featured Highlights and clamps auto-slide interval', () => {
    const base = createDefaultCmsState();
    const banners = buildUnifiedFeaturedBanners({
      destinations: base.destinations.map((d) => ({ ...d, featured: true })),
      announcements: base.announcements,
      products: base.products,
      videos: base.videos.map((v) => ({ ...v, featured: true })),
      images: [base.images[0]].map((i) => ({ ...i, featured: true })),
      customBanners: base.banners,
    });
    // No 3-4 item cutoff: includes ALL featured destinations, videos & starred images
    expect(banners.filter((b) => b.sourceKind === 'destination')).toHaveLength(base.destinations.length);
    expect(banners.some((b) => b.sourceKind === 'video')).toBe(true);
    expect(banners.some((b) => b.sourceKind === 'image')).toBe(true);

    expect(normalizeFeaturedCarouselSettings(undefined)).toEqual({
      autoSlide: true,
      intervalSeconds: 5,
    });
    expect(normalizeFeaturedCarouselSettings({ autoSlide: false, intervalSeconds: 99 })).toEqual({
      autoSlide: false,
      intervalSeconds: 30,
    });
    expect(normalizeFeaturedCarouselSettings({ autoSlide: true, intervalSeconds: 1 })).toEqual({
      autoSlide: true,
      intervalSeconds: 2,
    });
  });

  it('V29: normalizes custom homepage section ordering, appends missing sections, and clamps overlays', () => {
    const def = normalizeHomepageSections(undefined);
    expect(def.order).toEqual(DEFAULT_HOMEPAGE_SECTION_ORDER);
    expect(new Set(def.order).size).toBe(DEFAULT_HOMEPAGE_SECTION_ORDER.length);

    const custom = normalizeHomepageSections({
      order: ['interactiveMap', 'localProducts', 'interactiveMap'],
      styles: {
        interactiveMap: {
          bgMode: 'image',
          bgImageUrl: '/images/destinations/angat-river.jpg',
          overlayOpacity: 99,
          textTone: 'light',
        },
        localProducts: {
          bgMode: 'color',
          bgColor: '#081840',
          overlayOpacity: -10,
        },
      },
    });
    expect(custom.order[0]).toBe('interactiveMap');
    expect(custom.order[1]).toBe('localProducts');
    expect(custom.order).toHaveLength(DEFAULT_HOMEPAGE_SECTION_ORDER.length);
    expect(custom.styles.interactiveMap?.overlayOpacity).toBe(85);
    expect(custom.styles.localProducts?.overlayOpacity).toBe(0);
    expect(custom.styles.localProducts?.textTone).toBe('auto');
  });
});
