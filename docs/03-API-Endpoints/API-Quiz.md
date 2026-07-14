---
type: api
status: active
related: [[DB-QuizResult-Table]] [[DB-QuizQuestion-Table]] [[US-003-TakeQuiz]]
---

# API: Quiz

**Base Route:** `/api/quiz`  
**Auth Required:** ✅ JWT Required

---

## GET /api/quiz/questions
**Roles:** Student only  
**Purpose:** Get all 25 quiz questions with answer options (cached 24h, key `quiz:questions:{level}`)

**Response:**
```json
[{
  "id": 1,
  "questionText": "...",
  "category": "Math",
  "orderNumber": 1,
  "options": [
    { "id": 1, "optionText": "...", "score": 3 },
    { "id": 2, "optionText": "...", "score": 1 },
    { "id": 3, "optionText": "...", "score": 0 }
  ]
}]
```

---

## POST /api/quiz/submit
**Roles:** Student only  
**Purpose:** Submit quiz answers, get recommendations

**Request Body:**
```json
{
  "answers": [
    { "questionId": 1, "selectedOptionId": 3 }
  ]
}
```

**Response:**
```json
{
  "resultId": 42,
  "categoryScores": {
    "Math": 9, "Biology": 3, "Arts": 6, "Language": 3, "Business": 3
  },
  "recommendations": [
    { "courseId": 1, "courseName": "Engineering", "matchPercentage": 90 }
  ]
}
```

**How Scoring Works:**
1. Each answer has a score: 0, 1, or 3
2. Scores accumulate per stream (5 streams: Science-PCM, Science-PCB, Commerce, Humanities, Design — 5 questions each, max 15 per stream)
3. Streams ordered by match %; top stream gets 2 recommendation slots, others get 1 (max 3 total)
4. Top matching courses returned as recommendations, backfilled from top stream if slots remain
5. Previous result soft-deleted (only latest is active)
6. Audit log entry created; confirmation email sent
7. AI insight (Groq) and study roadmap generated/stored alongside the result

---

## GET /api/quiz/results/my
**Roles:** Student only  
**Purpose:** Get logged-in student's own quiz results

---

## GET /api/quiz/results
**Roles:** Admin only  
**Purpose:** Get all students' quiz results

---

## GET /api/quiz/results/student/{studentId}
**Roles:** Admin, Counselor  
**Purpose:** Get a specific student's results

---

## POST /api/quiz/regenerate
**Roles:** Admin only  
**Purpose:** Regenerate the full 25-question set via Groq AI (used when refreshing question quality/wording)

---

## Related
- [[US-003-TakeQuiz]]
- [[DB-QuizResult-Table]]
- [[DB-QuizQuestion-Table]]
- [[Page-TakeQuiz]]
- [[Page-MyResults]]
