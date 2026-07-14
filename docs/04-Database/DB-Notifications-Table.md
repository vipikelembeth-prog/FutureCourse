---
type: database
status: active
related: [[DB-Schema]] [[API-Notifications]]
---

# DB: Notifications Table

| Column | Notes |
|---|---|
| Id | PK |
| UserId | FK → Users, cascade delete |
| Title | |
| Message | |
| Type | notification category |
| IsRead | bool |

Filtered implicitly via the `User.IsDeleted` global query filter (no own `IsDeleted` column).

## Related
- [[DB-Schema]]
- [[API-Notifications]]
