---
description: Plan and start a new feature following FutureCourse architecture
---

Start a new feature for FutureCourse the right way — check history, plan, confirm before coding.

## Steps

### Step 1 — Check If Already Built
- Read `C:\Users\vipin.kelembeth\.claude\projects\d--Fun-Project\memory\work-done.md`
- Search for similar feature
- If already exists → inform user and stop
- If not exists → continue

### Step 2 — Read Architecture Rules
- Read `D:\Fun Project\CLAUDE.md`
- Note Clean Architecture layers
- Note relevant patterns (soft delete, audit log, JWT auth)

### Step 3 — Plan the Feature
Generate a plan:

```
FEATURE PLAN: {feature name}
──────────────────────────────────────

BACKEND CHANGES:
  New files:
    - Core/Entities/XxxEntity.cs
    - Core/Interfaces/IXxxRepository.cs
    - Infrastructure/Repositories/XxxRepository.cs
    - API/Controllers/XxxController.cs
  
  Modified files:
    - Infrastructure/Data/AppDbContext.cs
    - API/Program.cs
  
  Migration needed: Yes/No
    Name: AddXxxTable

FRONTEND CHANGES:
  New files:
    - src/pages/{role}/Xxx.jsx
    - src/api/xxx.js
  
  Modified files:
    - src/App.jsx (add route)
    - src/components/Sidebar.jsx (add nav link)

ESTIMATED EFFORT: X hours
```

### Step 4 — Ask Confirmation
Show the plan and ask:
"Shall I proceed with this implementation?"

Only start coding after user confirms YES.

## Usage

/newfeature "description of what you want to build"
