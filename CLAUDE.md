# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Working Rules (this project)

### Memory
- Read the memory index `C:\Users\vipin.kelembeth\.claude\projects\d--Fun-Project\memory\MEMORY.md` at the start of every task to understand project context
- Check `work-done.md` at the START of every session before suggesting or building features — to avoid duplicating work already done
- After every completed task or feature, update `C:\Users\vipin.kelembeth\.claude\projects\d--Fun-Project\memory\work-done.md` — what was built, which files changed, and why — before ending the conversation
- After fixing a bug, update `bugs-fixed.md` (same memory folder) with the root cause and fix

### Git / GitHub
- git CLI is NOT installed for this repo's workflow — always push via the GitHub REST API using the PAT stored in memory (`github-pat.md`)
- Code changes go through the PR workflow: create a branch → push files → open a PR → the user reviews and merges → Render auto-deploys from `main`

---

## Project Overview

**FutureCourse** is a career guidance platform for students (branded "Edu-Carrier" in the UI). Students take an interest quiz, receive course and college recommendations, and are assigned counselors for personalised advice. Three roles exist: `Admin`, `Student`, `Counselor`.

---

## Commands

### Backend (.NET 9 / ASP.NET Core)

```bash
# Build entire solution (run from repo root)
dotnet build FutureCourse.sln

# Run the API (auto-runs DB migrations and seeds data on startup)
cd backend/FutureCourse.API
dotnet run

# Add a new EF Core migration
cd backend/FutureCourse.Infrastructure
dotnet ef migrations add <MigrationName> --startup-project ../FutureCourse.API

# Apply migrations manually (also runs automatically on startup)
dotnet ef database update --startup-project ../FutureCourse.API
```

API runs on `http://localhost:8080`. Swagger UI at `http://localhost:8080/swagger`.

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # production build to dist/
```

Vite proxies `/api/*` → `http://localhost:8080` in dev, so the frontend always talks to `/api` regardless of environment.

### Docker (full stack)

```bash
# Start everything: PostgreSQL + API + Frontend (nginx)
docker-compose up -d --build

# API at :8080, Frontend at :80, DB at :5432
```

---

## Architecture

### Backend — Clean Architecture (4 layers)

```
FutureCourse.Core           — Entities, Interfaces, DTOs, Enums (no dependencies)
FutureCourse.Application    — Services (business logic, depends on Core)
FutureCourse.Infrastructure — Repositories, EF Core DbContext, Migrations, SeedData
FutureCourse.API            — Controllers, Middleware, Program.cs (entry point)
```

**Dependency flow:** `API → Application → Core ← Infrastructure`

Controllers are thin — they call a single service method and map the result to an HTTP response. All business logic lives in `Application/Services/`. Repositories in `Infrastructure/` implement interfaces defined in `Core/Interfaces/`, injected via DI.

### Key patterns in use

- **Repository pattern** — all DB access through `IXxxRepository` interfaces; registered as `AddScoped` in `Program.cs`
- **Primary constructor injection** (C# 12) — used throughout services, repositories, and controllers
- **Soft delete** — `IsDeleted` flag on `User`, `Course`, `QuizResult`, `CollegeSuggestion`; EF Core global query filters exclude them automatically
- **Audit logging** — every mutating operation calls `auditRepo.LogAsync(...)` to write an `AuditLog` row
- **Serilog** — structured logging to console + rolling daily file at `logs/futurecourse-YYYYMMDD.log`. Config in `appsettings.json` under `"Serilog"` key
- **Global exception middleware** — `Middleware/GlobalExceptionMiddleware.cs` catches all unhandled exceptions and returns `{ status, message, traceId }`

### Database seeding

`DataSeeder.SeedAsync()` runs on every startup (after `MigrateAsync()`):
- Seeds the admin user only if no users exist
- Seeds quiz questions only if none exist
- **Course seeding is additive** — checks by course name, adds only missing courses; safe to run on an existing database

### Frontend — React 18 + React Router v6

```
src/context/AuthContext.jsx   — global auth state; user+token in localStorage
src/api/axios.js              — Axios instance with JWT interceptor and 401 handler
src/api/*.js                  — one file per backend resource (auth, quiz, courses, counselor, dashboard, users)
src/pages/admin/              — Admin pages (dashboard, manage users/courses, view results)
src/pages/student/            — Student pages (dashboard, take quiz, my results, course detail)
src/pages/counselor/          — Counselor pages (dashboard, my students)
src/components/Navbar.jsx     — Role-aware navigation; only shared component
```

### Auth & routing

- JWT stored in `localStorage` as `token`; user object stored as `user` (JSON)
- `PrivateRoute` in `App.jsx` checks `user.role` against allowed roles; redirects to `/login` otherwise
- On 401 from any API call, the Axios interceptor clears localStorage and hard-redirects to `/login`
- New students register with `Status = Pending`; admin must approve before login is allowed

### Role → route mapping

| Role | Default route |
|------|--------------|
| Admin | `/admin` |
| Student | `/student` |
| Counselor | `/counselor` |

### Quiz → Recommendation flow

1. Student answers 15 questions (3 per category: Math, Biology, Arts, Language, Business)
2. Each answer option has a `Score` (0/1/3); scores accumulate per category
3. `QuizService.MapToRecommendations()` maps quiz categories → `CourseCategory` enum values via a hardcoded dictionary, then picks the top-3 matching courses from the DB
4. Result stored as JSON in `QuizResult.ResultData`; `ParseResult()` deserialises it on read
5. Previous results are soft-deleted when a new quiz is submitted (only latest is "active")

### CourseCategory enum values

`Engineering=1, Medicine=2, Arts=3, Commerce=4, Science=5, Law=6, Design=7`

---

## AI Features (Groq — llama-3.3-70b-versatile)

All AI features use the Groq API key stored in `appsettings.json` under `"Groq:ApiKey"` and as `Groq__ApiKey` environment variable on Render. The `AiRecommendationService` handles quiz insights; standalone controllers handle the rest.

### Career Advisor Bot
- **Frontend:** `src/components/CareerAdvisorBot.jsx` — floating 🎓 button, visible only to Students
- **Backend:** `ChatController.cs` → `IChatService` / `ChatService.cs`
- **Endpoint:** `POST /api/chat` — sends `{ message, history[] }`, returns `{ reply }`
- Bot is named "Edu", has student's quiz context injected automatically as system prompt
- Chat history (last 10 messages) sent with every request for conversation memory

### Study Roadmap
- **Frontend:** `src/pages/student/StudyRoadmap.jsx` — 4-phase visual timeline
- **Backend:** `RoadmapController.cs` → `IRoadmapService` / `RoadmapService.cs`
- **Endpoint:** `GET /api/roadmap` — reads student's latest quiz result, generates 4-phase roadmap via Groq
- Returns `RoadmapDto` with phases containing steps, exams, skills, duration
- Requires student to have taken quiz first (returns 404 otherwise)

### Resume Builder
- **Frontend:** `src/pages/student/ResumeBuilder.jsx` — live preview + PDF download
- **Backend:** `ResumeController.cs` — reads quiz result, calls Groq for career objective
- **Endpoint:** `GET /api/resume` — returns `ResumeDto` with interest profile, career paths, exams, skills
- PDF generated client-side using `jsPDF` + `html2canvas`
- Resume capture area uses only inline hex styles (no Tailwind classes) — avoids `oklch` color parse error in html2canvas

### College Finder
- **Frontend:** `src/pages/student/CollegeFinder.jsx` — filter UI + AI-generated college cards
- **Backend:** `CollegeFinderController.cs` — no service layer, Groq called directly in controller
- **Endpoint:** `POST /api/collegefinder/search` — accepts `{ course, state, exam, type, query }`, returns 8 colleges
- AI generates real Indian colleges matching filters; strips markdown from response before JSON parse
- Accessible to all roles (`[Authorize]` without role restriction)

---

## Frontend — Additional Pages (Student)

```
src/pages/student/StudyRoadmap.jsx   — /student/roadmap
src/pages/student/ResumeBuilder.jsx  — /student/resume
src/pages/student/CollegeFinder.jsx  — /student/colleges
```

Navbar student links order: Dashboard → Take Quiz → My Results → Browse → Roadmap → Resume → Colleges

---

## UI / Styling

- **Tailwind CSS v4** via `@tailwindcss/vite` plugin (NOT postcss) — import is `@import "tailwindcss"` in `index.css`
- **shadcn/ui** components in `src/components/ui/` — button, card, input, badge, separator, tabs, dialog, avatar, textarea, select, label
- **`cn()` utility** in `src/lib/utils.js` using clsx + tailwind-merge
- **Material/Google style** — bg-blue-700 navbar, `#f1f3f4` page background, elevation shadows, colored stat card left borders
- **Path alias** `@/` → `src/` configured in `vite.config.js`
- **CSS variable** `--primary: 217 91% 45%` (blue) in `index.css`
- ⚠️ Tailwind v4 uses `oklch` colors — never use Tailwind classes inside html2canvas capture areas; use inline hex styles only

---

## Deployment

- **Frontend:** `https://futurecourse-ui-new.onrender.com` (Render static site)
- **Backend:** `https://futurecourse-api.onrender.com` (Render web service, Docker env)
- **Database:** Supabase PostgreSQL (project `futurecourse`, ref `qjstofwdwbfhzsyhnlax`) — connection via `DATABASE_URL` env var on Render. ⚠️ Must use the **Session Pooler** host (`aws-1-ap-south-1.pooler.supabase.com:5432`), NOT the direct `db.xxx.supabase.co` host — the direct host is IPv6-only and Render has no IPv6 egress.
- **GitHub repo:** `vipikelembeth-prog/FutureCourse` (branch `main`) — git IS installed on this machine; push via `git push` or the GitHub Contents API using PAT
- **Render env vars required:** `DATABASE_URL`, `Groq__ApiKey`, `Cohere__ApiKey`, `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience`, `Telegram__BotToken`, `Telegram__WebhookSecret`, `Notifications__AdminEmail`, `FRONTEND_URL`, `DOTNET_hostBuilder__reloadConfigOnChange=false` (required on Render's free containers — avoids an inotify-quota crash from ASP.NET Core's config file-watcher)
- Auto-deploys on push to `main` branch
- Both services created/managed via the Render REST API (`api.render.com`) using a Render API key — faster than manual dashboard setup for many env vars

---

## CI/CD

Azure Pipelines (`azure-pipelines.yml`) triggers on `main` and `develop`:
- **Build stage** — `dotnet build` + `npm run build`
- **Docker stage** — builds API and frontend images
- **Deploy stage** — runs only on `main`; deploys via `docker-compose up` to production

Docker registry service connection name: `futurecourse-registry`.
