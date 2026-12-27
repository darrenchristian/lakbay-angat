import { categories } from '@/data/categories';
import { destinations } from '@/data/destinations';
import { featuredBanners, featuredImages, featuredVideos } from '@/data/featuredMedia';
import { heritageMilestones } from '@/data/heritageTimeline';
import { itineraries } from '@/data/itineraries';
import type {
  Category,
  CategorySlug,
  Destination,
  DestinationFilter,
  FeaturedBanner,
  FeaturedImage,
  FeaturedVideo,
  HeritageMilestone,
  Itinerary,
} from '@/types/tourism';

/**
 * TourismRepository — V1 Static Data Adapter (Supabase-Ready Seam)
 *
 * When migrating to Supabase in V2:
 * 1. Initialize `createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)` in `src/lib/supabase.ts`.
 * 2. Replace the implementations below with queries against `categories`, `destinations`,
 *    `destination_media`, and `itineraries` while keeping these exact method signatures.
 */
export const tourismRepository = {
  getCategories(): Category[] {
    return categories;
  },

  getCategoryBySlug(slug: string): Category | undefined {
    return categories.find((cat) => cat.slug === slug);
  },

  getDestinations(filter?: DestinationFilter): Destination[] {
    let list = [...destinations];

    if (filter?.categorySlug && filter.categorySlug !== 'all') {
      list = list.filter((d) => d.categorySlug === filter.categorySlug);
    }

    if (filter?.query && filter.query.trim().length > 0) {
      const q = filter.query.trim().toLowerCase();
      list = list.filter((d) => {
        const haystack = [
          d.name.en,
          d.name.fil,
          d.tagline.en,
          d.tagline.fil,
          d.brochureDescription.en,
          d.brochureDescription.fil,
          d.barangay,
          ...(d.spotlights?.map((s) => s.name) ?? []),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    return list;
  },

  getDestinationBySlug(slug: string): Destination | undefined {
    return destinations.find((d) => d.slug === slug);
  },

  getFeaturedDestinations(): Destination[] {
    return destinations.filter((d) => d.featured);
  },

  getRelatedDestinations(currentSlug: string, categorySlug: CategorySlug, limit = 3): Destination[] {
    const sameCategory = destinations.filter(
      (d) => d.categorySlug === categorySlug && d.slug !== currentSlug
    );
    if (sameCategory.length >= limit) {
      return sameCategory.slice(0, limit);
    }
    const others = destinations.filter(
      (d) => d.categorySlug !== categorySlug && d.slug !== currentSlug
    );
    return [...sameCategory, ...others].slice(0, limit);
  },

  getCategoryCounts(): Record<CategorySlug, number> {
    return {
      'heritage-religious': destinations.filter((d) => d.categorySlug === 'heritage-religious').length,
      'nature-based': destinations.filter((d) => d.categorySlug === 'nature-based').length,
      'farm-tourism': destinations.filter((d) => d.categorySlug === 'farm-tourism').length,
      'leisure-recreational': destinations.filter((d) => d.categorySlug === 'leisure-recreational').length,
      'food-gastronomy': destinations.filter((d) => d.categorySlug === 'food-gastronomy').length,
    };
  },

  getItineraries(): Itinerary[] {
    return itineraries;
  },

  getHeritageMilestones(): HeritageMilestone[] {
    return heritageMilestones;
  },

  getFeaturedBanners(): FeaturedBanner[] {
    return featuredBanners.filter((b) => b.active);
  },

  getFeaturedVideos(): FeaturedVideo[] {
    return featuredVideos;
  },

  getFeaturedImages(categorySlug?: CategorySlug | 'all'): FeaturedImage[] {
    if (!categorySlug || categorySlug === 'all') return featuredImages;
    return featuredImages.filter((img) => img.categorySlug === categorySlug);
  },
};
