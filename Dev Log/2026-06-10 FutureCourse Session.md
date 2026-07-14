# Dev Log — FutureCourse Session
**Date:** 2026-06-10

---

## Features Implemented

### Fuse.js + PostgreSQL Full-Text Search
- Installed `fuse.js` in frontend
- Admin → Manage Courses: instant search bar using Fuse.js
- Admin → Manage Users: Fuse.js search + status filter buttons
- Student → Browse Courses (`/student/browse`): new page with Fuse.js instant search + PostgreSQL FTS (400ms debounce), category pill filters, links to CourseDetail
- Backend: added `GET /api/courses/search?q=` endpoint using `ILike` + `ToTsVector/PlainToTsQuery`
- Added "Browse Courses" link to student navbar

### PDF Download — Quiz Results
- Installed `jspdf` in frontend
- Created `src/utils/generateResultPDF.js` — styled PDF with header, student info, interest profile bars, top 3 recommendations, counselor advice, quiz history
- Added "Download PDF Report" button to `MyResults.jsx`
- PDF saved as `{StudentName}_Career_Assessment.pdf`

### Single Database Config
- Removed `appsettings.Development.json`
- Updated `appsettings.json` to use `futurecourse_dev`
- One config file, one database

### Project Documentation
- Created `PROJECT_DOCUMENTATION.md` at repo root — meeting-ready overview of all features, roles, tech stack, architecture, quiz flow, and deployment

---

## Bugs Fixed

### Radar Chart Always Showing 0%
- **Symptom:** Student dashboard interest profile chart showed all categories as 0
- **Root cause:** `System.Text.Json` does not serialize `ValueTuple` fields — scores stored as `{}` in DB
- **Fix:** Converted to `List<CategoryScoreDto>` before serializing in `QuizService.SubmitQuizAsync`
- **Note:** Students must retake the quiz to get correct scores for old results

### Port 8443 Already In Use
- **Cause:** `dotnet.exe` being killed leaves `FutureCourse.API.exe` child process holding the port
- **Fix:** `taskkill /F /IM "FutureCourse.API.exe"`

### Swagger NetworkError on HTTPS
- **Cause:** Dev certificate untrusted after PostgreSQL reinstall
- **Fix:** `dotnet dev-certs https --trust`, then restart browser. Or use `http://localhost:8080/swagger`

---

## Stack Reminder
- Backend: .NET 9 / ASP.NET Core → `http://localhost:8080`
- Frontend: React 18 + Vite → `http://localhost:5173`
- DB: PostgreSQL (`futurecourse_dev`)
- Auth: JWT in `localStorage`
