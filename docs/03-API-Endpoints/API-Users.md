---
type: api
status: active
related: [[DB-Users-Table]] [[Architecture-Backend]]
---

# API: Users

**Base Route:** `/api/users`  
**Auth Required:** ✅ JWT Required

---

## GET /api/users
**Roles:** Admin only  
**Purpose:** Get all users

**Response:**
```json
[{ "id": 1, "fullName": "...", "email": "...", "role": "Student", "status": "Active" }]
```

---

## GET /api/users/pending
**Roles:** Admin only  
**Purpose:** Get users awaiting approval

---

## GET /api/users/students
**Roles:** Admin, Counselor  
**Purpose:** Get all students

---

## GET /api/users/counselors
**Roles:** Admin only  
**Purpose:** Get all counselors

---

## PUT /api/users/{id}/approve
**Roles:** Admin only  
**Purpose:** Approve a pending user → sets `Status = Active`  
**Audit:** Logged with adminId

---

## PUT /api/users/{id}/reject
**Roles:** Admin only  
**Purpose:** Reject a pending user → sets `Status = Rejected`  
**Audit:** Logged with adminId

---

## Related
- [[DB-Users-Table]]
- [[Page-ManageUsers]]
