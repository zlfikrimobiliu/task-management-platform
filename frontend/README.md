# Task Management — Frontend (Nuxt / Vue)

Frontend for the technical assessment task management platform.

## Stack

- Nuxt 4 + Vue 3 + TypeScript
- Server-Sent Events (SSE) for real-time task and comment updates

## Features (per assessment Part 2)

- User authentication (login / logout)
- Task dashboard with CRUD
- Real-time updates via SSE
- File upload with drag-and-drop and progress indicator
- Task filtering, search, and sorting
- Real-time comments UI with typing indicator
- Toast notifications
- Responsive layout

## Project structure

```
frontend/
├── src/
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── middleware/
│   ├── pages/
│   └── types/
├── public/
├── tests/
└── README.md
```

## Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:3000`.

## Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `NUXT_PUBLIC_API_BASE` | `http://localhost:8000/api` | Backend REST API base URL |
| `NUXT_PUBLIC_SSE_URL` | `http://localhost:8000/api/stream/tasks` | SSE endpoint for real-time events |

## API integration

Uses the assessment endpoints:

- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET|POST|PUT|DELETE /api/tasks` (+ `GET /api/tasks/{id}` for detail page)
- `POST /api/tasks/{id}/attachments`, `GET /api/attachments/{id}/download`, `DELETE /api/attachments/{id}`

Additional endpoints expected for comments and attachment listing (required by frontend features):

- `GET /api/tasks/{id}/comments`
- `POST /api/tasks/{id}/comments`
- `GET /api/tasks/{id}/attachments`

SSE event payload format:

```json
{ "type": "task.created", "task": { ... } }
{ "type": "task.updated", "task": { ... } }
{ "type": "task.deleted", "task_id": 1 }
{ "type": "comment.created", "comment": { ... } }
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run test` | Unit & component tests (Vitest) |
| `npm run test:integration` | API integration tests (mocked fetch) |
| `npm run test:e2e` | E2E tests (start BE + FE manually first) |
| `npm run test:e2e:servers` | E2E + Playwright auto-starts servers (slow) |
| `npm run test:all` | All Vitest + Playwright |
