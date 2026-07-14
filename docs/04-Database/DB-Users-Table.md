---
type: database
status: active
related: [[DB-Schema]] [[API-Auth]] [[API-Users]]
---

# DB: Users Table

## Schema

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| Id | int | PK, Auto-increment | |
| FullName | string | Required | |
| Email | string | Required, Unique | |
| PasswordHash | string | Required | BCrypt hashed |
| Role | enum | Required | Admin, Student, Counselor |
| Status | enum | Required | Pending, Active, Rejected |
| CreatedAt | DateTime | Auto | |
| UpdatedAt | DateTime | Auto | |
| IsDeleted | bool | Default: false | Soft delete |

## Enums

**UserRole:** `Admin = 0`, `Student = 1`, `Counselor = 2`  
**UserStatus:** `Pending = 0`, `Active = 1`, `Rejected = 2`

## Relationships

```
User (Student) → Many QuizResult
User (Student) → Many CounselorAssignment (as student)
User (Counselor) → Many CounselorAssignment (as counselor)
User (Counselor) → Many CounselorRecommendation
```

## EF Core Config
- Global query filter: `WHERE IsDeleted = false` applied automatically
- Soft delete: never hard-deleted, just `IsDeleted = true`

## Seed Data
- Admin user seeded on first startup if no users exist
- Admin credentials in `appsettings.json`

## Related
- [[API-Auth]]
- [[API-Users]]
- [[DB-Schema]]
- [[Decision-SoftDelete]]
