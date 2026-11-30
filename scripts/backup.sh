#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")/.."
umask 077
mkdir -p backups
backup="backups/yonk-jaya-$(date -u +%Y%m%dT%H%M%SZ).dump"
docker compose --env-file .env.production -f compose.production.yml exec -T db pg_dump -U yonk_jaya -d yonk_jaya -Fc > "$backup"
test -s "$backup"
echo "Backup created: $backup"
