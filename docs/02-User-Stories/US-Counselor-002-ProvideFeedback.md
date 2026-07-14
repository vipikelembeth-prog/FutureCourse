---
id: US-Counselor-002
title: Provide Recommendation to Student
type: feature
status: completed
priority: high
related: [[API-Counselor]] [[US-Counselor-001-ViewStudents]] [[DB-CounselorRecommendation-Table]]
---

# US-Counselor-002: Provide Recommendation to Student

## User Story
As a **counselor**, I want to **write a recommendation for an assigned student**,
so that **they get guidance beyond the automated quiz results**.

## Acceptance Criteria
- [x] Counselor submits recommendation text (`POST /api/counselor/recommend/{studentId}`)
- [x] Student can view their counselor's recommendation (`GET /api/counselor/my-recommendations`)
- [x] Admin/Counselor/Student can all view a specific student's recommendations (`GET /api/counselor/recommendations/{studentId}`)
- [x] Recommendation is soft-deletable, has `CreatedAt` used for the staleness comparison in [[US-Counselor-001-ViewStudents]]

## Technical Details

**Backend:**
- Controller: `CounselorController`
- Table: `CounselorRecommendations` (CounselorId × StudentId, both FK → Users)

## Related
- [[API-Counselor]]
- [[US-Counselor-001-ViewStudents]]
- [[DB-CounselorRecommendation-Table]]
