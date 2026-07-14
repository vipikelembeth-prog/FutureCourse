# FutureCourse — Second Brain

> Career Guidance Platform | Edu-Carrier UI | .NET 9 + React 18 + PostgreSQL

---

## Quick Navigation

### Architecture
- [[Architecture-Overview]] — System design, patterns, roles
- [[Architecture-Backend]] — .NET layers, services, controllers
- [[Architecture-Frontend]] — React structure, routing, auth flow

### User Stories
- [[US-001-UserRegistration]] — Student registers (Pending status)
- [[US-002-UserAuth]] — Login with JWT
- [[US-003-TakeQuiz]] — 15-question quiz → recommendations

### API Endpoints
- [[API-Auth]] — register, login, refresh, logout, password reset, profile
- [[API-Users]] — User management (Admin)
- [[API-Quiz]] — Questions (25), submit, results, AI regenerate
- [[API-Courses]] — CRUD + search
- [[API-Counselor]] — Assignments + recommendations
- [[API-AI-Features]] — Chat bot, resume, roadmap, college finder (Groq)
- [[API-Notifications]] — In-app notification bell

### Database
- [[DB-Schema]] — All tables overview (11 tables)
- [[DB-Users-Table]] — Users, roles, status
- [[DB-QuizResult-Table]] — JSON result storage
- [[DB-Course-Table]] — Courses + categories
- [[DB-CollegeSuggestion-Table]] — Colleges per course
- [[DB-Notifications-Table]] — In-app notifications
- [[DB-RefreshToken-Table]] — JWT refresh tokens

### Decisions
- [[Decision-UseJWT]] — Why JWT not sessions
- [[Decision-CleanArchitecture]] — Why 4-layer architecture
- [[Decision-SoftDelete]] — Why soft delete everywhere

### DevOps
- [[DevOps-Setup]] — Run locally, Docker, CI/CD, migrations

---

## Ask Claude (via MCP)

Once connected in Claude Desktop, ask:

```
"What API endpoints does FutureCourse have?"
"How does the quiz scoring algorithm work?"
"What database tables exist and how do they relate?"
"What architecture decisions were made and why?"
"How do I run the project locally?"
"What user stories are completed?"
```

---

## Stats
- **Controllers:** 6
- **Services:** 6
- **DB Tables:** 9
- **API Endpoints:** 16+
- **Frontend Pages:** 11
- **User Roles:** 3 (Admin, Student, Counselor)
