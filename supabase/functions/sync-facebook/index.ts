import { createClient } from 'npm:@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function extractHeadline(message: string, maxLength = 78): string {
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

function formatEventDate(iso?: string): string {
  if (!iso) return 'Facebook Update';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Facebook Update';
  return d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

interface GraphPost {
  id?: string;
  message?: string;
  story?: string;
  created_time?: string;
  full_picture?: string;
  permalink_url?: string;
  attachments?: {
    data?: Array<{
      title?: string;
      description?: string;
      media?: { image?: { src?: string } };
    }>;
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Server missing Supabase environment configuration.' }, 500);
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return jsonResponse({ error: 'Missing Authorization bearer token.' }, 401);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: userData, error: authErr } = await admin.auth.getUser(token);
    if (authErr || !userData?.user) {
      return jsonResponse({ error: 'Invalid or expired staff session.' }, 401);
    }

    const { data: profile } = await admin
      .from('staff_profiles')
      .select('role')
      .eq('user_id', userData.user.id)
      .maybeSingle();

    if (!profile) {
      return jsonResponse({ error: 'Registered staff account required.' }, 403);
    }

    const { data: roleRow } = await admin
      .from('staff_roles')
      .select('permissions')
      .eq('id', profile.role)
      .maybeSingle();

    const perms: string[] = Array.isArray(roleRow?.permissions) ? roleRow.permissions : [];
    const isAdmin = profile.role === 'admin';
    if (!isAdmin && !perms.includes('manage_announcements')) {
      return jsonResponse(
        { error: 'Your role does not have permission to manage Announcements.' },
        403
      );
    }

    const body = await req.json().catch(() => ({}));
    const limit = Math.max(1, Math.min(25, Number(body?.limit ?? 10)));
    const requestedAutoPublish = Boolean(body?.autoPublish);
    const canPublish = isAdmin || perms.includes('publish_content');
    const statusUsed: 'draft' | 'published' =
      requestedAutoPublish && canPublish ? 'published' : 'draft';

    // Secrets stored strictly server-side (or optional one-time test input — never persisted)
    const pageId = String(body?.pageId ?? '').trim() || Deno.env.get('FB_PAGE_ID')?.trim() || '';
    const accessToken =
      String(body?.accessToken ?? '').trim() || Deno.env.get('FB_PAGE_ACCESS_TOKEN')?.trim() || '';

    if (!pageId || !accessToken) {
      return jsonResponse({
        needsSetup: true,
        message:
          'Meta Page ID and Page Access Token are not configured yet. Follow the 4-step guide below to add FB_PAGE_ID and FB_PAGE_ACCESS_TOKEN (or enter them once for an instant test sync).',
      });
    }

    const graphUrl = new URL(`https://graph.facebook.com/v22.0/${encodeURIComponent(pageId)}/posts`);
    graphUrl.searchParams.set(
      'fields',
      'id,message,story,created_time,full_picture,permalink_url,attachments{title,description,media}'
    );
    graphUrl.searchParams.set('limit', String(limit));
    graphUrl.searchParams.set('access_token', accessToken);

    const fbResp = await fetch(graphUrl.toString(), { headers: { Accept: 'application/json' } });
    const fbJson = await fbResp.json();
    if (!fbResp.ok || fbJson?.error) {
      return jsonResponse(
        {
          error:
            fbJson?.error?.message ||
            `Meta Graph API returned HTTP ${fbResp.status}. Verify the Page ID and Page Access Token.`,
        },
        400
      );
    }

    const posts: GraphPost[] = Array.isArray(fbJson?.data) ? fbJson.data : [];
    const { data: existingRows } = await admin.from('announcements').select('id');
    const existingIds = new Set((existingRows ?? []).map((r) => String(r.id)));

    let imported = 0;
    let skipped = 0;
    const toInsert: Record<string, unknown>[] = [];

    for (const post of posts) {
      if (!post.id) {
        skipped++;
        continue;
      }
      const detId = `fb-${post.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
      if (existingIds.has(detId)) {
        skipped++;
        continue;
      }

      const attachment = post.attachments?.data?.[0];
      const text = (post.message || attachment?.description || post.story || '').trim();
      const imageUrl = post.full_picture || attachment?.media?.image?.src || '';
      if (!text && !imageUrl) {
        skipped++;
        continue;
      }

      const titleText = attachment?.title?.trim() || extractHeadline(text);
      const bodyText = text || 'See the official post on the Municipal Tourism Office - Angat Facebook page.';
      const permalink = post.permalink_url || 'https://www.facebook.com/angat.tourism';

      const payload = {
        id: detId,
        slug: detId.toLowerCase(),
        title: { en: titleText, fil: titleText },
        body: { en: bodyText, fil: bodyText },
        tag: { en: 'Facebook Update', fil: 'Update sa Facebook' },
        eventDate: formatEventDate(post.created_time),
        ctaLabel: { en: 'View on Facebook', fil: 'Tingnan sa Facebook' },
        ctaUrl: permalink,
        ...(imageUrl ? { imageUrl } : {}),
        pinned: false,
        featured: false,
        source: 'facebook',
        facebookPostId: post.id,
        facebookPostUrl: permalink,
        status: statusUsed,
      };

      toInsert.push({
        id: detId,
        status: statusUsed,
        pinned: false,
        sort_order: -imported,
        payload,
      });
      imported++;
    }

    if (toInsert.length > 0) {
      const { error: upsertErr } = await admin
        .from('announcements')
        .upsert(toInsert, { onConflict: 'id' });
      if (upsertErr) return jsonResponse({ error: upsertErr.message }, 400);
    }

    return jsonResponse({
      ok: true,
      imported,
      skipped,
      totalFetched: posts.length,
      statusUsed,
    });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Unexpected sync error.' },
      500
    );
  }
});
