---
description: Check local PostgreSQL database sync and pending migrations
---

Verify local database is in sync with the codebase migrations.

## Steps

### Step 1 — Check PostgreSQL is Running
```powershell
$env:PGPASSWORD = "postgres123"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -c "SELECT version();"
```
If fails → PostgreSQL not running, start it first.

### Step 2 — List Pending Migrations
```powershell
cd "D:\Fun Project\backend\FutureCourse.Infrastructure"
dotnet ef migrations list --startup-project ../FutureCourse.API
```
Shows all migrations and which are applied (✅) vs pending (⏳).

### Step 3 — Check Local DB Tables
```powershell
$env:PGPASSWORD = "postgres123"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -d futurecourse -c "\dt"
```
Lists all tables in local DB.

### Step 4 — Report
```
DB CHECK REPORT
──────────────────────────────
PostgreSQL:     ✅ Running (v18)
Local DB:       futurecourse
Migrations:     12 applied, 0 pending ✅

Tables present:
  ✅ Users
  ✅ Courses
  ✅ QuizQuestions
  ✅ QuizResults
  ✅ CounselorAssignments
  ✅ CounselorRecommendations
  ✅ AuditLogs
  ✅ Notifications

Status: ✅ DB in sync with codebase
```

If pending migrations found:
```
⚠️  1 pending migration: AddNotificationsTable
    Run: /migrate (or dotnet ef database update)
```

## Usage

/dbcheck
