# Deployment Guide

## Backend (Laravel)

1. Set server document root to `backend/public`
2. Configure `.env` for production:
   - `APP_ENV=production`, `APP_DEBUG=false`
   - MySQL credentials
   - `JWT_SECRET` from `php artisan jwt:secret`
   - `QUEUE_CONNECTION=database` or `redis`
3. Run:

```bash
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan storage:link
```

4. Configure supervisor for queue worker:

```ini
[program:task-queue]
command=php /path/to/backend/artisan queue:work --sleep=3 --tries=3
autostart=true
autorestart=true
```

5. Ensure `storage/` and `bootstrap/cache/` are writable

## Frontend (Nuxt)

1. Set production API URL in environment:

```env
NUXT_PUBLIC_API_BASE=https://api.yourdomain.com/api
NUXT_PUBLIC_SSE_URL=https://api.yourdomain.com/api/stream/tasks
```

2. Build and deploy static/Node output:

```bash
npm run build
node .output/server/index.mjs
```

Or host on Vercel/Netlify with env vars pointing to your API.

## CORS

Update `backend/config/cors.php` `allowed_origins` to your frontend domain (replace `*` in production).

## SSL

Terminate HTTPS at reverse proxy (Nginx/Caddy). Example Nginx location:

```nginx
location / {
    proxy_pass http://127.0.0.1:8000;
}
```

## Database backup

```bash
mysqldump -u root -p task_management > backup.sql
```
