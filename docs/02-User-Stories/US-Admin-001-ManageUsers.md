---
id: US-Admin-001
title: Approve/Reject Student Registrations
type: feature
status: completed
priority: high
related: [[API-Users]] [[DB-Users-Table]] [[US-001-UserRegistration]]
---

# US-Admin-001: Manage Users (Approve/Reject)

## User Story
As an **admin**, I want to **approve or reject pending student/counselor registrations**,
so that **only vetted users can log in**.

## Acceptance Criteria
- [x] Admin sees a list of pending users (`GET /api/users/pending`)
- [x] Admin can approve (`PUT /api/users/{id}/approve`) or reject (`PUT /api/users/{id}/reject`)
- [x] Only `Status = Approved` users can log in
- [x] Admin can list all users, students, or counselors separately
- [x] Every approve/reject action writes an `AuditLog` entry

## Technical Details

**Backend:**
- Controller: `UsersController`
- Endpoints: `GET /api/users`, `GET /api/users/pending`, `GET /api/users/students`, `GET /api/users/counselors`, `PUT /api/users/{id}/approve`, `PUT /api/users/{id}/reject`
- All Admin-only except `students` (also Counselor)

**Frontend:**
- Page: `ManageUsers.jsx`

## Related
- [[API-Users]]
- [[DB-Users-Table]]
- [[US-001-UserRegistration]]
