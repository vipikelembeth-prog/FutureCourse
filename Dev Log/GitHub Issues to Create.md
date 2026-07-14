# GitHub Issues to Create

Copy each one into GitHub → Issues → New Issue

---

## Bugs

### Issue 1
**Title:** Radar chart shows 0% for all interest categories
**Label:** `bug`
**Body:**
```
**Symptom:** Student dashboard "Your Interest Profile" chart shows all categories as 0%.

**Root cause:** System.Text.Json does not serialize ValueTuple fields.
Category scores were stored as `{}` in the DB, so scores read back as 0.

**Fix applied:** QuizService.SubmitQuizAsync now converts to List<CategoryScoreDto> before serializing.

**Note:** Students who took the quiz before the fix must retake it to get correct scores.
```

---

### Issue 2
**Title:** Port 8443 already in use after restarting backend
**Label:** `bug`
**Body:**
```
**Symptom:** `dotnet run` fails with "Failed to bind to address https://127.0.0.1:8443: address already in use"

**Cause:** Killing dotnet.exe leaves FutureCourse.API.exe child process holding the port.

**Fix:** Run `taskkill /F /IM "FutureCourse.API.exe"` before restarting.
```

---

### Issue 3
**Title:** Swagger UI shows NetworkError on HTTPS
**Label:** `bug`
**Body:**
```
**Symptom:** Swagger UI returns TypeError: NetworkError when calling any endpoint.

**Cause:** ASP.NET Core dev certificate not trusted (happens after PostgreSQL reinstall).

**Fix:** Run `dotnet dev-certs https --trust` once, restart browser.
Or use http://localhost:8080/swagger instead of HTTPS.
```

---

## Features

### Issue 4
**Title:** Full-text search for courses (Fuse.js + PostgreSQL)
**Label:** `enhancement`
**Body:**
```
Implemented search across the platform:
- Admin → Manage Courses: Fuse.js instant search
- Admin → Manage Users: Fuse.js search + status filter
- Student → Browse Courses (/student/browse): Fuse.js + PostgreSQL FTS with 400ms debounce, category pill filters
- Backend: GET /api/courses/search?q= using ILike + ToTsVector/PlainToTsQuery
```

---

### Issue 5
**Title:** PDF download for quiz results
**Label:** `enhancement`
**Body:**
```
Students can download their career assessment as a PDF.
- Uses jspdf library
- PDF includes: header, student info, interest profile bars, top 3 course recommendations, counselor advice, quiz history
- Button visible on My Results page only when results exist
- File saved as {StudentName}_Career_Assessment.pdf
```

---

### Issue 6
**Title:** Student Browse Courses page
**Label:** `enhancement`
**Body:**
```
New page at /student/browse:
- Instant search with Fuse.js
- Category pill filters (Engineering, Medicine, Arts, etc.)
- Results link to CourseDetail page
- Added "Browse Courses" link to student navbar
```

---

## Documentation

### Issue 7
**Title:** Add PROJECT_DOCUMENTATION.md
**Label:** `documentation`
**Body:**
```
Created comprehensive project documentation at repo root covering:
- Platform overview and roles (Admin, Student, Counselor)
- Full feature list
- Quiz flow and recommendation logic
- Tech stack and architecture
- Security and deployment guide
- All page routes per role
```

---

## Upcoming / To Do

### Issue 8
**Title:** Integrate Redmine issue sync to Obsidian
**Label:** `enhancement`
**Body:**
```
Use Redmine REST API to pull work items and auto-create Obsidian notes per issue.
Requires: Redmine API key, mcp-redmine MCP server setup.
```

---

### Issue 9
**Title:** Counselor — assign students manually (Admin)
**Label:** `enhancement`
**Body:**
```
Admin should be able to manually assign a counselor to a student from the Manage Users page.
Currently assignment is automatic on quiz submission.
```

---

### Issue 10
**Title:** Email notification when student is approved
**Label:** `enhancement`
**Body:**
```
When Admin approves a pending student account, send an email notification to the student.
Stack: Use SendGrid or SMTP via .NET IEmailSender.
```
```

---

## How to add these to GitHub

1. Go to your GitHub repo → **Issues** tab
2. Click **New issue**
3. Paste the Title and Body from each issue above
4. Add the Label
5. Click **Submit new issue**
