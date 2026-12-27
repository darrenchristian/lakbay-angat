import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { DailyVisitPoint, TopPageMetric, VisitorAnalyticsSummary } from '@/types/tourism';

const SESSION_KEY = 'lakbay-angat-visitor-session';
const LOCAL_VIEWS_KEY = 'lakbay-angat-local-views-v1';
const LAST_TRACK_KEY = 'lakbay-angat-last-track';

interface StoredView {
  path: string;
  session_id: string;
  device_type: 'mobile' | 'desktop';
  referrer_host: string;
  visited_at: string;
}

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid || sid.length < 6) {
      sid =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

function detectDeviceType(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  return window.innerWidth < 768 ? 'mobile' : 'desktop';
}

function getReferrerHost(): string {
  if (typeof document === 'undefined' || !document.referrer) return '';
  try {
    const refUrl = new URL(document.referrer);
    if (refUrl.host === window.location.host) return '';
    return refUrl.host.slice(0, 120);
  } catch {
    return '';
  }
}

export async function recordPageView(rawPath: string): Promise<void> {
  if (typeof window === 'undefined') return;
  const path = (rawPath || '/').split('?')[0].slice(0, 200);
  if (path.startsWith('/core')) return;

  // Deduplicate rapid same-path reloads/strict-mode double-effects within 30s
  try {
    const lastRaw = window.sessionStorage.getItem(LAST_TRACK_KEY);
    if (lastRaw) {
      const last = JSON.parse(lastRaw) as { path: string; ts: number };
      if (last.path === path && Date.now() - last.ts < 30_000) {
        return;
      }
    }
    window.sessionStorage.setItem(LAST_TRACK_KEY, JSON.stringify({ path, ts: Date.now() }));
  } catch {
    // ignore storage errors
  }

  const record: StoredView = {
    path,
    session_id: getOrCreateSessionId(),
    device_type: detectDeviceType(),
    referrer_host: getReferrerHost(),
    visited_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('page_views').insert(record);
      if (error) {
        console.debug('Page view logging skipped:', error.message);
      }
    } catch {
      // Never break public browsing if analytics fails
    }
    return;
  }

  // Local Studio fallback
  try {
    const raw = window.localStorage.getItem(LOCAL_VIEWS_KEY);
    const list = raw ? (JSON.parse(raw) as StoredView[]) : [];
    list.push(record);
    window.localStorage.setItem(LOCAL_VIEWS_KEY, JSON.stringify(list.slice(-1000)));
  } catch {
    // ignore
  }
}

function toIsoDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDayLabel(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function aggregateVisitorAnalytics(
  rows: Array<{
    path: string;
    session_id: string;
    device_type: 'mobile' | 'desktop';
    visited_at: string;
  }>,
  days: 7 | 14 | 30
): VisitorAnalyticsSummary {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = toIsoDateKey(today);

  const dayBuckets = new Map<string, { label: string; views: number; sessions: Set<string> }>();
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - i);
    dayBuckets.set(toIsoDateKey(dt), {
      label: formatDayLabel(dt),
      views: 0,
      sessions: new Set<string>(),
    });
  }

  const allSessions = new Set<string>();
  const pathCounts = new Map<string, number>();
  let mobileViews = 0;
  let totalViews = 0;
  let todayViews = 0;

  for (const row of rows) {
    const d = new Date(row.visited_at);
    if (Number.isNaN(d.getTime())) continue;
    const key = toIsoDateKey(d);
    const bucket = dayBuckets.get(key);
    if (!bucket) continue;

    totalViews += 1;
    bucket.views += 1;
    bucket.sessions.add(row.session_id);
    allSessions.add(row.session_id);
    if (key === todayKey) todayViews += 1;
    if (row.device_type === 'mobile') mobileViews += 1;
    pathCounts.set(row.path, (pathCounts.get(row.path) ?? 0) + 1);
  }

  const dailySeries: DailyVisitPoint[] = [];
  for (const [date, info] of dayBuckets.entries()) {
    dailySeries.push({
      date,
      label: info.label,
      views: info.views,
      uniqueSessions: info.sessions.size,
    });
  }

  const topPages: TopPageMetric[] = [...pathCounts.entries()]
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  return {
    totalViews,
    uniqueSessions: allSessions.size,
    todayViews,
    mobileSharePercent: totalViews > 0 ? Math.round((mobileViews / totalViews) * 100) : 0,
    dailySeries,
    topPages,
  };
}

export async function fetchVisitorAnalytics(days: 7 | 14 | 30 = 14): Promise<VisitorAnalyticsSummary> {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('page_views')
      .select('path, session_id, device_type, visited_at')
      .gte('visited_at', since.toISOString())
      .order('visited_at', { ascending: true })
      .limit(5000);

    if (error) {
      throw new Error(error.message);
    }
    return aggregateVisitorAnalytics(
      (data ?? []) as Array<{
        path: string;
        session_id: string;
        device_type: 'mobile' | 'desktop';
        visited_at: string;
      }>,
      days
    );
  }

  // Local Studio fallback
  if (typeof window === 'undefined') {
    return aggregateVisitorAnalytics([], days);
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_VIEWS_KEY);
    const list = raw ? (JSON.parse(raw) as StoredView[]) : [];
    return aggregateVisitorAnalytics(list, days);
  } catch {
    return aggregateVisitorAnalytics([], days);
  }
}
