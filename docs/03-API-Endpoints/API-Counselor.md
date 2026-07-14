---
type: api
status: active
related: [[DB-CounselorAssignment-Table]] [[DB-CounselorRecommendation-Table]]
---

# API: Counselor

**Base Route:** `/api/counselor`  
**Auth Required:** ✅ JWT Required

---

## GET /api/counselor/my-students
**Roles:** Counselor  
**Purpose:** Get all students assigned to the logged-in counselor

---

## POST /api/counselor/assign/{studentId}
**Roles:** Counselor, Admin  
**Purpose:** Self-assign a student (counselor assigns themselves)

---

## POST /api/counselor/assign/{counselorId}/student/{studentId}
**Roles:** Admin only  
**Purpose:** Admin assigns a specific student to a specific counselor

---

## POST /api/counselor/recommend/{studentId}
**Roles:** Counselor  
**Purpose:** Add a career recommendation for a student

**Request Body:**
```json
{ "recommendation": "Based on your quiz results, I recommend..." }
```

---

## GET /api/counselor/my-recommendations
**Roles:** Student  
**Purpose:** Get all recommendations for the logged-in student

---

## GET /api/counselor/recommendations/{studentId}
**Roles:** Student, Counselor, Admin  
**Purpose:** Get recommendations for a specific student

---

## Related
- [[DB-CounselorAssignment-Table]]
- [[DB-CounselorRecommendation-Table]]
- [[Page-MyStudents]]
- [[Page-CounselorDashboard]]
