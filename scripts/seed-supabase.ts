import { execSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
import { createServer } from 'vite';

interface StaffSeed {
  email: string;
  password: string;
  fullName: string;
  role: 'admin' | 'editor';
}

const STAFF_SEEDS: StaffSeed[] = [
  {
    email: 'admin@angat.gov.ph',
    password: 'angat-admin-2026',
    fullName: 'Tourism Administrator',
    role: 'admin',
  },
  {
    email: 'editor@angat.gov.ph',
    password: 'angat-editor-2026',
    fullName: 'Tourism Content Editor',
    role: 'editor',
  },
];

function parseEnvLines(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function getLocalSupabaseEnv(): { url: string; serviceKey: string } {
  const statusOutput = execSync('npx supabase status -o env', {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const env = parseEnvLines(statusOutput);
  const url = env.API_URL || env.SUPABASE_URL || '';
  const serviceKey = env.SERVICE_ROLE_KEY || env.SECRET_KEY || '';

  if (!url || !serviceKey) {
    throw new Error(
      `Could not read API_URL / SERVICE_ROLE_KEY (or SECRET_KEY) from supabase status. Found keys: ${Object.keys(env).join(', ')}`
    );
  }
  return { url, serviceKey };
}

async function seedAuthUsers(
  supabase: ReturnType<typeof createClient>
): Promise<void> {
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listErr) throw listErr;

  const existingByEmail = new Map(
    (listData.users ?? []).map((u) => [(u.email ?? '').toLowerCase(), u])
  );

  for (const staff of STAFF_SEEDS) {
    const emailKey = staff.email.toLowerCase();
    let userId = existingByEmail.get(emailKey)?.id;

    if (!userId) {
      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email: staff.email,
        password: staff.password,
        email_confirm: true,
        user_metadata: { full_name: staff.fullName },
      });
      if (createErr || !created.user) {
        throw createErr ?? new Error(`Failed creating auth user ${staff.email}`);
      }
      userId = created.user.id;
      console.log(`Created Auth user: ${staff.email} (${staff.role})`);
    } else {
      const { error: updateErr } = await supabase.auth.admin.updateUserById(userId, {
        password: staff.password,
        email_confirm: true,
      });
      if (updateErr) throw updateErr;
      console.log(`Verified Auth user: ${staff.email} (${staff.role})`);
    }

    const { error: profErr } = await supabase.from('staff_profiles').upsert(
      {
        user_id: userId,
        email: staff.email,
        full_name: staff.fullName,
        role: staff.role,
      },
      { onConflict: 'user_id' }
    );
    if (profErr) throw profErr;
  }
}

async function main() {
  const { url, serviceKey } = getLocalSupabaseEnv();
  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Load canonical TypeScript seed data directly through Vite SSR so @/ aliases match app 1:1
  const viteServer = await createServer({
    logLevel: 'error',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const mod = await viteServer.ssrLoadModule('/src/data/defaultSiteSettings.ts');
    const state = mod.createDefaultCmsState();

    const roleRows = state.roles.map((r: Record<string, unknown>) => ({
      id: r.id,
      name: r.name,
      description: r.description ?? '',
      permissions: r.permissions ?? [],
      is_system: Boolean(r.isSystem),
    }));
    const { error: rolesErr } = await supabase
      .from('staff_roles')
      .upsert(roleRows, { onConflict: 'id' });
    if (rolesErr) throw rolesErr;

    await seedAuthUsers(supabase);

    const { error: settingsErr } = await supabase
      .from('site_settings')
      .upsert({ id: 'default', payload: state.settings }, { onConflict: 'id' });
    if (settingsErr) throw settingsErr;

    const officialRows = state.officials.map((o: Record<string, unknown>, idx: number) => ({
      id: o.id,
      sort_order: idx,
      payload: o,
    }));
    const { error: offErr } = await supabase
      .from('municipal_officials')
      .upsert(officialRows, { onConflict: 'id' });
    if (offErr) throw offErr;

    const destRows = state.destinations.map((d: Record<string, unknown>, idx: number) => ({
      id: d.id,
      slug: d.slug,
      category_slug: d.categorySlug,
      status: d.status ?? 'published',
      sort_order: idx,
      payload: d,
    }));
    const { error: destErr } = await supabase
      .from('destinations')
      .upsert(destRows, { onConflict: 'id' });
    if (destErr) throw destErr;

    const annRows = state.announcements.map((a: Record<string, unknown>, idx: number) => ({
      id: a.id,
      status: a.status ?? 'published',
      pinned: Boolean(a.pinned),
      sort_order: idx,
      payload: a,
    }));
    const { error: annErr } = await supabase
      .from('announcements')
      .upsert(annRows, { onConflict: 'id' });
    if (annErr) throw annErr;

    const prodRows = state.products.map((p: Record<string, unknown>, idx: number) => ({
      id: p.id,
      status: p.status ?? 'published',
      sort_order: idx,
      payload: p,
    }));
    const { error: prodErr } = await supabase
      .from('local_products')
      .upsert(prodRows, { onConflict: 'id' });
    if (prodErr) throw prodErr;

    const bannerRows = state.banners.map((b: Record<string, unknown>, idx: number) => ({
      id: b.id,
      status: b.status ?? 'published',
      sort_order: idx,
      payload: b,
    }));
    const { error: bannerErr } = await supabase
      .from('featured_banners')
      .upsert(bannerRows, { onConflict: 'id' });
    if (bannerErr) throw bannerErr;

    const videoRows = state.videos.map((v: Record<string, unknown>, idx: number) => ({
      id: v.id,
      status: v.status ?? 'published',
      sort_order: idx,
      payload: v,
    }));
    const { error: videoErr } = await supabase
      .from('featured_videos')
      .upsert(videoRows, { onConflict: 'id' });
    if (videoErr) throw videoErr;

    const imageRows = state.images.map((i: Record<string, unknown>, idx: number) => ({
      id: i.id,
      status: i.status ?? 'published',
      sort_order: idx,
      payload: i,
    }));
    const { error: imgErr } = await supabase
      .from('featured_images')
      .upsert(imageRows, { onConflict: 'id' });
    if (imgErr) throw imgErr;

    console.log(
      `Seeded local Supabase cleanly: settings=1, officials=${officialRows.length}, destinations=${destRows.length}, announcements=${annRows.length}, products=${prodRows.length}, banners=${bannerRows.length}, videos=${videoRows.length}, images=${imageRows.length}, staff=${STAFF_SEEDS.length}`
    );
  } finally {
    await viteServer.close();
  }
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
