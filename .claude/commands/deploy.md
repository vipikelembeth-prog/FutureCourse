---
description: Full deployment pipeline — build, review, update memory, push to GitHub
---

Run the complete FutureCourse deployment pipeline.

## Pipeline Steps

### Step 1 — Build Check
```
cd "D:\Fun Project"
dotnet build FutureCourse.sln
```
- If build FAILS → stop immediately, report all errors, do NOT continue
- If build SUCCEEDS → continue to Step 2

### Step 2 — Code Review
Run the same checks as /fc-review:
- Clean Architecture violations
- Security issues
- Frontend oklch/html2canvas issues
- FutureCourse specific rules
- If issues found → stop, report, do NOT push
- If review passes → continue to Step 3

### Step 3 — Update Memory
- Update `C:\Users\vipin.kelembeth\.claude\projects\d--Fun-Project\memory\work-done.md`
- Add all features/fixes completed in this session
- Continue to Step 4

### Step 4 — Push to GitHub
- Read PAT from memory/github-pat.md
- Push ALL modified files to `vipinkelembeth/FutureCourse` main branch
- Commit message: $ARGUMENTS
- Report push results

### Step 5 — Confirm Deployment
Report:
```
✅ Deployment initiated!

GitHub: pushed to main branch
Render: auto-deploying in 2-3 minutes

Frontend: https://futurecourse-ui.onrender.com
Backend:  https://futurecourse.onrender.com
Swagger:  https://futurecourse.onrender.com/swagger
```

## Usage

/deploy "description of what was built"
