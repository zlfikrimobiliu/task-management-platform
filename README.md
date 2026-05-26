# Task Management Platform

Full-stack technical assessment — Laravel API + Nuxt frontend.

## Project structure (per assessment)

```
project-root/
├── backend/                 # Laravel 12 (app/ = application source)
│   ├── app/                 # Controllers, Models, Jobs, Services
│   ├── config/
│   ├── database/            # migrations, seeders, schema.sql
│   ├── tests/
│   └── README.md
├── frontend/                # Nuxt 4 / Vue 3
│   ├── src/
│   ├── public/
│   ├── tests/
│   └── README.md
├── documentation/
│   ├── api-docs/            # openapi.yaml, postman_collection.json
│   ├── database/            # task_management.sql dump
│   ├── architecture.md
│   ├── database-schema.md
│   ├── deployment.md
│   └── setup-guide.md
└── README.md
```

## Quick start

See [documentation/setup-guide.md](documentation/setup-guide.md).

```bash
# Backend
cd backend && composer install && cp .env.example .env
php artisan key:generate && php artisan jwt:secret
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
php artisan queue:work

# Frontend (new terminal)
cd frontend && npm install && cp .env.example .env
npm run dev
```

- App: http://127.0.0.1:3000  
- API: http://127.0.0.1:8000/api  
- Login: `admin@example.com` / `password`

## Assessment checklist

| Section | Status |
|---------|--------|
| 1.1 Database + seeder + schema | Done |
| 1.2 REST API (auth, tasks, attachments) | Done |
| 1.3 File upload (validation, thumbnail, versioning, chunked) | Done |
| 1.4 Queue jobs (email, bulk, export, file process) | Done |
| 2 Frontend (Nuxt, CRUD, SSE, upload, responsive) | Done |
| 4.1 Documentation | Done (`documentation/`) |
| 4.2 Testing | Done (backend + FE unit, integration, E2E) |
| 3 Bonus (video, Redis, WebSocket) | Not implemented (optional) |

## Documentation

- [Setup guide](documentation/setup-guide.md)
- [Architecture](documentation/architecture.md)
- [Database schema](documentation/database-schema.md)
- [Deployment](documentation/deployment.md)
- [OpenAPI](documentation/api-docs/openapi.yaml)
- [Postman](documentation/api-docs/postman_collection.json)

## Tests

```bash
cd backend && php artisan test
cd frontend && npm install && npx playwright install chromium
cd frontend && npm run test              # unit + component
cd frontend && npm run test:integration  # API composable integration
cd frontend && npm run test:e2e
```


