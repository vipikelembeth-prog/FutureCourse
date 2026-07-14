---
type: architecture
status: active
---

# Backend Architecture

## Stack
- **.NET 9 / ASP.NET Core**
- **Entity Framework Core** (ORM)
- **PostgreSQL** (Database)
- **BCrypt** (Password hashing)
- **Serilog** (Structured logging)
- **JWT** (Authentication)

## Controllers (6)

| Controller | Route | Roles Allowed |
|------------|-------|---------------|
| [[API-Auth]] | `/api/auth` | Public |
| [[API-Users]] | `/api/users` | Admin, Counselor |
| [[API-Quiz]] | `/api/quiz` | Student, Admin, Counselor |
| [[API-Courses]] | `/api/courses` | All authenticated |
| [[API-Counselor]] | `/api/counselor` | Counselor, Admin, Student |
| [[API-Dashboard]] | `/api/dashboard` | Admin |

## Services (6)

| Service | Responsibility |
|---------|---------------|
| AuthService | Register, Login, JWT generation |
| UserService | User management, approvals |
| QuizService | Questions, submission, scoring |
| CourseService | Course CRUD, search |
| CounselorService | Assignments, recommendations |
| DashboardService | Stats aggregation |

## Startup Flow (Program.cs)

```
1. Register services (DI)
2. Configure JWT middleware
3. Apply EF Core migrations (auto)
4. Seed data (admin + questions + courses)
5. Start serving requests
```

## Logging
- **Serilog** to console + rolling daily file
- Location: `logs/futurecourse-YYYYMMDD.log`
- Config: `appsettings.json` under `"Serilog"` key

## Related
- [[Architecture-Overview]]
- [[DB-Schema]]
- [[Decision-UseJWT]]
