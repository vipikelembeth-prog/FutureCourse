---
type: api
status: active
related: [[API-Quiz]] [[Decision-UseJWT]]
---

# API: AI Features (Groq — llama-3.1-8b-instant)

Four controllers, each calling Groq directly for a distinct student-facing feature. All require `[Authorize]`; most are Student-only.

---

## POST /api/chat
**Controller:** `ChatController` — **Roles:** Student
**Purpose:** Chat with "Edu", an AI career advisor bot with the student's quiz result injected as system-prompt context
**Request:** `{ message, history[] }` (last 10 messages sent for continuity)
**Response:** `{ reply }`

---

## GET /api/resume
**Controller:** `ResumeController` — **Roles:** Student
**Purpose:** Generate resume data from the student's latest quiz result — career objective via Groq, plus interest profile, recommended career paths, target exams, skills to learn
**Frontend:** rendered client-side, PDF export via jsPDF + html2canvas (inline hex styles only — see [[Decision-SoftDelete]] adjacent frontend rules)

---

## GET /api/roadmap
**Controller:** `RoadmapController` — **Roles:** Student
**Purpose:** Return a 4-5 phase study roadmap generated from the student's latest quiz result. Cached on the `QuizResult` row after first generation; regenerated on demand if absent
**Requires:** student must have taken the quiz (404 otherwise)

---

## POST /api/collegefinder/search
**Controller:** `CollegeFinderController` — **Roles:** any authenticated user
**Purpose:** AI-generated list of 8 real Indian colleges matching filters
**Request:** `{ course, state, exam, type, query }`
**Notes:** strips markdown fencing from the Groq response before JSON parsing; no service layer, Groq called directly in the controller

---

## Related
- [[API-Quiz]] — source of the quiz-result context these features build on
- [[DB-QuizResult-Table]]
