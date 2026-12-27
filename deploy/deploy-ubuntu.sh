#!/usr/bin/env bash
set -euo pipefail

# Idempotent production deploy/update script for Lakbay Angat on Ubuntu.
# Usage: ./deploy/deploy-ubuntu.sh [--with-tunnel]

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

ENV_FILE=".env.production"
COMPOSE_FILE="docker-compose.prod.yml"
PROFILE_ARGS=()

if [[ "${1:-}" == "--with-tunnel" ]]; then
  PROFILE_ARGS=(--profile tunnel)
fi

if [[ ! -f "$ENV_FILE" ]]; then
  bash deploy/generate-env.sh "$ENV_FILE"
fi

# shellcheck disable=SC1090
set -a
source "$ENV_FILE"
set +a

WEB_PORT="${LAKBAY_WEB_PORT:-8088}"
API_PORT="${LAKBAY_API_PORT:-8089}"

echo "1/5 Starting Postgres first..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d db

echo "    Waiting for Postgres healthcheck..."
for i in $(seq 1 30); do
  if docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T db pg_isready -U supabase_admin -h 127.0.0.1 >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

echo "2/5 Syncing internal DB role passwords..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T db \
  psql -v ON_ERROR_STOP=1 -U supabase_admin -d postgres \
  -v db_pass="$POSTGRES_PASSWORD" -f /opt/lakbay/init-roles.sql

echo "3/5 Starting auth, rest, and storage (initializes auth & storage schemas)..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d auth rest storage

echo "    Waiting for auth & storage healthchecks..."
for i in $(seq 1 30); do
  if docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T db \
    psql -U supabase_admin -d postgres -tAc "SELECT to_regclass('storage.buckets') IS NOT NULL AND to_regclass('auth.users') IS NOT NULL;" 2>/dev/null | grep -q "t"; then
    break
  fi
  sleep 2
done

echo "4/5 Applying SQL migrations..."
for mig in supabase/migrations/*.sql; do
  [[ -e "$mig" ]] || continue
  version="$(basename "$mig" .sql)"
  applied="$(docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T db \
    psql -U supabase_admin -d postgres -tAc \
    "SELECT 1 FROM supabase_migrations.schema_migrations WHERE version = '${version}'")"
  if [[ "$applied" == "1" ]]; then
    echo "    [skip] ${version} (already applied)"
  else
    echo "    [apply] ${version}"
    docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T db \
      psql -v ON_ERROR_STOP=1 -U supabase_admin -d postgres -f "/opt/lakbay/migrations/$(basename "$mig")"
    docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T db \
      psql -v ON_ERROR_STOP=1 -U supabase_admin -d postgres \
      -c "INSERT INTO supabase_migrations.schema_migrations (version) VALUES ('${version}') ON CONFLICT DO NOTHING;"
  fi
done

echo "5/5 Building & starting full Lakbay Angat stack..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" "${PROFILE_ARGS[@]}" up -d --build

echo "    Verifying local endpoints..."
for i in $(seq 1 20); do
  if curl -fsS "http://127.0.0.1:${WEB_PORT}/" >/dev/null 2>&1; then
    break
  fi
  sleep 2
done

# Ask PostgREST to reload schema cache so newly migrated tables are live immediately
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" kill -s SIGUSR1 rest >/dev/null 2>&1 || true
sleep 1

echo "Web (127.0.0.1:${WEB_PORT}): $(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${WEB_PORT}/")"
echo "API (127.0.0.1:${API_PORT}): $(curl -s -o /dev/null -w '%{http_code}' -H "apikey: ${ANON_KEY}" "http://127.0.0.1:${API_PORT}/rest/v1/site_settings?select=id")"
echo ""
echo "Done! Next step: import your data snapshot and route Cloudflare Tunnel:"
echo "  lakbay.angat.site     -> http://127.0.0.1:${WEB_PORT}"
echo "  lakbay-api.angat.site -> http://127.0.0.1:${API_PORT}"
