# Architecture Decisions

## Overview

Monorepo task management platform:

- **Backend:** Laravel 12 REST API + JWT + MySQL + queue workers
- **Frontend:** Nuxt 4 (Vue 3) SPA with dev proxy to API

```
Browser → Nuxt (127.0.0.1:3000) → /api/* proxy → Laravel (127.0.0.1:8000)
```

## Folder structure vs assessment brief

The brief lists `backend/src/`. Laravel convention uses `backend/app/` for application code (controllers, models, services). This is documented here intentionally — functionally equivalent to `src/`.

## Authentication

- **JWT** via `tymon/jwt-auth` on guard `api`
- Token returned on login; frontend stores in HTTP-only-safe cookie `auth_token` (client-readable for `Authorization` header)
- Protected routes use `auth:api` middleware
- SSE stream authenticates via `?token=` query parameter (EventSource cannot set headers)

## Database

- **MySQL** relational schema: `users`, `tasks`, `task_attachments`, `task_comments`
- Foreign keys with cascade/null-on-delete as appropriate
- Indexes on filter/sort columns (`status`, `priority`, `due_date`, `assigned_user_id`)

## Real-time updates

- **Server-Sent Events (SSE)** at `GET /api/stream/tasks`
- Events pushed to cache (`RealtimeService`) on task/comment mutations
- Assessment allows WebSocket or SSE; SSE chosen for simpler PHP deployment

## File storage

- Files on `local` disk under `storage/app/attachments/{task_id}/`
- Not publicly web-accessible; download via authenticated `GET /api/attachments/{id}/download`
- **Thumbnails** generated in queue job for images
- **Virus scan** simulated in `ProcessUploadedFile` job (EICAR string check)
- **Versioning:** re-uploading same `file_name` on a task increments `version` and links `replaces_attachment_id`
- **Chunked upload:** `POST /api/tasks/{id}/attachments/chunk` for files assembled from parts (>50MB total)

## Background jobs

| Job | Trigger |
|-----|---------|
| `SendTaskAssignedEmail` | Task created/updated with assignee |
| `BulkUpdateTaskStatus` | `POST /api/tasks/bulk-status` |
| `ExportTasksReport` | `POST /api/tasks/export` |
| `ProcessUploadedFile` | After attachment stored |

Queue driver: `database` (see `.env`). Run `php artisan queue:work`.

## API design

- JSON responses with `{ data }` wrapper for resources
- Paginated lists: `{ data, meta }`
- Validation via Form Request classes
- HTTP status codes: 201 create, 202 accepted (queued), 204 delete, 401/422 errors

## Frontend

- Nuxt `src/` layout per brief
- Composables: `useApi`, `useAuth`, `useTasks`, `useAttachments`, `useComments`, `useRealtime`
- Route middleware: `auth`, `guest`
- Dev proxy: `/api` → Laravel (avoids CORS during development)

## Security notes

- Mass assignment guarded via `$fillable`
- File MIME whitelist and size limits
- Passwords hashed with Laravel defaults
- CORS enabled for API routes
