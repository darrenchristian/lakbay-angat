# Deploying Lakbay Angat (`lakbay.angat.site`) on Ubuntu + Cloudflare Tunnel

This guide walks you through hosting **Lakbay Angat** (`https://lakbay.angat.site`) and its self-hosted Supabase backend (`https://lakbay-api.angat.site`) on your office Ubuntu server (**Tailscale IP `100.107.154.24`**) using **Cloudflare Tunnel**—with **zero** port-forwarding on your office router and **zero** conflicts with any existing apps on ports `80`, `443`, `3000`, `5432`, or `54321`.

---

## Architecture Overview

> [!IMPORTANT]
> **Safe Coexistence with LGU Angat eBOSS (Zero Downtime / Zero Conflicts)**
> Everything in this stack is 100% isolated from your existing eBOSS app:
> - **Separate Docker project, network & volumes:** `lakbay-angat-prod` / `lakbay-net` / `pgdata` + `storage-data`
> - **Separate folder & backups:** `/opt/lakbay-angat` and `/var/backups/lakbay-angat`
> - **Localhost-only ports:** `127.0.0.1:8088` & `127.0.0.1:8089` (easily changed in `.env.production` if eBOSS uses either)
> - **Existing Cloudflare Tunnel:** Simply **add** the 2 new Public Hostnames to your existing tunnel — do **not** run `--with-tunnel` or install a second `cloudflared` service.
> - **Quick pre-flight check on `100.107.154.24` before deploying:**
>   ```bash
>   ss -tlnp | grep -E ':(8088|8089)\b' || echo "Ports 8088 & 8089 are free"
>   free -h && df -h /
>   docker ps --format "table {{.Names}}\t{{.Ports}}"
>   ```
>   *(Lakbay Angat typically uses ~1–1.5 GB RAM and ~2–3 GB disk including Postgres, Storage, and bundled HLS video.)*

| Public Domain | Internal Ubuntu Address | Purpose |
|---|---|---|
| `https://lakbay.angat.site` | `http://127.0.0.1:8088` | Website + `/core` Staff CMS + HLS Video (Nginx) |
| `https://lakbay-api.angat.site` | `http://127.0.0.1:8089` | Supabase API Gateway (Auth, Database, Storage, Edge Functions) |
| *(internal only)* | Docker network `lakbay-net` | Postgres 17 (never exposed to LAN or Internet) |

---

## Part 1 — Deploy the Stack on Your Office Ubuntu Server (`100.107.154.24`)

### 1. Copy the project (and your local data snapshot) to Ubuntu
From **Windows PowerShell** on your development PC:

```powershell
# Replace <user> with your Ubuntu SSH username
ssh <user>@100.107.154.24 "sudo mkdir -p /opt/lakbay-angat && sudo chown -R `$USER:`$USER /opt/lakbay-angat"

# Export your latest local content & uploaded media (skip if already up to date)
node scripts/export-local-snapshot.ts

# Copy project files (excluding node_modules, dist, raw 758MB source video, and local .env)
tar --exclude="node_modules" --exclude="dist" --exclude="assets/video/*.mp4" --exclude=".env" --exclude=".git" -czf lakbay-deploy.tar.gz .
scp lakbay-deploy.tar.gz <user>@100.107.154.24:/opt/lakbay-angat/
Remove-Item lakbay-deploy.tar.gz
```

Now SSH into your Ubuntu server and extract:

```bash
ssh <user>@100.107.154.24
cd /opt/lakbay-angat
tar -xzf lakbay-deploy.tar.gz && rm lakbay-deploy.tar.gz
chmod +x deploy/*.sh
```

### 2. Verify Docker & Node are installed on Ubuntu
```bash
# Install Docker if not yet installed
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sh
  sudo usermod -aG docker "$USER"
  # Log out and back in once after installing Docker
fi

# Confirm ports 8088 and 8089 are free (if busy, change LAKBAY_WEB_PORT/API_PORT in .env.production)
ss -tlnp | grep -E ':(8088|8089)\b' || echo "Ports 8088 and 8089 are free!"
```

### 3. Generate unique secrets & launch the production stack
```bash
cd /opt/lakbay-angat
./deploy/deploy-ubuntu.sh
```
This automatically:
- Creates `.env.production` (`chmod 600`) with unique cryptographic `POSTGRES_PASSWORD`, `JWT_SECRET`, `ANON_KEY`, and `SERVICE_ROLE_KEY`.
- Starts Postgres 17, syncs internal role passwords, and applies all SQL migrations.
- Builds the React/Vite production site pointing at `https://lakbay-api.angat.site` and launches Nginx + Kong + Auth + REST + Storage + Edge Functions.

### 4. Restore your local edits, cutouts & uploaded media
```bash
cd /opt/lakbay-angat
set -a; source .env.production; set +a
# If Node 22+ is installed on Ubuntu:
node scripts/import-snapshot.ts
# (Or run inside a temporary node container without installing Node on the host:)
# docker run --rm --network host --env-file .env.production -v "$PWD:/app" -w /app node:22-alpine node scripts/import-snapshot.ts
```
All uploaded media URLs (`http://127.0.0.1:54321/...`) are automatically rewritten to `https://lakbay-api.angat.site/...`.

---

## Part 2 — Step-by-Step Cloudflare Guide (`lakbay.angat.site`)

Because `angat.site` is already in your Cloudflare account, you only need **Cloudflare Tunnel**—no router port forwarding, no Let's Encrypt certbot renewals, and automatic DDoS/HTTPS protection.

### Step 1: Open Cloudflare Zero Trust → Tunnels
1. Go to [https://dash.cloudflare.com](https://dash.cloudflare.com) and sign in.
2. In the left sidebar, click **Zero Trust** (or open [https://one.dash.cloudflare.com](https://one.dash.cloudflare.com)).
3. Navigate to **Networks → Tunnels**.

### Step 2: Use your existing Tunnel (or create a new one)
- **Option A — You already have a Tunnel running on `100.107.154.24` (Recommended):**
  1. Click the existing healthy tunnel name → click **Configure** → open the **Public Hostname** tab.
  2. Proceed directly to **Step 3**.

- **Option B — Create a new Tunnel for Lakbay Angat:**
  1. Click **Create a tunnel** → choose **Cloudflared** → name it `lakbay-angat` → click **Save tunnel**.
  2. Under **Choose your environment**, select **Debian / Ubuntu** → **64-bit**.
  3. Copy the install command shown by Cloudflare (`curl ... && sudo cloudflared service install <TOKEN>`) and run it on your Ubuntu server (`100.107.154.24`).
  4. Once the connector status turns green (**HEALTHY**), click **Next**.

### Step 3: Add the 2 Public Hostnames
Click **Add a public hostname** and create these two exact entries:

#### Hostname #1 — Main Website + `/core`
- **Subdomain:** `lakbay`
- **Domain:** `angat.site`
- **Path:** *(leave blank)*
- **Service Type:** `HTTP`
- **URL:** `127.0.0.1:8088`
- Click **Save hostname**.

#### Hostname #2 — Self-Hosted Supabase API
- **Subdomain:** `lakbay-api`
- **Domain:** `angat.site`
- **Path:** *(leave blank)*
- **Service Type:** `HTTP`
- **URL:** `127.0.0.1:8089`
- Click **Save hostname**.

> [!NOTE]
> Cloudflare automatically creates two proxied **`CNAME`** records (with the **Orange Cloud** enabled) in **angat.site → DNS → Records** pointing both `lakbay` and `lakbay-api` to `<tunnel-id>.cfargotunnel.com`. You do **not** need to add `A` records manually.

### Step 4: Verify SSL/TLS & Caching Settings
Go back to your main Cloudflare dashboard → select **`angat.site`**:

1. **SSL/TLS → Overview:**
   - Set encryption mode to **Full** (or **Full (Strict)**).
2. **SSL/TLS → Edge Certificates:**
   - Turn **Always Use HTTPS** → **ON**.
   - Turn **Automatic HTTPS Rewrites** → **ON**.
3. **Caching → Configuration:**
   - Keep **Caching Level** at **Standard** (our Nginx config automatically caches `.ts` video chunks, `/assets/*`, and `/images/*` for 1 year while keeping `/index.html`, `.m3u8`, and `/core` fresh).
4. **Optional Cache Rule (for even faster brochure QR scans):**
   - Go to **Caching → Cache Rules → Create rule**
   - Name: `Bypass Cache for Core CMS`
   - Field: `URI Path` · Operator: `starts with` · Value: `/core`
   - Cache eligibility: **Bypass cache** → **Deploy**.

### Step 5: Optional — Enable Gemini AI Translation or Facebook Sync
To enable Gemini AI Filipino translation (fallback free translation already works without a key) or Facebook Page Graph API auto-sync:
1. SSH into `100.107.154.24` and edit `/opt/lakbay-angat/.env.production`.
2. Fill in `GEMINI_API_KEY`, `FB_PAGE_ID`, and/or `FB_PAGE_ACCESS_TOKEN`.
3. Recreate only the `functions` container:
   ```bash
   cd /opt/lakbay-angat
   docker compose -f docker-compose.prod.yml --env-file .env.production up -d functions
   ```

---

## Part 3 — Enable Nightly Automatic Backups

Add one cron line on Ubuntu so Postgres + all uploaded photos/videos back up automatically every night at 2:30 AM (retaining 14 days):

```bash
(crontab -l 2>/dev/null; echo "30 2 * * * /opt/lakbay-angat/deploy/backup.sh >> /var/log/lakbay-backup.log 2>&1") | crontab -
# Run once now to verify it works:
/opt/lakbay-angat/deploy/backup.sh
```

---

## Part 4 — Post-Launch Verification Checklist

1. Open **`https://lakbay.angat.site`** on **mobile phone** (cellular data, not office Wi-Fi) — confirm fast load, crisp video playback, and clean layout.
2. Open **`https://lakbay.angat.site/core`** — sign in with your staff account.
3. **Immediately change default passwords** in `/core → Users & Roles` (and your own via **Change My Password**).
4. Test editing an announcement or uploading a short photo/video to verify `https://lakbay-api.angat.site/storage/v1/...` loads publicly.
5. Check container health anytime via SSH:
   ```bash
   docker compose -f /opt/lakbay-angat/docker-compose.prod.yml ps
   ```

---

## How to Push Future Website Updates

Whenever you make code changes on your development PC, copy the updated project over Tailscale and run one command on Ubuntu:

```bash
cd /opt/lakbay-angat
./deploy/deploy-ubuntu.sh
```
Your database (`pgdata`), uploaded media (`storage-data`), and `.env.production` secrets are preserved automatically across every update.
