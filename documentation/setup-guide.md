# Setup Guide

## Prerequisites

- PHP 8.2+ with extensions: `pdo_mysql`, `gd`, `mbstring`, `openssl`
- Composer 2.x
- Node.js 20+ and npm
- MySQL 8+
- (Optional) Mailpit/Mailhog for email testing

## 1. Clone and database

```sql
CREATE DATABASE task_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE task_management_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or import the provided dump:

```bash
mysql -u root -p task_management < documentation/database/task_management.sql
```

## 2. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
```

`APP_KEY` and `JWT_SECRET` are generated locally — they are intentionally empty in `.env.example` and must not be committed.

Edit `backend/.env`:

```env
DB_DATABASE=task_management
DB_USERNAME=root
DB_PASSWORD=your_password
QUEUE_CONNECTION=database
```

Run migrations and seed (skip if using SQL dump):

```bash
php artisan migrate --seed
php artisan storage:link
```

Start API and queue worker (two terminals):

```bash
php artisan serve --host=127.0.0.1 --port=8000
php artisan queue:work
```

Verify: http://127.0.0.1:8000/up

## 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open: http://127.0.0.1:3000

Default login after seed:

- Email: `admin@example.com`
- Password: `password`

## 4. Run tests

```bash
cd backend && php artisan test
cd ../frontend && npm run test
```

## 5. Production build (optional)

```bash
cd frontend && npm run build && npm run preview
cd backend && php artisan config:cache && php artisan route:cache
```

See [deployment guide](deployment.md) for hosting notes.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Login fails | Ensure backend running; check `frontend/.env` uses `NUXT_PUBLIC_API_BASE=/api` |
| Queue jobs not running | Run `php artisan queue:work` |
| 500 on logout | Restart `php artisan serve`; clear config cache |
| Upload fails | Check `storage/app` writable; GD extension enabled |
