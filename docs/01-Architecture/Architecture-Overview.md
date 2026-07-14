---
type: architecture
status: active
---

# Architecture Overview

## System Architecture

```
Browser (React 18)
      ↓ HTTP /api/*
ASP.NET Core 9 API (:8080)
      ↓ EF Core
PostgreSQL Database
```

## Clean Architecture (4 Layers)

```
FutureCourse.API
  └─ Controllers, Middleware, Program.cs
       ↓ calls
FutureCourse.Application
  └─ Services (business logic)
       ↓ uses interfaces from
FutureCourse.Core
  └─ Entities, DTOs, Interfaces, Enums
       ↑ implemented by
FutureCourse.Infrastructure
  └─ Repositories, DbContext, Migrations, SeedData
```

**Rule:** Dependencies only point inward. Core has zero dependencies.

## Key Patterns

| Pattern | Where | Why |
|---------|-------|-----|
| Repository Pattern | Infrastructure | Abstract DB access |
| Service Layer | Application | Business logic isolated |
| JWT Auth | API Middleware | Stateless, scalable |
| Soft Delete | All entities | Audit trail preserved |
| Audit Logging | Every mutation | Compliance + tracing |
| Global Exception Handler | API Middleware | Consistent error responses |

## Role → Route Mapping

| Role | Default Route | Access |
|------|--------------|--------|
| Admin | `/admin` | Full platform |
| Student | `/student` | Quiz, results, courses |
| Counselor | `/counselor` | Assigned students only |

## Related
- [[Architecture-Backend]]
- [[Architecture-Frontend]]
- [[Decision-CleanArchitecture]]
- [[Decision-UseJWT]]
