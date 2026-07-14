---
description: Review all recently modified code for quality, security and architecture issues
---

Review all files modified in this conversation for FutureCourse project quality standards.

## What to Check

### 1. Clean Architecture Violations
- Controllers must NOT contain business logic (only call service methods)
- Services must NOT directly access DbContext (only through repositories)
- Core layer must have NO dependencies on Infrastructure or API layers
- Repositories must implement interfaces defined in Core/Interfaces/

### 2. Security Issues
- All endpoints must have [Authorize] attribute (unless intentionally public)
- No hardcoded secrets, API keys, passwords in code
- No SQL injection risks (use EF Core parameterized queries only)
- JWT claims must be validated before use

### 3. Frontend Issues
- No Tailwind CSS classes inside html2canvas capture areas (use inline hex styles)
- No oklch colors in PDF generation areas
- All API calls must go through src/api/*.js files (not direct axios calls)
- No sensitive data stored beyond token + user object in localStorage

### 4. FutureCourse Specific
- Soft delete: use IsDeleted flag, never hard delete Users/Courses/QuizResults
- Audit logging: every mutating operation must call auditRepo.LogAsync()
- AI errors must show user-friendly messages (no stack traces to frontend)
- Groq model must be llama-3.1-8b-instant (not llama-3.3-70b-versatile)

### 5. General Code Quality
- No unused imports or variables
- No commented-out code blocks
- Primary constructor injection used (C# 12 style)
- Async/await used consistently (no .Result or .Wait())

## Output Format

```
REVIEW REPORT
─────────────────────────────
✅ Clean Architecture: PASS
⚠️  Security: 1 issue found
   → NotificationsController missing [Authorize]
✅ Frontend: PASS
✅ FutureCourse Rules: PASS
✅ Code Quality: PASS

Overall: ⚠️ FIX BEFORE PUSHING
```

Fix all issues found before proceeding to /push or /deploy.

## Usage

/review
