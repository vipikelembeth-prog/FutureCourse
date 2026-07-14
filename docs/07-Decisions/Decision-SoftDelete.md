---
type: decision
status: active
related: [[DB-Schema]] [[DB-Users-Table]]
---

# Decision: Use Soft Delete

## Choice
Mark records as `IsDeleted = true` instead of hard-deleting from DB.

## Why
- **Audit trail** — Never lose data history
- **Recovery** — Can restore accidentally deleted records
- **Compliance** — Regulatory requirements to retain data
- **Quiz retakes** — Previous quiz results preserved even when "replaced"

## How It Works
- Every soft-delete entity has `IsDeleted bool`
- EF Core **global query filter** on each entity:
  ```csharp
  .HasQueryFilter(e => !e.IsDeleted)
  ```
- This automatically excludes deleted records from ALL queries
- To query deleted records: `context.Users.IgnoreQueryFilters()`

## Tables with Soft Delete
Users, Course, QuizResult, CollegeSuggestion, QuizQuestion, CounselorAssignment

## Date
2026-05-01
