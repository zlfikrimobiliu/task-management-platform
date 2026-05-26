# Task Management — Backend (Laravel)

PHP REST API for the technical assessment. Laravel uses the `app/` directory as application source code (equivalent to `src/` in the brief).

## Requirements

- PHP 8.2+
- Composer
- MySQL 8+
- GD extension (image thumbnails)

## Setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
```

Create MySQL database:

```sql
CREATE DATABASE task_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Update `.env` database credentials, then:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan queue:work
```

API base URL: `http://localhost:8000/api`

```bash
php artisan serve
```

## Demo login (after seed)

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | password | admin |
| alice@example.com | password | user |

## API endpoints

### Auth (JWT)
- `POST /api/auth/login`
- `POST /api/auth/logout` (auth)
- `GET /api/auth/me` (auth)

### Tasks (auth)
- `GET /api/tasks` — pagination, filter (`status`, `priority`, `search`, `assigned_user_id`), sort (`sort_by`, `sort_dir`)
- `GET /api/tasks/{id}`
- `POST /api/tasks`
- `PUT /api/tasks/{id}`
- `DELETE /api/tasks/{id}`
- `POST /api/tasks/bulk-status` — queue bulk status update (body: `task_ids`, `status`)
- `POST /api/tasks/export` — queue CSV/PDF export (body: `format`: `csv`|`pdf`)

### Attachments (auth)
- `GET /api/tasks/{id}/attachments`
- `POST /api/tasks/{id}/attachments` — multipart `file` (max 50MB; versioning on same filename)
- `POST /api/tasks/{id}/attachments/chunk` — chunked upload for large files
- `GET /api/attachments/{id}/download`
- `DELETE /api/attachments/{id}`

### Comments (auth)
- `GET /api/tasks/{id}/comments`
- `POST /api/tasks/{id}/comments`

### Real-time (SSE)
- `GET /api/stream/tasks?token={jwt}`

## Queue jobs

- `SendTaskAssignedEmail` — email when task assigned
- `BulkUpdateTaskStatus` — bulk status update
- `ProcessUploadedFile` — simulated virus scan
- `ExportTasksReport` — CSV/PDF export to `storage/app/exports`

Run worker: `php artisan queue:work`

## Database

- Migrations: `database/migrations/`
- SQL schema: `database/schema.sql`
- Seeder: 5 users, 15 tasks, 10 comments

## Tests

```bash
# Create test DB first
CREATE DATABASE task_management_test;

php artisan test
```

## Project layout

```
backend/
├── app/           # Controllers, Models, Jobs, Services
├── config/
├── database/      # migrations, seeders, schema.sql
├── routes/api.php
├── tests/
└── README.md
```
