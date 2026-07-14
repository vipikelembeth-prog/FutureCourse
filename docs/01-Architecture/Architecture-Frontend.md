---
type: architecture
status: active
---

# Frontend Architecture

## Stack
- **React 18** + Vite
- **React Router v6** (routing)
- **Axios** (HTTP client)
- **Recharts** (charts)
- **Fuse.js** (fuzzy search)
- **React Hot Toast** (notifications)
- **jsPDF** (PDF export)

## Folder Structure

```
src/
├── api/             ← One file per backend resource
│   ├── axios.js     ← Base config + interceptors
│   ├── auth.js
│   ├── users.js
│   ├── quiz.js
│   ├── courses.js
│   ├── counselor.js
│   └── dashboard.js
├── context/
│   └── AuthContext.jsx   ← Global auth state
├── components/
│   └── Navbar.jsx        ← Role-aware nav
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── admin/
│   ├── student/
│   └── counselor/
└── utils/
    └── generateResultPDF.js
```

## Auth Flow

```
Login → JWT stored in localStorage
  ↓
Axios interceptor adds token to every request
  ↓
401 response → clear localStorage → redirect /login
  ↓
PrivateRoute checks user.role → correct dashboard
```

## Pages by Role

### Admin (4 pages)
- [[Page-AdminDashboard]] — Stats, charts, activity
- [[Page-ManageUsers]] — Approve/reject/assign counselor
- [[Page-ManageCourses]] — Create/delete courses
- [[Page-ViewResults]] — All quiz results

### Student (5 pages)
- [[Page-StudentDashboard]] — Radar chart, recommendations
- [[Page-TakeQuiz]] — 15-question quiz flow
- [[Page-MyResults]] — Quiz history, PDF download
- [[Page-BrowseCourses]] — Search, filter, explore
- [[Page-CourseDetail]] — Full course info + colleges

### Counselor (2 pages)
- [[Page-CounselorDashboard]] — Student overview
- [[Page-MyStudents]] — Student details + recommendations

## Key Patterns
- `AuthContext` provides `user`, `token`, `login()`, `logout()`
- `PrivateRoute` wraps protected routes with role check
- Vite proxy: `/api/*` → `http://localhost:8080` in dev
- Fuse.js + server search combined with deduplication

## Related
- [[Architecture-Overview]]
- [[API-Auth]]
- [[Decision-UseJWT]]
