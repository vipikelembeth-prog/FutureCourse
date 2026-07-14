---
description: Check recent production errors from Render logs
---

Fetch and analyze recent production logs from the FutureCourse Render deployment.

## Steps

### Step 1 — Fetch Render Logs
Open the Render dashboard logs URL:
```
https://dashboard.render.com
→ futurecourse (backend service)
→ Logs tab
```

Since Render logs can't be fetched via API without a Render API key,
instruct user to:
1. Open https://dashboard.render.com
2. Click on `futurecourse` service
3. Click `Logs` tab
4. Copy/paste recent errors here

### Step 2 — Analyze Pasted Logs
When user pastes logs, analyze for:

**Common FutureCourse errors:**
- `503` on /api/roadmap → Groq rate limit hit
- `503` on /api/chat → Groq rate limit hit  
- `500` on any endpoint → unhandled exception
- `401` on protected routes → JWT issue
- DB connection errors → Supabase connection pool exhausted
- Cold start delays → Render free tier sleeping

### Step 3 — Give Fix Recommendations
For each error found:
```
ERROR ANALYSIS
──────────────────────────────
🔴 /api/roadmap 503 × 5
   Cause: Groq llama-3.1-8b-instant rate limit
   Fix:   Roadmap is cached in DB — check if 
          QuizResult.ResultData has roadmap property
   
🟡 Cold start 30s delay × 3  
   Cause: Render free tier sleeps after 15 min
   Fix:   Upgrade to Render Starter ($7/month)
          OR add uptime monitor ping every 10 min
```

## Usage

/logs
