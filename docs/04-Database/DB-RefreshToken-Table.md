---
type: database
status: active
related: [[DB-Schema]] [[Decision-UseJWT]] [[API-Auth]]
---

# DB: RefreshTokens Table

| Column | Notes |
|---|---|
| Id | PK |
| UserId | FK → Users, cascade delete |
| Token | unique |
| IsRevoked | bool — set on logout/rotation |
| ExpiresAt | 30 days ("Remember Me") or 7 days default |

No `IsDeleted` flag — revocation is tracked via `IsRevoked` instead of soft delete.

## Related
- [[DB-Schema]]
- [[Decision-UseJWT]]
- [[API-Auth]]
