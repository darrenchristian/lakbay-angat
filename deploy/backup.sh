#!/usr/bin/env bash
set -euo pipefail

# Nightly backup script for self-hosted Lakbay Angat (Postgres + uploaded media).
# Recommended crontab (runs daily at 2:30 AM):
#   30 2 * * * /opt/lakbay-angat/deploy/backup.sh >> /var/log/lakbay-backup.log 2>&1

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${LAKBAY_BACKUP_DIR:-/var/backups/lakbay-angat}"
RETENTION_DAYS="${LAKBAY_BACKUP_RETENTION_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"

mkdir -p "$BACKUP_DIR"

echo "[${STAMP}] Starting Lakbay Angat backup..."

# 1. Compressed Postgres dump (includes Auth users, CMS content, analytics, roles)
docker compose -f "${ROOT_DIR}/docker-compose.prod.yml" --env-file "${ROOT_DIR}/.env.production" \
  exec -T db pg_dump -U supabase_admin -d postgres --no-owner --no-privileges \
  | gzip -9 > "${BACKUP_DIR}/db-${STAMP}.sql.gz"

# 2. Uploaded media storage volume archive
VOLUME_NAME="lakbay-angat-prod_storage-data"
if docker volume inspect "$VOLUME_NAME" >/dev/null 2>&1; then
  docker run --rm \
    -v "${VOLUME_NAME}:/data:ro" \
    -v "${BACKUP_DIR}:/backup" \
    alpine:3.20 tar czf "/backup/storage-${STAMP}.tar.gz" -C /data .
fi

# 3. Prune backups older than retention window
find "$BACKUP_DIR" -type f -name 'db-*.sql.gz' -mtime "+${RETENTION_DAYS}" -delete
find "$BACKUP_DIR" -type f -name 'storage-*.tar.gz' -mtime "+${RETENTION_DAYS}" -delete

echo "[${STAMP}] Backup complete:"
ls -lh "${BACKUP_DIR}"/*"${STAMP}"* 2>/dev/null || true
