import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createDefaultCmsState } from '@/data/defaultSiteSettings';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  buildUnifiedFeaturedBanners,
  buildUnifiedFeaturedImages,
  buildUnifiedFeaturedStrip,
  buildUnifiedFeaturedVideos,
  canRoleEditGlobalSite,
  canRolePublish,
  clampHeroVideoTrim,
  deleteRoleFromSupabase,
  deleteTableRowFromSupabase,
  loadCmsState,
  loadLocalCmsState,
  replaceAllCmsInSupabase,
  resolveActiveCategories,
  resolveSaveStatusForRole,
  restoreStaffSession,
  roleHasPermission,
  saveLocalCmsState,
  signInStaff,
  signOutStaff,
  syncOfficialsToSupabase,
  syncRoleToSupabase,
  syncSettingsToSupabase,
  syncTableRowToSupabase,
} from '@/services/cmsStorage';
import type {
  Announcement,
  Category,
  CategorySlug,
  CmsState,
  Destination,
  DestinationFilter,
  FeaturedBanner,
  FeaturedImage,
  FeaturedVideo,
  LocalProduct,
  OfficialRecord,
  PublishStatus,
  SiteSettings,
  StaffPermission,
  StaffRoleDefinition,
  StaffUser,
  UnifiedFeaturedStripItem,
} from '@/types/tourism';

interface CmsContextValue {
  state: CmsState;
  isHydrated: boolean;
  isCloudConnected: boolean;
  staffUser: StaffUser | null;
  authLoading: boolean;
  // Derived public-only published lists (drafts hidden from visitors!)
  publishedDestinations: Destination[];
  publishedAnnouncements: Announcement[];
  publishedProducts: LocalProduct[];
  publishedBanners: FeaturedBanner[];
  unifiedFeaturedBanners: FeaturedBanner[];
  unifiedFeaturedStrip: UnifiedFeaturedStripItem[];
  publishedVideos: FeaturedVideo[];
  publishedImages: FeaturedImage[];
  autoLinkedVideos: FeaturedVideo[];
  autoLinkedImages: FeaturedImage[];
  categories: Category[];
  staffRoles: StaffRoleDefinition[];
  getCategoryBySlug: (slug: string) => Category | undefined;
  getDestinationBySlug: (slug: string, includeDrafts?: boolean) => Destination | undefined;
  getProductBySlug: (slug: string, includeDrafts?: boolean) => LocalProduct | undefined;
  getFilteredDestinations: (filter?: DestinationFilter, includeDrafts?: boolean) => Destination[];
  getCategoryCounts: () => Record<CategorySlug, number>;
  // Auth & Granular Permissions
  login: (email: string, password: string) => Promise<StaffUser>;
  logout: () => Promise<void>;
  refreshStaffSession: () => Promise<void>;
  hasPermission: (perm: StaffPermission) => boolean;
  canPublish: boolean;
  canEditGlobalSite: boolean;
  // CRUD Mutations (role & permission enforced; server-first when Supabase is connected)
  saveDestination: (item: Destination, requestedStatus: PublishStatus) => Promise<Destination>;
  deleteDestination: (id: string) => Promise<void>;
  saveAnnouncement: (item: Announcement, requestedStatus: PublishStatus) => Promise<Announcement>;
  deleteAnnouncement: (id: string) => Promise<void>;
  saveProduct: (item: LocalProduct, requestedStatus: PublishStatus) => Promise<LocalProduct>;
  deleteProduct: (id: string) => Promise<void>;
  saveBanner: (item: FeaturedBanner, requestedStatus: PublishStatus) => Promise<FeaturedBanner>;
  deleteBanner: (id: string) => Promise<void>;
  saveVideo: (item: FeaturedVideo, requestedStatus: PublishStatus) => Promise<FeaturedVideo>;
  deleteVideo: (id: string) => Promise<void>;
  saveImage: (item: FeaturedImage, requestedStatus: PublishStatus) => Promise<FeaturedImage>;
  deleteImage: (id: string) => Promise<void>;
  saveSiteSettings: (next: SiteSettings) => Promise<void>;
  saveOfficials: (next: OfficialRecord[]) => Promise<void>;
  saveRole: (role: StaffRoleDefinition) => Promise<void>;
  deleteRole: (roleId: string) => Promise<void>;
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => Promise<void>;
  resetToOfficialDefaults: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | undefined>(undefined);

function applyThemeToDocument(settings: SiteSettings) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const c = settings.themeColors;
  root.style.setProperty('--theme-navy-dark', c.navyDark);
  root.style.setProperty('--theme-navy-primary', c.navyPrimary);
  root.style.setProperty('--theme-accent-blue', c.accentBlue);
  root.style.setProperty('--theme-accent-gold', c.accentGold);
  root.style.setProperty('--theme-accent-gold-light', c.accentGoldLight);
  root.style.setProperty('--theme-surface-bg', c.surfaceBg);
  root.style.setProperty('--theme-card-bg', c.cardBg);
  root.style.setProperty('--theme-text-primary', c.textPrimary);
  root.style.setProperty('--theme-text-muted', c.textMuted);
}

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx === -1) return [item, ...list];
  const copy = [...list];
  copy[idx] = item;
  return copy;
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CmsState>(() => loadLocalCmsState());
  const [isHydrated, setIsHydrated] = useState(!isSupabaseConfigured);
  const [staffUser, setStaffUser] = useState<StaffUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    applyThemeToDocument(state.settings);
  }, [state.settings]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      saveLocalCmsState(state);
    }
  }, [state]);

  useEffect(() => {
    let active = true;
    restoreStaffSession()
      .then((user) => {
        if (active) setStaffUser(user);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    if (isSupabaseConfigured && supabase) {
      loadCmsState()
        .then((cloudState) => {
          if (active) setState(cloudState);
        })
        .catch((err) => {
          console.error('Failed loading live data from Supabase:', err);
        })
        .finally(() => {
          if (active) setIsHydrated(true);
        });

      const { data: sub } = supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
          if (active) setStaffUser(null);
          loadCmsState()
            .then((fresh) => {
              if (active) setState(fresh);
            })
            .catch(() => {});
        } else if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') {
          restoreStaffSession().then((user) => {
            if (active) setStaffUser(user);
          });
        }
      });

      return () => {
        active = false;
        sub.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  const hasPermission = useCallback(
    (perm: StaffPermission) => roleHasPermission(staffUser, perm, state.roles),
    [staffUser, state.roles]
  );

  const requirePermission = useCallback(
    (perm: StaffPermission): StaffUser => {
      if (!staffUser) throw new Error('Please sign in at /core first.');
      if (!roleHasPermission(staffUser, perm, state.roles)) {
        throw new Error(`Your role does not have "${perm}" permission.`);
      }
      return staffUser;
    },
    [staffUser, state.roles]
  );

  const requirePublish = useCallback(
    (perm: StaffPermission): StaffUser => {
      const user = requirePermission(perm);
      if (!canRolePublish(user.role, state.roles, user.permissions)) {
        throw new Error('Only users with Publish Content permission can perform this action.');
      }
      return user;
    },
    [requirePermission, state.roles]
  );

  const updateState = useCallback((updater: (prev: CmsState) => CmsState) => {
    setState((prev) => ({ ...updater(prev), updatedAt: new Date().toISOString() }));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const user = await signInStaff(email, password);
    setStaffUser(user);
    if (isSupabaseConfigured) {
      const fresh = await loadCmsState();
      setState(fresh);
    }
    return user;
  }, []);

  const logout = useCallback(async () => {
    await signOutStaff();
    setStaffUser(null);
    if (isSupabaseConfigured) {
      const fresh = await loadCmsState();
      setState(fresh);
    }
  }, []);

  const refreshStaffSession = useCallback(async () => {
    const user = await restoreStaffSession();
    setStaffUser(user);
    if (isSupabaseConfigured) {
      const fresh = await loadCmsState();
      setState(fresh);
    }
  }, []);

  const saveDestination = useCallback(
    async (item: Destination, requestedStatus: PublishStatus) => {
      const user = requirePermission('manage_destinations');
      const status = resolveSaveStatusForRole(user.role, requestedStatus, state.roles, user.permissions);
      const saved: Destination = { ...item, status };
      await syncTableRowToSupabase('destinations', saved);
      updateState((prev) => ({ ...prev, destinations: upsertById(prev.destinations, saved) }));
      return saved;
    },
    [requirePermission, state.roles, updateState]
  );

  const deleteDestination = useCallback(
    async (id: string) => {
      requirePublish('manage_destinations');
      await deleteTableRowFromSupabase('destinations', id);
      updateState((prev) => ({
        ...prev,
        destinations: prev.destinations.filter((d) => d.id !== id),
      }));
    },
    [requirePublish, updateState]
  );

  const saveAnnouncement = useCallback(
    async (item: Announcement, requestedStatus: PublishStatus) => {
      const user = requirePermission('manage_announcements');
      const status = resolveSaveStatusForRole(user.role, requestedStatus, state.roles, user.permissions);
      const saved: Announcement = { ...item, status };
      await syncTableRowToSupabase('announcements', saved);
      updateState((prev) => ({ ...prev, announcements: upsertById(prev.announcements, saved) }));
      return saved;
    },
    [requirePermission, state.roles, updateState]
  );

  const deleteAnnouncement = useCallback(
    async (id: string) => {
      requirePublish('manage_announcements');
      await deleteTableRowFromSupabase('announcements', id);
      updateState((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id),
      }));
    },
    [requirePublish, updateState]
  );

  const saveProduct = useCallback(
    async (item: LocalProduct, requestedStatus: PublishStatus) => {
      const user = requirePermission('manage_products');
      const status = resolveSaveStatusForRole(user.role, requestedStatus, state.roles, user.permissions);
      const saved: LocalProduct = { ...item, status };
      await syncTableRowToSupabase('local_products', saved);
      updateState((prev) => ({ ...prev, products: upsertById(prev.products, saved) }));
      return saved;
    },
    [requirePermission, state.roles, updateState]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      requirePublish('manage_products');
      await deleteTableRowFromSupabase('local_products', id);
      updateState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
      }));
    },
    [requirePublish, updateState]
  );

  const saveBanner = useCallback(
    async (item: FeaturedBanner, requestedStatus: PublishStatus) => {
      const user = requirePermission('manage_media');
      const status = resolveSaveStatusForRole(user.role, requestedStatus, state.roles, user.permissions);
      const saved: FeaturedBanner = { ...item, status, active: status === 'published' };
      await syncTableRowToSupabase('featured_banners', saved);
      updateState((prev) => ({ ...prev, banners: upsertById(prev.banners, saved) }));
      return saved;
    },
    [requirePermission, state.roles, updateState]
  );

  const deleteBanner = useCallback(
    async (id: string) => {
      requirePublish('manage_media');
      await deleteTableRowFromSupabase('featured_banners', id);
      updateState((prev) => ({
        ...prev,
        banners: prev.banners.filter((b) => b.id !== id),
      }));
    },
    [requirePublish, updateState]
  );

  const saveVideo = useCallback(
    async (item: FeaturedVideo, requestedStatus: PublishStatus) => {
      const user = requirePermission('manage_media');
      const status = resolveSaveStatusForRole(user.role, requestedStatus, state.roles, user.permissions);
      const saved: FeaturedVideo = { ...item, status };
      await syncTableRowToSupabase('featured_videos', saved);
      updateState((prev) => ({ ...prev, videos: upsertById(prev.videos, saved) }));
      return saved;
    },
    [requirePermission, state.roles, updateState]
  );

  const deleteVideo = useCallback(
    async (id: string) => {
      requirePublish('manage_media');
      await deleteTableRowFromSupabase('featured_videos', id);
      updateState((prev) => ({
        ...prev,
        videos: prev.videos.filter((v) => v.id !== id),
      }));
    },
    [requirePublish, updateState]
  );

  const saveImage = useCallback(
    async (item: FeaturedImage, requestedStatus: PublishStatus) => {
      const user = requirePermission('manage_media');
      const status = resolveSaveStatusForRole(user.role, requestedStatus, state.roles, user.permissions);
      const saved: FeaturedImage = { ...item, status };
      await syncTableRowToSupabase('featured_images', saved);
      updateState((prev) => ({ ...prev, images: upsertById(prev.images, saved) }));
      return saved;
    },
    [requirePermission, state.roles, updateState]
  );

  const deleteImage = useCallback(
    async (id: string) => {
      requirePublish('manage_media');
      await deleteTableRowFromSupabase('featured_images', id);
      updateState((prev) => ({
        ...prev,
        images: prev.images.filter((i) => i.id !== id),
      }));
    },
    [requirePublish, updateState]
  );

  const saveSiteSettings = useCallback(
    async (next: SiteSettings) => {
      if (!staffUser) throw new Error('Please sign in at /core first.');
      const canEditGlobal = canRoleEditGlobalSite(
        staffUser.role,
        state.roles,
        staffUser.permissions
      );
      const canEditGuides = roleHasPermission(
        staffUser,
        'manage_destinations',
        state.roles
      );
      const canEditMedia = roleHasPermission(staffUser, 'manage_media', state.roles);
      if (!canEditGlobal && !canEditGuides && !canEditMedia) {
        throw new Error('Your role cannot update global site settings.');
      }

      // Enforce least-privilege on the client: Editors without global design
      // permissions may only update their permitted module settings.
      const merged: SiteSettings = canEditGlobal
        ? next
        : {
            ...state.settings,
            ...(canEditGuides
              ? {
                  categories: next.categories ?? state.settings.categories,
                  heritageSection: next.heritageSection ?? state.settings.heritageSection,
                  itinerariesSection: next.itinerariesSection ?? state.settings.itinerariesSection,
                  planVisitSection: next.planVisitSection ?? state.settings.planVisitSection,
                }
              : {}),
            ...(canEditMedia
              ? {
                  featuredCarousel: next.featuredCarousel ?? state.settings.featuredCarousel,
                }
              : {}),
          };

      const normalized: SiteSettings = {
        ...merged,
        heroVideo: clampHeroVideoTrim(merged.heroVideo),
      };
      await syncSettingsToSupabase(normalized);
      updateState((prev) => ({ ...prev, settings: normalized }));
    },
    [staffUser, state.roles, updateState]
  );

  const saveOfficials = useCallback(
    async (next: OfficialRecord[]) => {
      requirePermission('manage_cutouts');
      await syncOfficialsToSupabase(next);
      updateState((prev) => ({ ...prev, officials: next }));
    },
    [requirePermission, updateState]
  );

  const saveRole = useCallback(
    async (role: StaffRoleDefinition) => {
      requirePermission('manage_users_roles');
      await syncRoleToSupabase(role);
      updateState((prev) => ({ ...prev, roles: upsertById(prev.roles, role) }));
    },
    [requirePermission, updateState]
  );

  const deleteRole = useCallback(
    async (roleId: string) => {
      requirePermission('manage_users_roles');
      const target = state.roles.find((r) => r.id === roleId);
      if (target?.isSystem) {
        throw new Error('Built-in system roles cannot be deleted.');
      }
      await deleteRoleFromSupabase(roleId);
      updateState((prev) => ({ ...prev, roles: prev.roles.filter((r) => r.id !== roleId) }));
    },
    [requirePermission, state.roles, updateState]
  );

  const exportBackupJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importBackupJson = useCallback(
    async (rawJson: string) => {
      requirePermission('manage_theme_footer');
      const parsed = JSON.parse(rawJson) as Partial<CmsState>;
      if (!parsed.settings || !Array.isArray(parsed.destinations)) {
        throw new Error('Invalid Lakbay Angat backup file.');
      }
      const fallback = createDefaultCmsState();
      const restored: CmsState = {
        settings: {
          ...fallback.settings,
          ...parsed.settings,
          logos: { ...fallback.settings.logos, ...parsed.settings.logos },
        },
        officials: parsed.officials ?? fallback.officials,
        roles: parsed.roles ?? state.roles,
        destinations: parsed.destinations,
        announcements: parsed.announcements ?? fallback.announcements,
        products: parsed.products ?? fallback.products,
        banners: parsed.banners ?? fallback.banners,
        videos: parsed.videos ?? fallback.videos,
        images: parsed.images ?? fallback.images,
        updatedAt: new Date().toISOString(),
      };
      await replaceAllCmsInSupabase(restored);
      setState(restored);
    },
    [requirePermission, state.roles]
  );

  const resetToOfficialDefaults = useCallback(async () => {
    requirePermission('manage_theme_footer');
    const defaults = createDefaultCmsState();
    defaults.roles = state.roles;
    await replaceAllCmsInSupabase(defaults);
    setState(defaults);
  }, [requirePermission, state.roles]);

  const publishedDestinations = useMemo(
    () => state.destinations.filter((d) => (d.status ?? 'published') === 'published'),
    [state.destinations]
  );
  const publishedAnnouncements = useMemo(
    () =>
      state.announcements
        .filter((a) => a.status === 'published')
        .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))),
    [state.announcements]
  );
  const publishedProducts = useMemo(
    () =>
      [...state.products]
        .filter((p) => p.status === 'published')
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))),
    [state.products]
  );
  const publishedBanners = useMemo(
    () => state.banners.filter((b) => (b.status ?? 'published') === 'published' && b.active),
    [state.banners]
  );
  const activeCategories = useMemo(
    () => resolveActiveCategories(state.settings.categories),
    [state.settings.categories]
  );

  const publishedVideos = useMemo(
    () =>
      buildUnifiedFeaturedVideos({
        videos: state.videos,
        destinations: state.destinations,
        announcements: state.announcements,
        products: state.products,
      }),
    [state.videos, state.destinations, state.announcements, state.products]
  );
  const autoLinkedVideos = useMemo(
    () => publishedVideos.filter((v) => v.isAutoLinked),
    [publishedVideos]
  );
  const publishedImages = useMemo(
    () =>
      buildUnifiedFeaturedImages({
        images: state.images,
        destinations: state.destinations,
        announcements: state.announcements,
        products: state.products,
        fallbackCategorySlug: activeCategories[0]?.slug,
      }),
    [state.images, state.destinations, state.announcements, state.products, activeCategories]
  );
  const autoLinkedImages = useMemo(
    () => publishedImages.filter((i) => i.isAutoLinked),
    [publishedImages]
  );
  const unifiedFeaturedBanners = useMemo(
    () =>
      buildUnifiedFeaturedBanners({
        destinations: state.destinations,
        announcements: state.announcements,
        products: state.products,
        videos: publishedVideos,
        images: publishedImages,
        customBanners: state.banners,
      }),
    [
      state.destinations,
      state.announcements,
      state.products,
      publishedVideos,
      publishedImages,
      state.banners,
    ]
  );
  const unifiedFeaturedStrip = useMemo(
    () =>
      buildUnifiedFeaturedStrip({
        destinations: state.destinations,
        announcements: state.announcements,
        products: state.products,
        videos: publishedVideos,
        images: publishedImages,
        customBanners: state.banners,
      }),
    [
      state.destinations,
      state.announcements,
      state.products,
      publishedVideos,
      publishedImages,
      state.banners,
    ]
  );

  const getCategoryBySlug = useCallback(
    (slug: string) => activeCategories.find((c) => c.slug === slug),
    [activeCategories]
  );

  const getDestinationBySlug = useCallback(
    (slug: string, includeDrafts = false) => {
      const pool = includeDrafts ? state.destinations : publishedDestinations;
      return pool.find((d) => d.slug === slug);
    },
    [state.destinations, publishedDestinations]
  );

  const getProductBySlug = useCallback(
    (slug: string, includeDrafts = false) => {
      const pool = includeDrafts ? state.products : publishedProducts;
      return pool.find((p) => p.slug === slug);
    },
    [state.products, publishedProducts]
  );

  const getFilteredDestinations = useCallback(
    (filter?: DestinationFilter, includeDrafts = false) => {
      let list = [...(includeDrafts ? state.destinations : publishedDestinations)];
      if (filter?.categorySlug && filter.categorySlug !== 'all') {
        list = list.filter((d) => d.categorySlug === filter.categorySlug);
      }
      if (filter?.query && filter.query.trim()) {
        const q = filter.query.trim().toLowerCase();
        list = list.filter((d) =>
          [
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
            .toLowerCase()
            .includes(q)
        );
      }
      return list;
    },
    [state.destinations, publishedDestinations]
  );

  const getCategoryCounts = useCallback((): Record<CategorySlug, number> => {
    const counts: Record<CategorySlug, number> = {};
    for (const cat of activeCategories) {
      counts[cat.slug] = 0;
    }
    for (const dest of publishedDestinations) {
      counts[dest.categorySlug] = (counts[dest.categorySlug] ?? 0) + 1;
    }
    return counts;
  }, [activeCategories, publishedDestinations]);

  const value = useMemo<CmsContextValue>(
    () => ({
      state,
      isHydrated,
      isCloudConnected: isSupabaseConfigured,
      staffUser,
      authLoading,
      publishedDestinations,
      publishedAnnouncements,
      publishedProducts,
      publishedBanners,
      unifiedFeaturedBanners,
      unifiedFeaturedStrip,
      publishedVideos,
      publishedImages,
      autoLinkedVideos,
      autoLinkedImages,
      categories: activeCategories,
      staffRoles: state.roles,
      getCategoryBySlug,
      getDestinationBySlug,
      getProductBySlug,
      getFilteredDestinations,
      getCategoryCounts,
      login,
      logout,
      refreshStaffSession,
      hasPermission,
      canPublish: canRolePublish(staffUser?.role, state.roles, staffUser?.permissions),
      canEditGlobalSite: canRoleEditGlobalSite(staffUser?.role, state.roles, staffUser?.permissions),
      saveDestination,
      deleteDestination,
      saveAnnouncement,
      deleteAnnouncement,
      saveProduct,
      deleteProduct,
      saveBanner,
      deleteBanner,
      saveVideo,
      deleteVideo,
      saveImage,
      deleteImage,
      saveSiteSettings,
      saveOfficials,
      saveRole,
      deleteRole,
      exportBackupJson,
      importBackupJson,
      resetToOfficialDefaults,
    }),
    [
      state,
      isHydrated,
      staffUser,
      authLoading,
      publishedDestinations,
      publishedAnnouncements,
      publishedProducts,
      publishedBanners,
      unifiedFeaturedBanners,
      unifiedFeaturedStrip,
      publishedVideos,
      publishedImages,
      autoLinkedVideos,
      autoLinkedImages,
      activeCategories,
      getCategoryBySlug,
      getDestinationBySlug,
      getProductBySlug,
      getFilteredDestinations,
      getCategoryCounts,
      login,
      logout,
      refreshStaffSession,
      hasPermission,
      saveDestination,
      deleteDestination,
      saveAnnouncement,
      deleteAnnouncement,
      saveProduct,
      deleteProduct,
      saveBanner,
      deleteBanner,
      saveVideo,
      deleteVideo,
      saveImage,
      deleteImage,
      saveSiteSettings,
      saveOfficials,
      saveRole,
      deleteRole,
      exportBackupJson,
      importBackupJson,
      resetToOfficialDefaults,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
