# Database Schema Documentation

## ER overview

```
users ──┬──< tasks (created_by)
        ├──< tasks (assigned_user_id)
        └──< task_comments (user_id)

tasks ──┬──< task_attachments
        └──< task_comments
```

## Tables

### users

| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT PK | |
| name | VARCHAR | |
| email | VARCHAR UNIQUE | |
| password | VARCHAR | bcrypt hashed |
| role | VARCHAR(20) | admin, manager, user |
| created_at, updated_at | TIMESTAMP | |

**Indexes:** `role`

### tasks

| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT PK | |
| title | VARCHAR | |
| description | TEXT NULL | |
| status | ENUM | pending, in_progress, completed, cancelled |
| priority | ENUM | low, medium, high, urgent |
| assigned_user_id | FK users NULL | |
| created_by | FK users | |
| due_date | DATE NULL | |
| created_at, updated_at | TIMESTAMP | |

**Indexes:** `status`, `priority`, `due_date`, `(assigned_user_id, status)`

### task_attachments

| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT PK | |
| task_id | FK tasks | cascade delete |
| file_name | VARCHAR | original name |
| file_path | VARCHAR | storage path |
| file_size | BIGINT | bytes |
| mime_type | VARCHAR | |
| uploaded_at | TIMESTAMP | |
| thumbnail_path | VARCHAR NULL | |
| version | INT | starts at 1, increments on re-upload |
| replaces_attachment_id | FK self NULL | previous version |

**Indexes:** `task_id`, `mime_type`, `(task_id, file_name, version)`

### task_comments

| Column | Type | Notes |
|--------|------|-------|
| id | BIGINT PK | |
| task_id | FK tasks | |
| user_id | FK users | |
| comment | TEXT | |
| created_at | TIMESTAMP | |

**Indexes:** `(task_id, created_at)`

## Files

- Raw SQL: `backend/database/schema.sql`
- Dump with data: `documentation/database/task_management.sql`
- Migrations: `backend/database/migrations/`

## Seeder counts

- 5 users
- 15 tasks
- 10 comments
