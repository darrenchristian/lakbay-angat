import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Compass,
  Eye,
  Film,
  Image as ImageIcon,
  Layers,
  Lock,
  Megaphone,
  Palette,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { fetchVisitorAnalytics } from '@/services/analyticsService';
import type { VisitorAnalyticsSummary } from '@/types/tourism';

interface CoreDashboardProps {
  onNavigateTab: (tabId: string) => void;
}

export function CoreDashboard({ onNavigateTab }: CoreDashboardProps) {
  const {
    state,
    staffUser,
    staffRoles,
    unifiedFeaturedBanners,
    canPublish,
    canEditGlobalSite,
    hasPermission,
    isCloudConnected,
  } = useCms();

  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [analytics, setAnalytics] = useState<VisitorAnalyticsSummary | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const loadAnalytics = useCallback(async (range: 7 | 14 | 30) => {
    setLoadingStats(true);
    try {
      const summary = await fetchVisitorAnalytics(range);
      setAnalytics(summary);
    } catch {
      setAnalytics(null);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(days);
  }, [days, loadAnalytics]);

  const roleDef = staffRoles.find((r) => r.id === staffUser?.role);

  const countStatus = <T extends { status?: 'draft' | 'published' }>(items: T[]) => {
    const published = items.filter((i) => (i.status ?? 'published') === 'published').length;
    return { total: items.length, published, draft: items.length - published };
  };

  const cards = [
    {
      id: 'destinations',
      label: 'Destinations',
      icon: Compass,
      stats: countStatus(state.destinations),
      featured: state.destinations.filter((d) => d.featured).length,
    },
    {
      id: 'announcements',
      label: 'Announcements',
      icon: Megaphone,
      stats: countStatus(state.announcements),
      featured: state.announcements.filter((a) => a.featured || a.pinned).length,
    },
    {
      id: 'products',
      label: 'Local Products',
      icon: ShoppingBag,
      stats: countStatus(state.products),
      featured: state.products.filter((p) => p.featured).length,
    },
    {
      id: 'media',
      label: 'Custom Banners',
      icon: Layers,
      stats: countStatus(state.banners),
      featured: unifiedFeaturedBanners.length,
    },
    {
      id: 'media',
      label: 'Featured Videos',
      icon: Film,
      stats: countStatus(state.videos),
      featured: state.videos.filter((v) => v.featured).length,
    },
    {
      id: 'media',
      label: 'Featured Images',
      icon: ImageIcon,
      stats: countStatus(state.images),
      featured: 0,
    },
  ];

  const isTrimmed = !state.settings.heroVideo.useFullVideo;
  const maxViews = Math.max(1, ...(analytics?.dailySeries.map((p) => p.views) ?? [1]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B88424]">
            Overview
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 mt-0.5">
            Welcome back, {staffUser?.fullName}
          </h2>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            Connected to{' '}
            <strong className="text-navy-900">
              {isCloudConnected ? 'Supabase Cloud (Live Sync)' : 'Local Studio (Browser Storage)'}
            </strong>{' '}
            · Role: <strong className="text-navy-900">{roleDef?.name ?? staffUser?.role}</strong>
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold self-start sm:self-auto ${
            canPublish
              ? 'bg-navy-900 text-gold-300'
              : 'bg-amber-100 text-amber-900 border border-amber-300'
          }`}
        >
          {canPublish ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          <span>{canPublish ? 'Can Publish & Feature Live' : 'Drafts Mode'}</span>
        </span>
      </div>

      {/* Live Website Visitors Chart Panel */}
      <section className="bg-white rounded-3xl border border-[#E5DFD3] p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-gold-300 flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-editorial text-xl font-semibold text-navy-900 leading-tight">
                Website Visitors
              </h3>
              <p className="text-xs text-ink-500">
                Real-time public visits tracked from QR scans &amp; web browsers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {([7, 14, 30] as const).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setDays(range)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                  days === range
                    ? 'bg-navy-900 text-gold-300 border-navy-900'
                    : 'bg-ivory-50 text-ink-500 border-[#DDD6C7] hover:bg-ivory-100'
                }`}
              >
                {range}d
              </button>
            ))}
            <button
              type="button"
              onClick={() => loadAnalytics(days)}
              title="Refresh visitor chart"
              className="p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 hover:text-navy-900 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loadingStats ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-ink-500">
              <Eye className="w-3.5 h-3.5 text-[#B88424]" />
              <span>Total Views ({days}d)</span>
            </div>
            <p className="font-editorial text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
              {analytics?.totalViews ?? 0}
            </p>
          </div>
          <div className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-ink-500">
              <Users className="w-3.5 h-3.5 text-azure-600" />
              <span>Unique Visitors</span>
            </div>
            <p className="font-editorial text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
              {analytics?.uniqueSessions ?? 0}
            </p>
          </div>
          <div className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-ink-500">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
              <span>Today&apos;s Views</span>
            </div>
            <p className="font-editorial text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
              {analytics?.todayViews ?? 0}
            </p>
          </div>
          <div className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-ink-500">
              <Smartphone className="w-3.5 h-3.5 text-navy-900" />
              <span>Mobile Share</span>
            </div>
            <p className="font-editorial text-2xl sm:text-3xl font-bold text-navy-900 mt-1">
              {analytics?.mobileSharePercent ?? 0}%
            </p>
          </div>
        </div>

        {/* Interactive Bar Chart + Top Pages */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 rounded-2xl bg-[#FAF8F4] border border-[#E5DFD3] p-4 flex flex-col justify-between min-h-[210px]">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-navy-900">Daily Visits</span>
              {hoveredIdx !== null && analytics?.dailySeries[hoveredIdx] ? (
                <span className="px-2.5 py-0.5 rounded-full bg-navy-900 text-gold-300 font-semibold">
                  {analytics.dailySeries[hoveredIdx].label}:{' '}
                  {analytics.dailySeries[hoveredIdx].views} views (
                  {analytics.dailySeries[hoveredIdx].uniqueSessions} unique)
                </span>
              ) : (
                <span className="text-ink-500">Hover a bar to inspect</span>
              )}
            </div>

            <div className="flex items-end gap-1 sm:gap-1.5 h-36 pt-3">
              {(analytics?.dailySeries ?? []).map((point, idx) => {
                const heightPct =
                  point.views > 0 ? Math.max(8, Math.round((point.views / maxViews) * 100)) : 3;
                const active = hoveredIdx === idx;
                return (
                  <div
                    key={point.date}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                  >
                    <div
                      className={`w-full rounded-t-md transition-all duration-200 ${
                        point.views === 0
                          ? 'bg-[#E5DFD3]'
                          : active
                          ? 'bg-gold-400 shadow-sm'
                          : 'bg-navy-900 group-hover:bg-azure-600'
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${point.label}: ${point.views} views`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[10px] font-semibold text-ink-500 mt-2">
              <span>{analytics?.dailySeries[0]?.label ?? ''}</span>
              <span>
                {analytics?.dailySeries[Math.floor((analytics.dailySeries.length - 1) / 2)]?.label ??
                  ''}
              </span>
              <span>
                {analytics?.dailySeries[analytics.dailySeries.length - 1]?.label ?? ''}
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-[#FAF8F4] border border-[#E5DFD3] p-4 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
              Top Visited Pages
            </h4>
            {analytics && analytics.topPages.length > 0 ? (
              <ul className="space-y-2">
                {analytics.topPages.map((item) => (
                  <li key={item.path} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-mono text-navy-900 truncate">{item.path}</span>
                      <span className="font-bold text-[#B88424] shrink-0">{item.views}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E5DFD3] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-navy-900"
                        style={{
                          width: `${Math.max(
                            8,
                            Math.round((item.views / Math.max(1, analytics.totalViews)) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-500 leading-relaxed pt-2">
                No visits recorded yet in this range. Visit public pages on the website to see live
                traffic appear here.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Content Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.id)}
              className="group text-left bg-white rounded-2xl p-5 border border-[#E5DFD3] hover:border-gold-400 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-navy-900/6 group-hover:bg-navy-900 text-navy-900 group-hover:text-gold-300 flex items-center justify-center transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-editorial text-2xl font-bold text-navy-900">
                  {card.stats.total}
                </span>
              </div>
              <p className="text-sm font-bold text-navy-900 mt-3">{card.label}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs font-semibold">
                <span className="text-emerald-700">{card.stats.published} Published</span>
                <span className="text-amber-700">{card.stats.draft} Draft</span>
                {card.featured > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-[#B88424]">
                    <Star className="w-3 h-3 fill-current" />
                    {card.featured} Featured
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Global Studio Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('hero')}
          className="bg-white rounded-2xl p-5 border border-[#E5DFD3] hover:border-gold-400 text-left transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B88424]">
              Hero Video
            </span>
            {!hasPermission('manage_hero_video') && <Lock className="w-3.5 h-3.5 text-amber-700" />}
          </div>
          <p className="font-editorial text-base font-semibold text-navy-900">
            {isTrimmed
              ? `Trimmed (${state.settings.heroVideo.trimStartSeconds}s–${state.settings.heroVideo.trimEndSeconds}s)`
              : `Full Film (${state.settings.heroVideo.durationLabel})`}
          </p>
          <p className="text-xs text-ink-500">
            Audio: <strong>{state.settings.heroVideo.defaultSoundEnabled ? 'On' : 'Muted'}</strong>
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('cutouts')}
          className="bg-white rounded-2xl p-5 border border-[#E5DFD3] hover:border-gold-400 text-left transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B88424]">
              Cutouts &amp; Team
            </span>
            {!hasPermission('manage_cutouts') && <Lock className="w-3.5 h-3.5 text-amber-700" />}
          </div>
          <p className="font-editorial text-base font-semibold text-navy-900">
            {state.officials.length} People
          </p>
          <p className="text-xs text-ink-500">
            {state.officials.filter((o) => o.showInFloatingCorner !== false).length} pinned to
            corner
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('theme')}
          className="bg-white rounded-2xl p-5 border border-[#E5DFD3] hover:border-gold-400 text-left transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B88424]">
              Theme &amp; Logos
            </span>
            {!canEditGlobalSite ? (
              <Lock className="w-3.5 h-3.5 text-amber-700" />
            ) : (
              <Palette className="w-4 h-4 text-navy-900" />
            )}
          </div>
          <div className="flex items-center gap-1.5 pt-0.5">
            {[
              state.settings.themeColors.navyDark,
              state.settings.themeColors.navyPrimary,
              state.settings.themeColors.accentBlue,
              state.settings.themeColors.accentGold,
            ].map((hex) => (
              <span
                key={hex}
                className="w-5 h-5 rounded-full border border-black/15"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <p className="text-xs text-ink-500">3 logos &amp; live palette</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('users')}
          className="bg-white rounded-2xl p-5 border border-[#E5DFD3] hover:border-gold-400 text-left transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B88424]">
              Users &amp; Roles
            </span>
            {!hasPermission('manage_users_roles') ? (
              <Lock className="w-3.5 h-3.5 text-amber-700" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-navy-900" />
            )}
          </div>
          <p className="font-editorial text-base font-semibold text-navy-900">
            {staffRoles.length} Roles Active
          </p>
          <p className="text-xs text-ink-500">Accounts &amp; password resets</p>
        </button>
      </div>
    </div>
  );
}
