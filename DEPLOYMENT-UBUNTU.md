# Ubuntu server deployment

Bu loyiha Ubuntu serverga PM2 + nginx bilan joylash uchun tayyorlandi. Telegram mini app uchun production da `MINIAPP_URL` albatta `https://` bo'lishi kerak.

## 1. Serverga kerakli paketlarni o'rnating

Eng tez yo'l:

```bash
git clone https://github.com/shermatow/mahalla-food.git
cd mahalla-food
chmod +x deploy/setup-ubuntu.sh deploy/update.sh
DOMAIN=menu.sizningdomeningiz.uz bash deploy/setup-ubuntu.sh
```

SSL ni ham avtomatik yoqish uchun:

```bash
DOMAIN=menu.sizningdomeningiz.uz EMAIL=you@example.com ENABLE_SSL=true bash deploy/setup-ubuntu.sh
```

Quyida shu script ichida bajariladigan qo'lda qadamlari keltirilgan.

```bash
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx curl git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

## 2. Loyihani serverga joylang

```bash
sudo mkdir -p /var/www/mahallafood
sudo chown -R $USER:$USER /var/www/mahallafood
git clone <YOUR_REPOSITORY_URL> /var/www/mahallafood
cd /var/www/mahallafood
npm install
cp .env.example .env
```

`.env` ichini to'ldiring:

```env
NODE_ENV=production
BOT_TOKEN=telegram_bot_token
MINIAPP_URL=https://menu.sizningdomeningiz.uz
ORDER_CHAT_ID=-100xxxxxxxxxx
ADMIN_CHAT_IDS=123456789,-100xxxxxxxxxx
API_PORT=3001
FRONTEND_ORIGIN=https://menu.sizningdomeningiz.uz
```

## 3. PM2 config ni to'g'rilang

`ecosystem.config.cjs` ichida:

- `cwd` ni `/var/www/mahallafood` holida qoldiring
- PM2 `.env` faylni `node_args: '--env-file=.env'` orqali o'qiydi
- Asosiy qiymatlar `.env` ichida boshqariladi

## 4. Frontend build qiling

```bash
cd /var/www/mahallafood
npm run build
```

## 5. API va botni PM2 bilan ishga tushiring

```bash
cd /var/www/mahallafood
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Tekshirish:

```bash
pm2 status
pm2 logs mahallafood-api
pm2 logs mahallafood-bot
curl http://127.0.0.1:3001/api/health
```

## 6. Domenni nginx ga ulang

`deploy/nginx/mahallafood.conf` ni domeningizga moslang:

- `menu.example.com` o'rniga o'z domeningizni yozing

So'ng:

```bash
sudo cp deploy/nginx/mahallafood.conf /etc/nginx/sites-available/mahallafood
sudo ln -s /etc/nginx/sites-available/mahallafood /etc/nginx/sites-enabled/mahallafood
sudo nginx -t
sudo systemctl reload nginx
```

## 7. HTTPS yoqing

DNS da domeningiz server IP manziliga qaragan bo'lishi kerak. Keyin:

```bash
sudo certbot --nginx -d menu.sizningdomeningiz.uz
```

Natijada:

- frontend `https://menu.sizningdomeningiz.uz`
- API `https://menu.sizningdomeningiz.uz/api`
- Telegram bot mini app URL ham shu domen bo'ladi

## 8. Telegram BotFather da Web App URL ni yangilang

BotFather ichida mini app tugmasi ishlatadigan bot uchun yangi `https://` domeningizni kiriting.

## 9. Update qilish tartibi

Tez update:

```bash
cd /var/www/mahallafood
bash deploy/update.sh
```

Qo'lda update:

```bash
cd /var/www/mahallafood
git pull
npm install
npm run build
pm2 restart mahallafood-api
pm2 restart mahallafood-bot
```

## Muhim eslatmalar

- `data/` papkasidagi `catalog.json`, `orders.json`, `bot-users.json` serverda saqlanadi.
- Production da `localtunnel` ishlatilmaydi. U faqat local development uchun qoladi.
- Agar serverda firewall bo'lsa, `80` va `443` portlar ochiq bo'lishi kerak.