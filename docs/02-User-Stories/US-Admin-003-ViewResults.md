---
id: US-Admin-003
title: View All Quiz Results
type: feature
status: completed
priority: low
related: [[API-Quiz]] [[DB-QuizResult-Table]]
---

# US-Admin-003: View All Quiz Results

## User Story
As an **admin**, I want to **see every student's quiz results**,
so that **I can monitor platform usage and outcomes**.

## Acceptance Criteria
- [x] Admin can list all quiz results (`GET /api/quiz/results`)
- [x] Admin dashboard shows aggregate metrics (`GET /api/dashboard/admin`)
- [x] Each result shows category scores, recommendations, and submission date

## Technical Details

**Backend:**
- Controllers: `QuizController` (`GET /api/quiz/results`, Admin only), `DashboardController` (`GET /api/dashboard/admin`)

**Frontend:**
- Pages: `ViewResults.jsx`, `AdminDashboard.jsx`

## Related
- [[API-Quiz]]
- [[DB-QuizResult-Table]]
