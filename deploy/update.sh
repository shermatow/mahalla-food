#!/usr/bin/env bash

set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/mahallafood}"

cd "$APP_DIR"
git pull --ff-only
npm install
npm run build
pm2 restart mahallafood-api
pm2 restart mahallafood-bot
pm2 save
curl --fail http://127.0.0.1:3001/api/health

echo "Update completed."
