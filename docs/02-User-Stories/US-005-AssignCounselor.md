---
id: US-005
title: Assign Student to Counselor
type: feature
status: completed
priority: medium
related: [[API-Counselor]] [[DB-CounselorAssignment-Table]] [[US-Counselor-001-ViewStudents]]
---

# US-005: Assign Student to Counselor

## User Story
As a **student**, I want to **be assigned a counselor**,
so that **I can receive personalized guidance beyond the automated recommendations**.

## Acceptance Criteria
- [x] Counselor can self-assign a student (`POST /api/counselor/assign/{studentId}`)
- [x] Admin can assign any student to any counselor (`POST /api/counselor/assign/{counselorId}/student/{studentId}`)
- [x] Assignment is soft-deletable (`CounselorAssignment.IsDeleted`)
- [x] Student can see their assigned counselor's recommendations via `GET /api/counselor/my-recommendations`
- [x] Audit log entry created on assignment

## Technical Details

**Backend:**
- Controller: `CounselorController`
- Table: `CounselorAssignments` (UserId × CounselorId, both FK → Users)

**Frontend:**
- Counselor side: `MyStudents.jsx` — shows assigned students, staleness indicator if student retook the quiz after the counselor's last saved recommendation (`studentRetookAfterRec` boolean comparing `latestResult.takenAt` vs `myRec.createdAt`)

## Related
- [[API-Counselor]]
- [[DB-CounselorAssignment-Table]]
- [[US-Counselor-001-ViewStudents]]
