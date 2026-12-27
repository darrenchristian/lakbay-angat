import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const OUT_DIR = path.resolve(process.cwd(), 'deploy/snapshot');
const MEDIA_DIR = path.join(OUT_DIR, 'media');
const BUCKET = 'lakbay-media';

const TABLES = [
  'staff_roles',
  'staff_profiles',
  'site_settings',
  'municipal_officials',
  'destinations',
  'announcements',
  'local_products',
  'featured_banners',
  'featured_videos',
  'featured_images',
] as const;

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
  const raw = execSync('npx supabase status -o env', {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const env = parseEnvLines(raw);
  const url = env.API_URL || '';
  const serviceKey = env.SERVICE_ROLE_KEY || env.SECRET_KEY || '';
  if (!url || !serviceKey) {
    throw new Error('Could not read local Supabase API_URL / SERVICE_ROLE_KEY.');
  }
  return { url, serviceKey };
}

async function listAllBucketFiles(
  supabase: ReturnType<typeof createClient>,
  prefix = ''
): Promise<string[]> {
  const results: string[] = [];
  const { data, error } = await supabase.storage.from(BUCKET).list(prefix, { limit: 1000 });
  if (error || !data) return results;

  for (const entry of data) {
    const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    // Folders in Supabase Storage have metadata === null and id === null
    if (!entry.id) {
      const nested = await listAllBucketFiles(supabase, relPath);
      results.push(...nested);
    } else {
      results.push(relPath);
    }
  }
  return results;
}

async function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(MEDIA_DIR, { recursive: true });

  const { url, serviceKey } = getLocalSupabaseEnv();
  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const dump: Record<string, unknown[]> = {};
  const counts: Record<string, number> = {};

  for (const table of TABLES) {
    const { data, error } = await supabase.from(table).select('*');
    if (error) throw new Error(`Failed exporting ${table}: ${error.message}`);
    dump[table] = data ?? [];
    counts[table] = dump[table].length;
  }

  fs.writeFileSync(
    path.join(OUT_DIR, 'database.json'),
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        sourceUrl: url,
        bucket: BUCKET,
        counts,
        tables: dump,
      },
      null,
      2
    )
  );

  // Download all uploaded files from lakbay-media
  const mediaPaths = await listAllBucketFiles(supabase);
  const downloaded: string[] = [];
  for (const relPath of mediaPaths) {
    const { data, error } = await supabase.storage.from(BUCKET).download(relPath);
    if (error || !data) {
      console.warn(`Warning: skipped media file ${relPath}: ${error?.message ?? 'empty'}`);
      continue;
    }
    const targetFile = path.join(MEDIA_DIR, relPath);
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.writeFileSync(targetFile, Buffer.from(await data.arrayBuffer()));
    downloaded.push(relPath);
  }

  fs.writeFileSync(
    path.join(OUT_DIR, 'media-manifest.json'),
    JSON.stringify(downloaded, null, 2)
  );

  console.log('Snapshot exported cleanly to deploy/snapshot/:');
  console.log('  Tables:', counts);
  console.log(`  Media files downloaded: ${downloaded.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
