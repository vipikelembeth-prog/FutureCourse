---
id: US-001
title: User Registration
type: feature
status: completed
priority: high
sprint: 1
related: [[API-POST-Register]] [[DB-Users-Table]] [[Component-RegisterForm]]
---

# US-001: User Registration

## User Story
As a **student**, I want to **register with my email and password**,  
so that **I can create an account and access the platform**.

---

## Acceptance Criteria

- [x] User can enter email, password, confirm password
- [x] Email must be valid format
- [x] Password must be >= 8 characters
- [x] Password and confirm password must match
- [x] Email must be unique (no duplicates)
- [x] Password is hashed before storage
- [x] New student account starts with Status = "Pending"
- [x] Admin receives notification to approve student
- [x] User cannot login until admin approves

---

## Technical Details

**Backend:**
- Endpoint: `POST /api/auth/register`
- Controller: `AuthController.cs`
- Service: `AuthService.RegisterAsync()`
- Database: Insert into `Users` table with `IsDeleted = false`, `Status = Pending`

**Frontend:**
- Component: `RegisterForm.jsx`
- Form validation on client-side
- Success message: "Registration successful. Awaiting admin approval."

**Database:**
- Table: `Users`
- Columns: `Id, Email, PasswordHash, Status (Pending), IsDeleted, CreatedAt`

---

## Deployment Notes

### Database
- [ ] `Users` table created with migration
- [ ] Password hashing algorithm: BCrypt
- [ ] Email uniqueness enforced at DB level (unique constraint)

### Environment Variables
- `BCRYPT_SALT_ROUNDS=10`

### Seed Data
- No seed data for users (admin created on first startup)

### Monitoring
- Monitor registration failures (invalid email, password too short, etc.)
- Alert if registration endpoint returns 5xx errors > 1% of requests

### Rollback Plan
- If issues: soft-delete recent registrations
  ```sql
  UPDATE Users SET IsDeleted = true WHERE CreatedAt > '2026-06-09' AND Status = 'Pending';
  ```

---

## Implementation Timeline

- **2026-05-10:** Backend API created
- **2026-05-15:** Frontend form created
- **2026-05-18:** Testing completed
- **2026-05-20:** Deployed to production

---

## Related Documents

- [[API-POST-Register]] — API endpoint specification
- [[Component-RegisterForm]] — React form component
- [[DB-Users-Table]] — Database schema
- [[Decision-PasswordHashing]] — Why BCrypt

---

## Status History

| Date | Status | Notes |
|------|--------|-------|
| 2026-05-10 | In Progress | Backend started |
| 2026-05-15 | In Progress | Frontend started |
| 2026-05-20 | Completed | Shipped to prod |

