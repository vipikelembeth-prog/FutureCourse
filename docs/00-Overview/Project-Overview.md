---
name: project-overview
description: FutureCourse platform summary, roles, and features
type: reference
---

# FutureCourse (Edu-Carrier) — Project Overview

## What is FutureCourse?

A **career guidance platform** that helps students:
1. Take an interest quiz (25 questions across 5 streams, including Design)
2. Get personalized course recommendations + AI insight, roadmap, resume, college finder (Groq)
3. Receive counselor guidance

**UI Brand:** Edu-Carrier  
**Three Roles:** Admin, Student, Counselor

---

## System Architecture

```
Frontend (React 18)
    ↓
API (ASP.NET Core 9)
    ↓
PostgreSQL Database
```

### Clean Architecture (4 Layers)
- **Core** — Entities, Interfaces, DTOs, Enums
- **Application** — Business logic & Services
- **Infrastructure** — Repositories, EF Core, Migrations
- **API** — Controllers, Middleware, Program.cs

---

## Key Features

### For Students
- [[US-001-UserRegistration]] — Register with email
- [[US-002-UserAuth]] — Login with JWT
- [[US-003-TakeQuiz]] — Answer 15-question quiz
- [[US-004-ViewRecommendations]] — See course recommendations
- [[US-005-AssignCounselor]] — Get assigned a counselor

### For Admin
- [[US-Admin-001-ManageUsers]] — Approve/reject student registrations
- [[US-Admin-002-ManageCourses]] — CRUD courses
- [[US-Admin-003-ViewResults]] — See all quiz results

### For Counselor
- [[US-Counselor-001-ViewStudents]] — See assigned students
- [[US-Counselor-002-ProvideFeedback]] — Give guidance

---

## Database Core Tables

| Table | Purpose |
|-------|---------|
| Users | Admin, Student, Counselor accounts |
| QuizResult | Student quiz submissions + scores |
| Course | Available courses (Engineering, Medicine, etc.) |
| CollegeSuggestion | AI-recommended colleges |
| AuditLog | All mutations logged |
| Notification | In-app notifications |
| RefreshToken | JWT refresh tokens |

11 tables total — see [[DB-Schema]] for the full list.

---

## Deployment

- **API:** http://localhost:8080 (dev) / production domain
- **Frontend:** http://localhost:5173 (dev) / production domain
- **Database:** PostgreSQL 14+
- **Docker:** Full stack via docker-compose

---

## Related Documents

- [[01-Architecture]] — Detailed system design
- [[02-User-Stories]] — Feature specs
- [[API-Endpoints]] — All endpoints
- [[Database-Schema]] — Full schema

---

*Created: 2026-06-09*
