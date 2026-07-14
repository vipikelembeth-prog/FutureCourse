---
type: devops
status: active
---

# DevOps Setup

## Local Development

### Backend
```bash
cd backend/FutureCourse.API
dotnet run
# API: http://localhost:8080
# Swagger: http://localhost:8080/swagger
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Dev server: http://localhost:5173
# Vite proxies /api/* → http://localhost:8080
```

### Full Stack (Docker)
```bash
docker-compose up -d --build
# API: :8080  Frontend: :80  DB: :5432
```

## Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `JWT_SECRET` | ✅ | JWT signing secret (min 32 chars) |
| `ConnectionStrings__DefaultConnection` | ✅ | PostgreSQL connection string |

## Database Migrations

```bash
# Add new migration
cd backend/FutureCourse.Infrastructure
dotnet ef migrations add <MigrationName> --startup-project ../FutureCourse.API

# Apply migrations (also runs automatically on startup)
dotnet ef database update --startup-project ../FutureCourse.API
```

## Startup Sequence
1. `MigrateAsync()` — applies any pending migrations
2. `SeedAsync()` — seeds admin, quiz questions, courses (additive)
3. App starts serving requests

## CI/CD (Azure Pipelines)
File: `azure-pipelines.yml`  
Triggers: `main`, `develop` branches

| Stage | Action |
|-------|--------|
| Build | `dotnet build` + `npm run build` |
| Docker | Build API + frontend images |
| Deploy | `docker-compose up` (main branch only) |

## Logging
- **Provider:** Serilog
- **Output:** Console + rolling daily file
- **Location:** `logs/futurecourse-YYYYMMDD.log`

## Related
- [[Architecture-Backend]]
- [[Architecture-Overview]]
