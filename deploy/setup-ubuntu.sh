#!/usr/bin/env bash

set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/mahallafood}"
REPO_URL="${REPO_URL:-https://github.com/shermatow/mahalla-food.git}"
DOMAIN="${DOMAIN:-}"
EMAIL="${EMAIL:-}"
ENABLE_SSL="${ENABLE_SSL:-false}"

if [[ -z "$DOMAIN" ]]; then
  echo "DOMAIN environment variable is required."
  echo "Example: DOMAIN=menu.example.com bash deploy/setup-ubuntu.sh"
  exit 1
fi

echo "[1/8] Installing system packages"
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx curl git

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt install -y nodejs
fi

if ! command -v pm2 >/dev/null 2>&1; then
  sudo npm install -g pm2
fi

echo "[2/8] Preparing application directory"
sudo mkdir -p "$APP_DIR"
sudo chown -R "$USER":"$USER" "$APP_DIR"

if [[ ! -d "$APP_DIR/.git" ]]; then
  rm -rf "$APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
else
  git -C "$APP_DIR" pull --ff-only
fi

echo "[3/8] Installing project dependencies"
cd "$APP_DIR"
npm install

echo "[4/8] Preparing environment file"
if [[ ! -f .env ]]; then
  cp .env.example .env
fi

python3 - <<'PY'
from pathlib import Path
import os

env_path = Path('.env')
text = env_path.read_text(encoding='utf-8')
domain = os.environ['DOMAIN']
text = text.replace('https://menu.example.com', f'https://{domain}')
env_path.write_text(text, encoding='utf-8')
PY

echo "[5/8] Building frontend"
npm run build

echo "[6/8] Configuring nginx"
sed "s/menu.example.com/$DOMAIN/g" deploy/nginx/mahallafood.conf | sudo tee /etc/nginx/sites-available/mahallafood >/dev/null
if [[ ! -L /etc/nginx/sites-enabled/mahallafood ]]; then
  sudo ln -s /etc/nginx/sites-available/mahallafood /etc/nginx/sites-enabled/mahallafood
fi
sudo nginx -t
sudo systemctl reload nginx

echo "[7/8] Starting application with PM2"
if pm2 describe mahallafood-api >/dev/null 2>&1; then
  pm2 restart mahallafood-api
else
  pm2 start ecosystem.config.cjs --only mahallafood-api
fi

if pm2 describe mahallafood-bot >/dev/null 2>&1; then
  pm2 restart mahallafood-bot
else
  pm2 start ecosystem.config.cjs --only mahallafood-bot
fi

pm2 save

echo "[8/8] Final checks"
curl --fail http://127.0.0.1:3001/api/health

if [[ "$ENABLE_SSL" == "true" ]]; then
  if [[ -z "$EMAIL" ]]; then
    echo "EMAIL environment variable is required when ENABLE_SSL=true"
    exit 1
  fi

  sudo certbot --nginx --non-interactive --agree-tos -m "$EMAIL" -d "$DOMAIN"
fi

echo "Deployment completed."
echo "Now update BOT_TOKEN, ORDER_CHAT_ID, ADMIN_CHAT_IDS in $APP_DIR/.env if they are still empty."
