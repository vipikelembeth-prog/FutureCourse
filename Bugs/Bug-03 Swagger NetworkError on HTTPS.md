# Bug #3 — Swagger UI Shows NetworkError on HTTPS

**Status:** ✅ Fixed
**GitHub Issue:** #3
**Date Fixed:** 2026-06-10

---

## Symptom
Swagger UI shows `TypeError: NetworkError` when calling any endpoint.

## Root Cause
ASP.NET Core dev certificate not trusted — happens after PostgreSQL reinstall resets the Windows certificate store.

## Fix
Run once in terminal:
```powershell
dotnet dev-certs https --trust
```
Then restart the browser.

**Or** use HTTP instead of HTTPS:
```
http://localhost:8080/swagger
```
