# Bug #1 — Radar Chart Shows 0% for All Interest Categories

**Status:** ✅ Fixed
**GitHub Issue:** #1
**Date Fixed:** 2026-06-10

---

## Symptom
Student dashboard "Your Interest Profile" radar/hexagon chart shows all categories as 0%.

## Root Cause
`QuizService.SubmitQuizAsync` stored category scores as `Dictionary<string, (int score, int max)>`.
`System.Text.Json` does NOT serialize ValueTuple fields (only properties), so each entry was stored as `{}` in the DB. When read back, scores defaulted to 0.

## Fix
**File:** `backend/FutureCourse.Application/Services/QuizService.cs`
- `SubmitQuizAsync` now converts to `List<CategoryScoreDto>` before serializing
- `ParseResult` handles both new array format and legacy object format

## Note
Students who took the quiz before this fix must **retake the quiz** to get correct scores.
