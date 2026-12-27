import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export const OFFICIAL_FB_PAGE_URL = 'https://www.facebook.com/angat.tourism';

export interface FacebookSyncOptions {
  limit?: number;
  autoPublish?: boolean;
  pageId?: string;
  accessToken?: string;
}

export interface FacebookSyncResponse {
  ok?: boolean;
  needsSetup?: boolean;
  message?: string;
  error?: string;
  imported?: number;
  skipped?: number;
  totalFetched?: number;
  statusUsed?: 'draft' | 'published';
}

export function buildFacebookPageEmbedUrl(
  pageUrl: string = OFFICIAL_FB_PAGE_URL,
  height = 490
): string {
  const safeUrl = (pageUrl || OFFICIAL_FB_PAGE_URL).trim();
  const params = new URLSearchParams({
    href: safeUrl,
    tabs: 'timeline',
    width: '360',
    height: String(height),
    small_header: 'true',
    adapt_container_width: 'true',
    hide_cover: 'false',
    show_facepile: 'false',
  });
  return `https://www.facebook.com/plugins/page.php?${params.toString()}`;
}

export function isValidFacebookPostUrl(rawUrl: string): boolean {
  const input = rawUrl.trim();
  if (!input) return false;
  try {
    const u = new URL(input);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    return (
      u.protocol === 'https:' &&
      (host === 'facebook.com' ||
        host === 'm.facebook.com' ||
        host === 'web.facebook.com' ||
        host === 'fb.watch')
    );
  } catch {
    return false;
  }
}

export function extractHeadlineFromCaption(message: string, maxLength = 78): string {
  const lines = message
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const first = lines[0] ?? 'Municipal Tourism Office Update';
  if (first.length <= maxLength) return first;
  const sliced = first.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 32 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export async function syncFacebookPosts(
  options: FacebookSyncOptions = {}
): Promise<FacebookSyncResponse> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      needsSetup: true,
      message:
        'Connect local or cloud Supabase with the sync-facebook Edge Function to pull live posts from @angat.tourism.',
    };
  }

  const { data, error } = await supabase.functions.invoke('sync-facebook', {
    body: {
      limit: options.limit ?? 10,
      autoPublish: Boolean(options.autoPublish),
      ...(options.pageId?.trim() ? { pageId: options.pageId.trim() } : {}),
      ...(options.accessToken?.trim() ? { accessToken: options.accessToken.trim() } : {}),
    },
  });

  if (error) {
    let msg = error.message;
    try {
      const ctx = (error as { context?: Response }).context;
      if (ctx) {
        const json = await ctx.json();
        if (json?.error) msg = String(json.error);
      }
    } catch {
      // keep default error
    }
    throw new Error(msg);
  }

  return (data ?? {}) as FacebookSyncResponse;
}
