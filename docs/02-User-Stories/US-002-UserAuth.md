---
id: US-002
title: User Authentication (Login)
type: feature
status: completed
priority: high
sprint: 1
related: [[API-POST-Login]] [[DB-Users-Table]] [[Component-LoginForm]] [[Decision-UseJWT]]
---

# US-002: User Authentication (Login)

## User Story
As a **student/admin/counselor**, I want to **login with my email and password**,  
so that **I can access my role-specific dashboard**.

---

## Acceptance Criteria

- [x] User can enter email and password
- [x] Valid credentials return JWT token
- [x] Invalid credentials show error message
- [x] Token stored in localStorage
- [x] Token includes user role (Admin/Student/Counselor)
- [x] Token expires after 24 hours
- [x] Expired token redirects to login
- [x] Student must be "Approved" to login (Status != Pending)

---

## Technical Details

**Backend:**
- Endpoint: `POST /api/auth/login`
- Controller: `AuthController.cs`
- Service: `AuthService.LoginAsync()`
- Returns: `{ token: "jwt...", user: { id, email, role, name } }`
- JWT expires: 24 hours
- Secret: `JWT_SECRET` environment variable

**Frontend:**
- Component: `LoginForm.jsx`
- Stores token in `localStorage.token`
- Stores user in `localStorage.user`
- Axios interceptor adds token to all requests
- 401 response clears token and redirects to `/login`

**Database:**
- Query: `SELECT * FROM Users WHERE Email = @email AND IsDeleted = false AND Status = 'Approved'`
- Validate password with BCrypt

---

## Deployment Notes

### Environment Variables
- [ ] `JWT_SECRET` — Set to strong random string (min 32 chars)
- [ ] `JWT_EXPIRY_HOURS=24`

### Infrastructure
- [ ] HTTPS enabled in production
- [ ] Secure token transmission (HTTPS only)

### Monitoring
- [ ] Monitor login failures (track by email)
- [ ] Alert if login endpoint fails > 2% of requests
- [ ] Track: successful logins per hour by role

### Security Checklist
- [x] Password compared with hashed value (never stores plain text)
- [x] Token is signed with secret (cannot be forged)
- [x] Token includes expiry
- [x] Logout clears localStorage

### Rollback Plan
- If authentication fails: check JWT_SECRET is set
- If tokens can't be verified: rotate JWT_SECRET (users must re-login)

---

## Implementation Timeline

- **2026-05-10:** JWT middleware set up
- **2026-05-12:** Backend login endpoint created
- **2026-05-15:** Frontend login form created
- **2026-05-18:** Axios interceptor configured
- **2026-05-20:** Deployed to production

---

## Related Documents

- [[API-POST-Login]] — Login endpoint spec
- [[Component-LoginForm]] — React form
- [[DB-Users-Table]] — User storage
- [[Decision-UseJWT]] — Why JWT vs sessions
- [[Middleware-JWTAuth]] — JWT middleware config

---

## Notes

- Token stored in localStorage (accessible to JS) — consider HttpOnly cookie for higher security
- Interceptor handles 401 gracefully (redirects to login)
- Password reset flow: TODO

