#!/usr/bin/env bash
set -euo pipefail

# Generates cryptographically strong production secrets for self-hosted Lakbay Angat
# and writes .env.production (chmod 600). Safe to re-run: never overwrites existing file.

OUT_FILE="${1:-.env.production}"

if [[ -f "$OUT_FILE" ]]; then
  echo "[$OUT_FILE] already exists — keeping existing secrets."
  exit 0
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "ERROR: openssl is required. Install with: sudo apt install -y openssl" >&2
  exit 1
fi

b64url() {
  openssl base64 -A | tr '+/' '-_' | tr -d '='
}

make_jwt() {
  local role="$1"
  local secret="$2"
  local iat exp header payload unsigned sig
  iat=$(date +%s)
  # 10-year expiry for static API role tokens (standard self-hosted Supabase pattern)
  exp=$((iat + 315360000))
  header=$(printf '{"alg":"HS256","typ":"JWT"}' | b64url)
  payload=$(printf '{"role":"%s","iss":"supabase","iat":%d,"exp":%d}' "$role" "$iat" "$exp" | b64url)
  unsigned="${header}.${payload}"
  sig=$(printf '%s' "$unsigned" | openssl dgst -sha256 -hmac "$secret" -binary | b64url)
  printf '%s.%s' "$unsigned" "$sig"
}

PG_PASS=$(openssl rand -hex 24)
JWT_SEC=$(openssl rand -hex 32)
ANON_JWT=$(make_jwt "anon" "$JWT_SEC")
SVC_JWT=$(make_jwt "service_role" "$JWT_SEC")

cat > "$OUT_FILE" <<EOF
# Lakbay Angat — Production Environment (Auto-generated $(date -u +%Y-%m-%dT%H:%M:%SZ))
# KEEP THIS FILE SECRET. Never commit to Git.

PUBLIC_SITE_URL=https://lakbay.angat.site
PUBLIC_API_URL=https://lakbay-api.angat.site

# Isolated localhost ports (never conflicts with ports 80/443/3000/5432/54321)
LAKBAY_WEB_PORT=8088
LAKBAY_API_PORT=8089

POSTGRES_PASSWORD=${PG_PASS}
JWT_SECRET=${JWT_SEC}
ANON_KEY=${ANON_JWT}
SERVICE_ROLE_KEY=${SVC_JWT}

# Optional integrations
GEMINI_API_KEY=
FB_PAGE_ID=
FB_PAGE_ACCESS_TOKEN=

# Optional built-in tunnel token (only used with --profile tunnel)
CLOUDFLARE_TUNNEL_TOKEN=
EOF

chmod 600 "$OUT_FILE"
echo "Generated secure production secrets in ${OUT_FILE} (mode 600)."
