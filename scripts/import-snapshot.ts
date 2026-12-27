import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

/**
 * Restores a portable deploy/snapshot/ into a self-hosted production Supabase instance.
 * Automatically rewrites local 127.0.0.1:54321 media URLs to the production PUBLIC_API_URL.
 *
 * Usage on Ubuntu (after copying deploy/snapshot/ and running ./deploy/deploy-ubuntu.sh):
 *   set -a; source .env.production; set +a
 *   node scripts/import-snapshot.ts
 */

const SNAPSHOT_DIR = path.resolve(process.cwd(), 'deploy/snapshot');
const MEDIA_DIR = path.join(SNAPSHOT_DIR, 'media');
const BUCKET = 'lakbay-media';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
};

function rewriteUrls<T>(value: T, oldBase: string, newBase: string): T {
  const cleanOld = oldBase.replace(/\/+$/, '');
  const cleanNew = newBase.replace(/\/+$/, '');
  if (!cleanOld || !cleanNew || cleanOld === cleanNew) return value;
  return JSON.parse(JSON.stringify(value).split(cleanOld).join(cleanNew)) as T;
}

async function main() {
  const targetUrl =
    process.env.TARGET_SUPABASE_URL?.trim() ||
    process.env.PUBLIC_API_URL?.trim() ||
    `http://127.0.0.1:${process.env.LAKBAY_API_PORT || '8089'}`;
  const publicUrlBase = (process.env.PUBLIC_API_URL || targetUrl).replace(/\/+$/, '');
  const serviceKey = process.env.SERVICE_ROLE_KEY?.trim() || '';

  if (!serviceKey) {
    throw new Error('SERVICE_ROLE_KEY is required. Run: set -a; source .env.production; set +a');
  }

  const dbPath = path.join(SNAPSHOT_DIR, 'database.json');
  if (!fs.existsSync(dbPath)) {
    throw new Error(`Snapshot file not found: ${dbPath}`);
  }

  const snapshot = JSON.parse(fs.readFileSync(dbPath, 'utf8')) as {
    sourceUrl: string;
    tables: Record<string, Array<Record<string, unknown>>>;
  };

  const supabase = createClient(targetUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Ensure public bucket exists
  await supabase.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: 52428800,
  });

  // 2. Upload all media files
  const manifestPath = path.join(SNAPSHOT_DIR, 'media-manifest.json');
  const mediaFiles: string[] = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : [];

  let uploadedCount = 0;
  for (const relPath of mediaFiles) {
    const fullPath = path.join(MEDIA_DIR, relPath);
    if (!fs.existsSync(fullPath)) continue;
    const ext = path.extname(relPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] ?? 'application/octet-stream';
    const fileBuf = fs.readFileSync(fullPath);

    const { error } = await supabase.storage.from(BUCKET).upload(relPath, fileBuf, {
      upsert: true,
      contentType,
    });
    if (error) {
      console.warn(`Warning: failed uploading ${relPath}: ${error.message}`);
    } else {
      uploadedCount += 1;
    }
  }
  console.log(`Uploaded ${uploadedCount}/${mediaFiles.length} media files to ${BUCKET}.`);

  // 3. Upsert roles first (foreign key dependency for staff_profiles)
  const roles = snapshot.tables.staff_roles ?? [];
  if (roles.length > 0) {
    const { error } = await supabase.from('staff_roles').upsert(roles, { onConflict: 'id' });
    if (error) throw new Error(`staff_roles upsert failed: ${error.message}`);
    console.log(`Restored staff_roles: ${roles.length}`);
  }

  // 4. Create initial staff accounts cleanly if not already present (prompts immediate password change after launch)
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD?.trim() || 'angat-admin-2026';
  const editorPassword = process.env.INITIAL_EDITOR_PASSWORD?.trim() || 'angat-editor-2026';
  const { data: existingUsers } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
  const existingByEmail = new Map(
    (existingUsers?.users ?? []).map((u) => [(u.email ?? '').toLowerCase(), u.id])
  );

  for (const profile of snapshot.tables.staff_profiles ?? []) {
    const email = String(profile.email ?? '').trim();
    const fullName = String(profile.full_name ?? 'Tourism Staff');
    const role = String(profile.role ?? 'editor');
    if (!email) continue;

    let userId = existingByEmail.get(email.toLowerCase());
    if (!userId) {
      const pw = role === 'admin' ? adminPassword : editorPassword;
      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email,
        password: pw,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
      if (createErr || !created.user) {
        console.warn(`Warning: could not create auth user ${email}: ${createErr?.message}`);
        continue;
      }
      userId = created.user.id;
      console.log(`Created Auth account: ${email} (${role})`);
    } else {
      console.log(`Verified Auth account: ${email} (${role})`);
    }

    const { error: profErr } = await supabase.from('staff_profiles').upsert(
      { user_id: userId, email, full_name: fullName, role },
      { onConflict: 'user_id' }
    );
    if (profErr) console.warn(`Warning: staff_profiles upsert for ${email}: ${profErr.message}`);
  }

  // 5. Restore all CMS tables with automatic URL rewriting (127.0.0.1:54321 -> https://api.lakbay.angat.site)
  const contentTables = [
    'site_settings',
    'municipal_officials',
    'destinations',
    'announcements',
    'local_products',
    'featured_banners',
    'featured_videos',
    'featured_images',
  ] as const;

  for (const table of contentTables) {
    const rows = snapshot.tables[table] ?? [];
    if (rows.length === 0) continue;
    const rewritten = rewriteUrls(rows, snapshot.sourceUrl, publicUrlBase);
    const { error } = await supabase.from(table).upsert(rewritten, { onConflict: 'id' });
    if (error) throw new Error(`${table} upsert failed: ${error.message}`);
    console.log(`Restored ${table}: ${rows.length} row(s)`);
  }

  console.log('\nSnapshot import complete! Remember to change temporary staff passwords in /core -> Users & Roles.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
