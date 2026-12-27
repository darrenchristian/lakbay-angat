import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { municipalOfficials } from '@/config/officialsConfig';
import { siteConfig } from '@/config/siteConfig';
import { defaultSiteSettings } from '@/data/defaultSiteSettings';
import { uiTranslations } from '@/i18n/translations';
import { tourismRepository } from '@/services/tourismRepository';

const publicDir = path.resolve(__dirname, '../../../public');
const srcDir = path.resolve(__dirname, '../../');
const MAX_CLOUDFLARE_BYTES = 25 * 1024 * 1024; // 25 MiB hard limit

function assertPublicAssetExistsAndUnderCap(publicUrl: string, minBytes = 1024) {
  const rel = publicUrl.replace(/^\//, '');
  const fullPath = path.join(publicDir, rel);
  expect(fs.existsSync(fullPath), `Expected asset to exist: ${publicUrl}`).toBe(true);
  const stat = fs.statSync(fullPath);
  expect(stat.size).toBeGreaterThan(minBytes);
  expect(
    stat.size,
    `Asset ${publicUrl} (${stat.size} bytes) exceeds Cloudflare Pages 25 MiB limit`
  ).toBeLessThan(MAX_CLOUDFLARE_BYTES);
}

describe('Lakbay Angat V6 — Complete Data, Media, HLS, Cutouts & Layout Integrity', () => {
  it('contains all 5 official brochure categories and 15 destinations with verified coordinates', () => {
    const categories = tourismRepository.getCategories();
    expect(categories).toHaveLength(5);

    const destinations = tourismRepository.getDestinations();
    expect(destinations).toHaveLength(15);

    const villarama = tourismRepository.getDestinationBySlug('villarama-park')!;
    expect(villarama.barangay).toBe('Brgy. Marungko');
    expect(villarama.coordinates.lat).toBeCloseTo(14.951849, 4);

    for (const dest of destinations) {
      expect(dest.coordinates.lat).toBeGreaterThan(14.88);
      expect(dest.coordinates.lat).toBeLessThan(14.97);
      expect(dest.coordinates.lng).toBeGreaterThan(120.96);
      expect(dest.coordinates.lng).toBeLessThan(121.07);
      assertPublicAssetExistsAndUnderCap(dest.heroImage);
      for (const media of dest.gallery) assertPublicAssetExistsAndUnderCap(media.url);
      for (const spot of dest.spotlights ?? []) assertPublicAssetExistsAndUnderCap(spot.imageUrl);
    }
  });

  it('verifies official logos and all 3 transparent pure-white cutout PNGs exist', () => {
    assertPublicAssetExistsAndUnderCap(siteConfig.logos.angatSeal);
    assertPublicAssetExistsAndUnderCap(siteConfig.logos.asensoAtReporma);

    expect(municipalOfficials).toHaveLength(3);
    for (const official of municipalOfficials) {
      assertPublicAssetExistsAndUnderCap(official.cutoutImageUrl, 10_000);
      expect(official.roleTitle.en.length).toBeGreaterThan(4);
      expect(official.roleTitle.fil.length).toBeGreaterThan(4);
    }
  });

  it('verifies full uncut 3:27 HLS stream exists (no 20s cut MP4) and all chunks fit under Cloudflare 25 MiB cap', () => {
    assertPublicAssetExistsAndUnderCap(siteConfig.video.posterUrl);
    assertPublicAssetExistsAndUnderCap(siteConfig.video.hlsManifestUrl, 200);
    expect(fs.existsSync(path.join(publicDir, 'video', 'angat-hero-loop.mp4'))).toBe(false);

    const hlsDir = path.join(publicDir, 'video', 'hls');
    const tsFiles = fs.readdirSync(hlsDir).filter((f) => f.endsWith('.ts'));
    expect(tsFiles.length).toBeGreaterThan(40);
    for (const seg of tsFiles) {
      assertPublicAssetExistsAndUnderCap(`/video/hls/${seg}`);
    }
  });

  it('verifies QR generator UI is removed, seal protrudes, and standees are glued with per-person anchors', () => {
    expect(fs.existsSync(path.join(srcDir, 'components', 'ShareQrModal.tsx'))).toBe(false);

    const heroSrc = fs.readFileSync(path.join(srcDir, 'components', 'HeroSection.tsx'), 'utf8');
    const leaderSrc = fs.readFileSync(
      path.join(srcDir, 'components', 'LeadershipShowcase.tsx'),
      'utf8'
    );
    const footerSrc = fs.readFileSync(path.join(srcDir, 'components', 'Footer.tsx'), 'utf8');
    const navbarSrc = fs.readFileSync(path.join(srcDir, 'components', 'Navbar.tsx'), 'utf8');
    const floatingSrc = fs.readFileSync(
      path.join(srcDir, 'components', 'FloatingLeadershipCutout.tsx'),
      'utf8'
    );

    expect(heroSrc).not.toContain('asensoAtReporma');
    expect(heroSrc).not.toContain('1080p');
    expect(leaderSrc).not.toContain('asensoAtReporma');
    expect(leaderSrc).toContain('id="leadership"');
    expect(leaderSrc).toContain('official-${official.id}');
    expect(footerSrc).toContain('asensoAtReporma');
    expect(footerSrc).not.toContain('bg-white px-4 py-2.5');
    expect(footerSrc).not.toContain('bg-white p-1');
    expect(navbarSrc).toContain('overflow-visible');
    expect(navbarSrc).not.toContain('rounded-full bg-white p-0.5');
    expect(floatingSrc).toContain('md:bottom-0');
    expect(floatingSrc).toContain('official-');
    expect(floatingSrc).not.toContain('floatingLeaders.bubble');
  });

  it('verifies featured banners, featured videos, and featured images datasets and media files', () => {
    const banners = tourismRepository.getFeaturedBanners();
    expect(banners).toHaveLength(4);
    for (const banner of banners) {
      assertPublicAssetExistsAndUnderCap(banner.imageUrl);
      expect(banner.title.en.length).toBeGreaterThan(5);
      expect(banner.title.fil.length).toBeGreaterThan(5);
    }

    const videos = tourismRepository.getFeaturedVideos();
    expect(videos).toHaveLength(4);
    for (const vid of videos) {
      assertPublicAssetExistsAndUnderCap(vid.thumbnailUrl);
      expect(vid.sourceUrl.length).toBeGreaterThan(5);
    }

    const images = tourismRepository.getFeaturedImages();
    expect(images).toHaveLength(12);
    for (const img of images) {
      assertPublicAssetExistsAndUnderCap(img.imageUrl);
    }
    expect(tourismRepository.getFeaturedImages('nature-based').length).toBeGreaterThanOrEqual(3);
  });

  it('keeps /core strictly hidden from public navigation & enforces RLS safely in supabase/schema.sql', () => {
    for (const file of ['Navbar.tsx', 'MobileBottomNav.tsx', 'Footer.tsx']) {
      const content = fs
        .readFileSync(path.join(srcDir, 'components', file), 'utf8')
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(content, `${file} must never expose /core link`).not.toContain('/core');
      expect(content, `${file} must never expose a login button`).not.toMatch(/Sign In|Staff Login/i);
    }

    const schemaPath = path.resolve(__dirname, '../../../supabase/schema.sql');
    expect(fs.existsSync(schemaPath)).toBe(true);
    const schemaCodeOnly = fs
      .readFileSync(schemaPath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n');

    const tables = [
      'staff_profiles',
      'staff_roles',
      'site_settings',
      'destinations',
      'announcements',
      'local_products',
      'featured_banners',
      'featured_videos',
      'featured_images',
      'municipal_officials',
      'page_views',
    ];
    for (const table of tables) {
      expect(schemaCodeOnly).toContain(`alter table public.${table} enable row level security;`);
    }
    expect(schemaCodeOnly).not.toContain('user_metadata');
    expect(schemaCodeOnly).not.toContain('auth.role(');
  });

  it('uses timeless Angat-at-a-Glance highlights and removes Pillars jargon / hardcoded counts', () => {
    expect(defaultSiteSettings.heroText.exploreBtn.en).toBe('Explore Destinations');
    expect(defaultSiteSettings.heroText.exploreBtn.fil).toBe('Tuklasin ang mga Destinasyon');
    expect(defaultSiteSettings.prideStats.length).toBeGreaterThanOrEqual(3);

    for (const stat of defaultSiteSettings.prideStats) {
      expect(stat.value.trim().length).toBeGreaterThan(0);
      expect(stat.label.en.trim().length).toBeGreaterThan(0);
      expect(stat.label.fil.trim().length).toBeGreaterThan(0);
      expect(stat.icon).toBeTruthy();
      expect(`${stat.value} ${stat.label.en}`).not.toMatch(/pillar|dragon fruit/i);
      expect(`${stat.value} ${stat.label.fil}`).not.toMatch(/haligi|dragon fruit/i);
    }

    const enCopy = [
      uiTranslations.en.hero.exploreBtn,
      uiTranslations.en.sections.pillarsEyebrow,
      uiTranslations.en.directory.subtitle,
      uiTranslations.en.footer.exploreHeading,
    ].join(' ');
    const filCopy = [
      uiTranslations.fil.hero.exploreBtn,
      uiTranslations.fil.sections.pillarsEyebrow,
      uiTranslations.fil.directory.subtitle,
      uiTranslations.fil.footer.exploreHeading,
    ].join(' ');

    expect(enCopy).not.toMatch(/pillar|15 destinations/i);
    expect(filCopy).not.toMatch(/haligi|15 destinasyon/i);
  });
});
