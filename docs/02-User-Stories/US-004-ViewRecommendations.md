---
id: US-004
title: View Course Recommendations
type: feature
status: completed
priority: high
related: [[US-003-TakeQuiz]] [[API-Quiz]] [[DB-QuizResult-Table]] [[DB-Course-Table]]
---

# US-004: View Course Recommendations

## User Story
As a **student**, I want to **see my top course recommendations after taking the quiz**,
so that **I know which streams/courses fit my interests**.

## Acceptance Criteria
- [x] Results page shows top 3 course recommendations with match %
- [x] Each recommendation shows course name, category, salary range, top colleges
- [x] Category scores shown per stream (Science-PCM, Science-PCB, Commerce, Humanities, Design)
- [x] AI-generated insight text shown alongside scores (Groq)
- [x] Student can view a 5-phase study roadmap generated from the same result ([[API-AI-Features]])
- [x] Only the latest (non-deleted) result is shown; older results are soft-deleted on retake

## Technical Details

**Backend:**
- Endpoint: `GET /api/quiz/results/my`
- Service: `QuizService.MapToRecommendations()` — builds `CourseRecommendationDto[]` from stored `ResultData` JSON
- Result also feeds `GET /api/roadmap` and `GET /api/resume`

**Frontend:**
- Page: `MyResults.jsx`
- Reads latest result from `getQuizResults()` (`src/api/quiz.js`)

## Related
- [[US-003-TakeQuiz]]
- [[API-Quiz]]
- [[API-AI-Features]]
- [[DB-QuizResult-Table]]
- [[DB-Course-Table]]
