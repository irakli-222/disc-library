#!/bin/bash
# Runs ON THE SERVER from cron: nightly database dump, keeps 14 days.
set -euo pipefail
OUT=/opt/disc-library/backups
FILE="$OUT/db_$(date +%F_%H%M).dump"
mkdir -p "$OUT"
docker exec disc-library-prod-discs-db-1 sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc --no-owner --no-acl' > "$FILE"
find "$OUT" -type f -mtime +14 -delete
echo "$(date '+%F %T') backup ok: $FILE"
