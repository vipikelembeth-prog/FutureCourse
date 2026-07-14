---
id: US-Admin-002
title: Manage Courses (CRUD)
type: feature
status: completed
priority: medium
related: [[API-Courses]] [[DB-Course-Table]]
---

# US-Admin-002: Manage Courses

## User Story
As an **admin**, I want to **create, search, and delete courses**,
so that **the catalog stays accurate and quiz recommendations stay relevant**.

## Acceptance Criteria
- [x] Admin can create a course (`POST /api/courses`) — audit logged
- [x] Admin can soft-delete a course (`DELETE /api/courses/{id}`) — audit logged, `IsDeleted = true`
- [x] Any authenticated user can list/search/view courses (`GET /api/courses`, `/search`, `/{id}`)
- [x] `GET /api/courses/ai-popular` returns AI-recommended popular courses (Groq)
- [x] Course seeding at startup is additive — checks by name, only inserts missing courses, safe on an existing DB

## Technical Details

**Backend:**
- Controller: `CoursesController`
- Table: `Courses` — has `Stream` field (Science-PCM/PCB, Commerce, Arts, Design), soft delete
- Seeder: `DataSeeder.SeedAsync()`

**Frontend:**
- Page: `ManageCourses.jsx`

## Related
- [[API-Courses]]
- [[DB-Course-Table]]
