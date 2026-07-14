# Edu-Carrier — Project Documentation

> Career Guidance Platform for Students

---

## 1. Project Overview

**Edu-Carrier** (internally: FutureCourse) is a web-based career guidance platform that helps students discover the right courses, colleges, and career paths based on their interests. The platform uses an interest-assessment quiz to generate personalised recommendations and connects students with counselors for expert guidance.

**Core Value:**
Students often struggle to choose the right career path after school. Edu-Carrier solves this by combining interest-based assessment, curated course and college data, and human counselor support — all in one platform.

---

## 2. Key Features

### For Students
- **Interest Quiz** — 15-question assessment across 5 interest categories (Math, Biology, Arts, Language, Business)
- **Smart Recommendations** — Top 3 course matches with percentage scores based on quiz results
- **Interest Profile Chart** — Visual radar chart showing strength across each interest category
- **Browse Courses & Careers** — Search across all 42+ courses, colleges, and career paths using AI-powered search
- **Course Detail** — Full course info including description, salary range, and top colleges with rankings
- **Counselor Advice** — Personalised guidance cards from assigned counselors

### For Counselors
- **My Students** — View all assigned students and their quiz results
- **Recommendations** — Send personalised career advice directly to students

### For Admins
- **Dashboard** — Live stats: total students, counselors, pending approvals, quizzes taken, popular courses
- **User Management** — Approve/reject student registrations, assign counselors to students
- **Course Management** — Add and manage courses with college suggestions
- **Search** — Instantly search through users and courses
- **Audit Trail** — Every admin action is logged automatically

---

## 3. User Roles

| Role | Access | Default Route |
|---|---|---|
| **Admin** | Full platform control — users, courses, results | `/admin` |
| **Student** | Quiz, results, course browsing, counselor advice | `/student` |
| **Counselor** | View assigned students, send recommendations | `/counselor` |

**Registration Flow:**
- Students register → Status is `Pending`
- Admin reviews and `Approves` or `Rejects`
- Only `Active` students can log in

---

## 4. Course Catalogue

The platform ships with **42 pre-loaded courses** across 7 career categories:

| Category | Courses |
|---|---|
| Engineering | Computer Science, ECE, Mechanical, Civil, Data Science & AI |
| Medicine | MBBS, BDS, B.Pharm, B.Sc Nursing, Physiotherapy |
| Science | Physics, Chemistry, Mathematics, Biotechnology |
| Commerce | B.Com + MBA, CA, Banking & Finance, Economics |
| Arts | Journalism, English Literature, Psychology, Film & TV |
| Law | BA LLB, Corporate Law, Criminal Law & Forensic Science |
| Design | Fine Arts, Fashion Design, Interior Design, Animation & VFX, Product Design |

Each course includes:
- Description and Stream
- Salary Range (e.g. ₹6L – ₹40L per year)
- 4–6 Top Colleges with Name, Location, and Ranking

---

## 5. AI-Powered Search (Offline)

Edu-Carrier includes a two-layer offline search system — no external AI API required.

### Layer 1 — Fuse.js (Instant, Client-Side)
- Runs entirely in the browser, no network call
- Results appear as you type with zero delay
- Handles typos and partial matches (e.g. `"enginring"` finds `"Engineering"`)
- Searches across: course name, description, stream, category, college names, college locations

### Layer 2 — PostgreSQL Full-Text Search (Server-Side)
- Triggered automatically 400ms after typing stops
- Uses PostgreSQL's built-in `to_tsvector` for linguistic matching (stemming)
- Covers cases Fuse.js misses (e.g. `"engineer"` matching `"Engineering"`)
- Results are merged and deduplicated with Fuse.js results

### What Students Can Search
- Course names: `"Computer Science"`, `"MBBS"`, `"Fashion"`
- Career streams: `"Science"`, `"Commerce"`, `"Arts"`
- College names: `"IIT"`, `"AIIMS"`, `"NID"`
- Locations: `"Mumbai"`, `"Delhi"`, `"Bangalore"`
- Keywords: `"salary"`, `"design"`, `"law"`

---

## 6. Quiz → Recommendation Flow

```
Student takes 15-question quiz
         │
         ▼
Scores accumulate per interest category
(Math, Biology, Arts, Language, Business)
         │
         ▼
Categories mapped to CourseCategory
(Engineering, Medicine, Arts, Commerce, Science, Law, Design)
         │
         ▼
Top 3 matching courses selected from database
         │
         ▼
Results stored with match percentages
         │
         ▼
Displayed on dashboard + available to counselor
```

- Each answer scores 0 (No), 1 (Sometimes), or 3 (Yes)
- Previous quiz results are archived; only the latest result is active
- Counselors can view student results to personalise advice

---

## 7. Technology Stack

### Backend
| Component | Technology |
|---|---|
| Framework | ASP.NET Core (.NET 9) |
| Language | C# 12 |
| Database | PostgreSQL 18 |
| ORM | Entity Framework Core |
| Authentication | JWT Bearer Tokens |
| Logging | Serilog (console + daily rolling file) |
| API Docs | Swagger / OpenAPI |

### Frontend
| Component | Technology |
|---|---|
| Framework | React 18 |
| Build Tool | Vite |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Charts | Recharts (Radar, Bar, Pie) |
| Search | Fuse.js |
| Notifications | React Hot Toast |

### Infrastructure
| Component | Technology |
|---|---|
| Containerisation | Docker + Docker Compose |
| CI/CD | Azure Pipelines |
| Web Server (prod) | nginx |

---

## 8. System Architecture

The backend follows **Clean Architecture** with 4 layers, ensuring separation of concerns:

```
┌─────────────────────────────────────────────────────┐
│  FutureCourse.API          Controllers, Middleware   │
├─────────────────────────────────────────────────────┤
│  FutureCourse.Application  Services, Business Logic  │
├─────────────────────────────────────────────────────┤
│  FutureCourse.Core         Entities, DTOs, Enums     │  ← No external dependencies
├─────────────────────────────────────────────────────┤
│  FutureCourse.Infrastructure  Repositories, EF Core  │
└─────────────────────────────────────────────────────┘
```

**Key Design Decisions:**
- **Repository Pattern** — all database access through interfaces; testable and swappable
- **Soft Delete** — records are never physically deleted; `IsDeleted` flag hides them
- **Audit Logging** — every create/update/delete writes an audit record automatically
- **Global Exception Middleware** — all unhandled errors return a consistent JSON response
- **Auto-Migration** — database schema is created and updated automatically on startup

---

## 9. Security

- All API endpoints require a valid JWT token
- Role-based access control (`Admin`, `Student`, `Counselor`) enforced at the API level
- New student accounts require admin approval before access is granted
- Passwords are hashed before storage
- Session expires automatically (JWT expiry)
- On expired/invalid token, the frontend automatically redirects to login

---

## 10. Deployment

### Development
```
Frontend  →  http://localhost:5173   (Vite dev server)
Backend   →  http://localhost:8080   (ASP.NET Core)
Database  →  localhost:5432          (PostgreSQL)
Swagger   →  http://localhost:8080/swagger
```

### Production (Docker)
```
docker-compose up -d --build
```
Starts three containers: PostgreSQL database, .NET API, and React frontend served via nginx.

### CI/CD Pipeline (Azure Pipelines)
- Triggers on every push to `main` and `develop`
- **Build stage** — compiles .NET solution + builds React app
- **Docker stage** — builds API and frontend images
- **Deploy stage** — auto-deploys to production on `main` branch only

---

## 11. Data Summary

| Entity | Count | Notes |
|---|---|---|
| Courses | 42 | Pre-seeded across 7 categories |
| Colleges | ~200 | 4–6 per course, with rankings |
| Quiz Questions | 15 | 3 per interest category |
| Admin Account | 1 | Auto-seeded on first startup |

---

## 12. Pages & Navigation

### Student
| Page | Purpose |
|---|---|
| Dashboard | Stats, interest profile chart, top recommendations, counselor advice |
| Take Quiz | 15-question interest assessment |
| My Results | History of quiz attempts with scores |
| Browse Courses | AI-powered search across all courses and colleges |
| Course Detail | Full course info — description, salary, top colleges |

### Admin
| Page | Purpose |
|---|---|
| Dashboard | Platform statistics, charts, recent activity |
| Manage Users | Approve/reject registrations, assign counselors |
| Manage Courses | Add/delete courses with college suggestions |
| View Results | All student quiz results |

### Counselor
| Page | Purpose |
|---|---|
| Dashboard | Overview of assigned students |
| My Students | Student list with results and recommendation tools |

---

*Document prepared for: Project Presentation Meeting — June 2026*
