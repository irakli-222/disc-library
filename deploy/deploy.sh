#!/bin/bash
# Deploy the current working tree to the VPS and rebuild there.
#   SITE_ADDRESS=my-discs.duckdns.org DEPLOY_HOST=root@<ip> bash deploy/deploy.sh [shared|own]
# shared = heating-catalog's server (default), own = a separate server.
# The first run creates the server's .env with random secrets; later runs keep it,
# updating only the address when SITE_ADDRESS is given.
set -euo pipefail

MODE="${1:-shared}"
case "$MODE" in shared|own) ;; *) echo "usage: deploy.sh [shared|own]"; exit 1 ;; esac
HOST="${DEPLOY_HOST:?set DEPLOY_HOST, e.g. root@1.2.3.4}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/heating_deploy}"
SITE="${SITE_ADDRESS:-}"
[[ "$SITE" =~ ^[A-Za-z0-9.-]*$ ]] || { echo "SITE_ADDRESS must be a bare domain name"; exit 1; }
DIR=/opt/disc-library/app
SSH=(ssh -i "$KEY" -o IdentitiesOnly=yes -o BatchMode=yes "$HOST")

cd "$(dirname "$0")/.."

echo "[deploy] uploading sources to $HOST:$DIR"
git ls-files -z -co --exclude-standard | tar --null -T - -czf - | "${SSH[@]}" "
  set -e
  command -v rsync >/dev/null || { apt-get update -qq && apt-get install -y -qq rsync >/dev/null; }
  rm -rf $DIR.new && mkdir -p $DIR.new $DIR
  tar -xzf - -C $DIR.new
  rsync -a --delete --exclude /.env $DIR.new/ $DIR/
  rm -rf $DIR.new
"

echo "[deploy] building and starting containers ($MODE)"
"${SSH[@]}" "
  set -e
  cd $DIR
  if [ ! -f .env ]; then
    [ -n '$SITE' ] || { echo 'First deploy: set SITE_ADDRESS'; exit 1; }
    umask 077
    printf 'POSTGRES_USER=payload\nPOSTGRES_DB=disc_library\nPOSTGRES_PASSWORD=%s\nPAYLOAD_SECRET=%s\n' \
      \$(openssl rand -hex 24) \$(openssl rand -hex 32) > .env
  fi
  if [ -n '$SITE' ]; then
    sed -i '/^SITE_ADDRESS=/d;/^NEXT_PUBLIC_SERVER_URL=/d' .env
    printf 'SITE_ADDRESS=%s\nNEXT_PUBLIC_SERVER_URL=https://%s\n' '$SITE' '$SITE' >> .env
  fi
  docker compose -f docker-compose.prod.yml -f docker-compose.$MODE.yml up -d --build --remove-orphans
  docker compose -f docker-compose.prod.yml -f docker-compose.$MODE.yml ps
"
echo "[deploy] done"
