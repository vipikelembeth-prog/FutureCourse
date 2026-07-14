---
type: database
status: active
---

# DB: Full Schema Overview

## All Tables

| Table | Purpose | Soft Delete |
|-------|---------|-------------|
| [[DB-Users-Table]] | All user accounts | ✅ |
| [[DB-QuizQuestion-Table]] | 25 quiz questions (5 streams × 5) | ✅ |
| QuizAnswerOption | Options per question (score 0/1/3) | filtered via Question |
| [[DB-QuizResult-Table]] | Student quiz submissions (JSON) | ✅ |
| [[DB-Course-Table]] | Available courses | ✅ |
| [[DB-CollegeSuggestion-Table]] | Colleges per course | ✅ |
| [[DB-CounselorAssignment-Table]] | Student-Counselor links | ✅ |
| [[DB-CounselorRecommendation-Table]] | Counselor advice to students | ✅ |
| AuditLog | All mutations logged | ❌ |
| [[DB-Notifications-Table]] | In-app notifications | filtered via User |
| [[DB-RefreshToken-Table]] | JWT refresh tokens | ❌ (IsRevoked flag instead) |

11 tables total, 9 global query filters enforcing `!IsDeleted`.

## Entity Relationships

```
User (Student) ──< QuizResult
User (Student) ──< CounselorAssignment >── User (Counselor)
User (Counselor) ──< CounselorRecommendation
User ──< Notification (cascade delete)
User ──< RefreshToken (cascade delete)
Course ──< CollegeSuggestion
QuizQuestion ──< QuizAnswerOption
```

## Global EF Core Query Filters
All soft-deleted tables have:
```csharp
modelBuilder.Entity<X>().HasQueryFilter(e => !e.IsDeleted);
```
This means deleted records are automatically excluded from all queries.

## AuditLog Actions
`Register, Login, Approve, Reject, Assign, Recommend, Create, Delete, TakeQuiz`

## Migrations
```bash
cd backend/FutureCourse.Infrastructure
dotnet ef migrations add <Name> --startup-project ../FutureCourse.API
dotnet ef database update --startup-project ../FutureCourse.API
```
Migrations also run automatically on startup.

## Related
- [[Architecture-Backend]]
- [[Decision-SoftDelete]]
