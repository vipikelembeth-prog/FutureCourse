---
id: US-Counselor-001
title: View Assigned Students
type: feature
status: completed
priority: high
related: [[API-Counselor]] [[US-005-AssignCounselor]] [[DB-CounselorAssignment-Table]]
---

# US-Counselor-001: View Assigned Students

## User Story
As a **counselor**, I want to **see the list of students assigned to me and their quiz results**,
so that **I can give informed, personalized advice**.

## Acceptance Criteria
- [x] Counselor sees assigned students (`GET /api/counselor/my-students`)
- [x] Counselor can view a specific student's quiz results (`GET /api/quiz/results/student/{id}`)
- [x] UI flags when a student retook the quiz after the counselor's last saved recommendation — orange dot, banner, and a read-only "saved recommendation" card until the counselor updates their advice
- [x] Staleness check: `latestResult.takenAt > myRec.createdAt`

## Technical Details

**Frontend:**
- Page: `MyStudents.jsx` — `studentRetookAfterRec` boolean drives the staleness UI

## Related
- [[API-Counselor]]
- [[US-005-AssignCounselor]]
- [[DB-CounselorAssignment-Table]]
