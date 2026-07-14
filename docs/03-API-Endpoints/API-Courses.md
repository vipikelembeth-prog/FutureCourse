---
type: api
status: active
related: [[DB-Course-Table]] [[DB-CollegeSuggestion-Table]]
---

# API: Courses

**Base Route:** `/api/courses`  
**Auth Required:** ✅ JWT Required

---

## GET /api/courses
**Roles:** All authenticated  
**Purpose:** Get all courses

---

## GET /api/courses/search?q={query}
**Roles:** All authenticated  
**Purpose:** Full-text search across course name, stream, college names  
**Query Param:** `q` — search string

---

## GET /api/courses/{id}
**Roles:** All authenticated  
**Purpose:** Get a single course with all college suggestions

**Response:**
```json
{
  "id": 1,
  "name": "Computer Science Engineering",
  "description": "...",
  "category": "Engineering",
  "stream": "Science",
  "salaryRange": "8-25 LPA",
  "colleges": [
    { "name": "IIT Bombay", "location": "Mumbai", "ranking": 1 }
  ]
}
```

---

## POST /api/courses
**Roles:** Admin only  
**Purpose:** Create a new course with college suggestions

**Request Body:**
```json
{
  "name": "Computer Science Engineering",
  "description": "...",
  "category": "Engineering",
  "stream": "Science",
  "salaryRange": "8-25 LPA",
  "colleges": [
    { "name": "IIT Bombay", "location": "Mumbai", "ranking": 1 }
  ]
}
```

---

## DELETE /api/courses/{id}
**Roles:** Admin only  
**Purpose:** Soft-delete a course (`IsDeleted = true`)  
**Audit:** Logged with adminId

---

## Related
- [[DB-Course-Table]]
- [[Page-ManageCourses]]
- [[Page-BrowseCourses]]
- [[Page-CourseDetail]]
