---
id: DEC-001
title: Use JWT for Authentication
type: decision
status: active
related: [[US-002-UserAuth]] [[API-POST-Login]]
---

# Decision: Use JWT for Authentication (not Sessions)

## Decision
We use **JWT (JSON Web Tokens)** instead of server-side sessions for authentication.

---

## Why JWT?

### Advantages
| Reason | Benefit |
|--------|---------|
| **Stateless** | No server-side session storage needed |
| **Scalable** | Works across multiple servers/instances |
| **Mobile-friendly** | Easy to pass in headers (no cookies) |
| **Self-contained** | Token includes user info (no DB lookup per request) |
| **Simple** | Standard format, widely supported |

### Tradeoffs
| Consideration | Mitigation |
|---------------|-----------|
| **Cannot revoke immediately** | Set short expiry (24h), user must re-login |
| **Token size larger** | Use compact format, minimal claims |
| **Logout clears client-side** | localStorage.clear() sufficient for our use case |

---

## Implementation

**Token Contents:**
```json
{
  "sub": "user-id",
  "email": "student@example.com",
  "role": "Student",
  "exp": 1234567890
}
```

**Expiry:** 24 hours  
**Storage:** `localStorage.token`  
**Transmission:** Authorization header (`Authorization: Bearer <token>`)  
**Secret:** `JWT_SECRET` environment variable

---

## Alternatives Considered

### 1. Server-Side Sessions
- Pro: Can revoke immediately
- Con: Requires session store (Redis/in-memory), doesn't scale
- **Rejected:** Overkill for this project, adds complexity

### 2. OAuth 2.0
- Pro: Industry standard, supports federated login
- Con: More complex, requires third-party provider
- **Rejected:** Not needed for internal team + students

### 3. API Keys
- Pro: Simple, no expiry
- Con: No user context, hard to revoke
- **Rejected:** Less secure, no authentication

---

## Decision Made
**JWT** — Best balance of simplicity, scalability, and security for this project.

---

## Timeline
- **2026-05-08:** Decision made during architecture planning
- **2026-05-10:** JWT middleware implemented
- **2026-05-20:** Deployed to production

---

## Related
- [[US-002-UserAuth]] — Login feature using JWT
- [[API-POST-Login]] — JWT returned on login
- [[Middleware-JWTAuth]] — JWT validation middleware

