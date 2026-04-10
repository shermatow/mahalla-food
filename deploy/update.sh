#!/usr/bin/env bash

set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/mahallafood}"

cd "$APP_DIR"

if [ -f .env ]; then
	set -a
	# shellcheck disable=SC1091
	. ./.env
	set +a
fi

API_HEALTH_PORT="${API_PORT:-3001}"

git pull --ff-only
npm install
npm run build
pm2 restart mahallafood-api
pm2 restart mahallafood-bot
pm2 save
curl --fail "http://127.0.0.1:${API_HEALTH_PORT}/api/health"

echo "Update completed."
