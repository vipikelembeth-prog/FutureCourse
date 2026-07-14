# Bug #2 — Port 8443 Already In Use After Restarting Backend

**Status:** ✅ Fixed
**GitHub Issue:** #2
**Date Fixed:** 2026-06-10

---

## Symptom
`dotnet run` fails with:
```
Failed to bind to address https://127.0.0.1:8443: address already in use
```

## Root Cause
Killing `dotnet.exe` does NOT kill the child process `FutureCourse.API.exe`.
The `.exe` keeps the port locked.

## Fix
Run this before restarting the backend:
```powershell
taskkill /F /IM "FutureCourse.API.exe"
```
Or use **Ctrl+C** in the original terminal instead of closing the window.
