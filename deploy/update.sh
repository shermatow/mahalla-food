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

for attempt in 1 2 3 4 5; do
	if curl --fail --silent "http://127.0.0.1:${API_HEALTH_PORT}/api/health" >/dev/null; then
		echo "Health check passed on attempt ${attempt}."
		echo "Update completed."
		exit 0
	fi

	echo "Health check failed on attempt ${attempt}, retrying..."
	sleep 2
done

echo "Health check failed after retries."
exit 1
