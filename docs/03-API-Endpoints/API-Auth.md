---
type: api
status: active
related: [[US-001-UserRegistration]] [[US-002-UserAuth]] [[DB-Users-Table]] [[Decision-UseJWT]]
---

# API: Authentication

**Base Route:** `/api/auth`  
**Auth Required:** ❌ Public

---

## POST /api/auth/register

**Purpose:** Register a new Student or Counselor

**Request Body:**
```json
{
  "fullName": "Vipin K",
  "email": "vipin@example.com",
  "password": "password123",
  "role": "Student"
}
```

**Response (200):**
```json
{
  "message": "Registration successful. Awaiting admin approval."
}
```

**Notes:**
- Password hashed with BCrypt before storage
- New user starts with `Status = Pending`
- Admin must approve before login is allowed
- Audit log entry created on register

---

## POST /api/auth/login

**Purpose:** Login and receive JWT token

**Request Body:**
```json
{
  "email": "vipin@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGci...",
  "user": {
    "id": 1,
    "fullName": "Vipin K",
    "email": "vipin@example.com",
    "role": "Student"
  }
}
```

**Error (401):**
```json
{ "message": "Invalid credentials" }
```

**Notes:**
- Only `Status = Active` users can login
- Token includes: UserId, Email, Name, Role claims
- Rate limited: 5 requests/min per IP (`[EnableRateLimiting("login")]`)
- Access token returned in response body; refresh token set as HttpOnly secure cookie (30 days with "Remember Me", 7 days default)
- Secret stored in: `Jwt:Key` config / `Jwt__Key` env variable

---

## POST /api/auth/refresh
**Purpose:** Exchange the refresh-token cookie for a new access token

## POST /api/auth/logout
**Purpose:** Revoke the current refresh token, clear the cookie

## PUT /api/auth/change-password
**Auth:** `[Authorize]` — **Purpose:** Change password while logged in

## POST /api/auth/forgot-password
**Purpose:** Request a password reset email. Rate limited: 3/min per IP

## POST /api/auth/reset-password
**Purpose:** Reset password using the emailed token

## GET / PUT /api/auth/profile
**Auth:** `[Authorize]` — **Purpose:** Get or update the logged-in user's profile

---

## Related
- [[US-001-UserRegistration]]
- [[US-002-UserAuth]]
- [[DB-Users-Table]]
- [[Decision-UseJWT]]
