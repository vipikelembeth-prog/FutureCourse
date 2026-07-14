---
id: US-003
title: Take Interest Quiz
type: feature
status: completed
priority: high
related: [[API-Quiz]] [[DB-QuizResult-Table]] [[DB-QuizQuestion-Table]] [[Page-TakeQuiz]]
---

# US-003: Take Interest Quiz

> **Updated:** quiz was expanded from 15 to 25 questions with a new Design/Creative Arts stream. Original 15-question version described below is superseded.

## User Story
As a **student**, I want to **take a 25-question interest quiz**,
so that **I receive personalized course recommendations**.

## Acceptance Criteria
- [x] Quiz has 25 questions across 5 streams (Science-PCM, Science-PCB, Commerce, Humanities, Design) — 5 questions each, OrderNumber 1-25
- [x] Each question has 3 answer options scored 0, 1, or 3
- [x] Student sees one question at a time with progress bar
- [x] Student can go back to previous questions
- [x] All questions must be answered before submitting
- [x] Results show top 3 course recommendations with match %
- [x] Previous result is replaced (soft-deleted) on retake
- [x] Result saved to database as JSON, includes AI insight + study roadmap
- [x] `DataSeeder` auto-detects old 15-question sets (no "Design" category present) and reseeds the new 25-question set on startup
- [x] Admin can trigger AI regeneration of the full question set via `POST /api/quiz/regenerate` (Groq)

## Scoring Algorithm
```
1. Student answers 25 questions (5 per stream: Science-PCM, Science-PCB, Commerce, Humanities, Design)
2. Scores accumulate per stream (max 15 each, 3 questions can also map via legacy category names)
3. Streams ordered by match % — top stream gets 2 recommendation slots, others get 1 (max 3 total)
4. Courses filtered by matching stream/category, duplicates avoided, remaining slots backfilled from top stream
5. Match % = (score / maxScore) * 100
6. Result JSON includes: categoryScores, recommendations, aiInsight (Groq), roadmap (5-phase, generated on demand if absent)
```

Legacy category names (Math, Biology, Arts, Language, Business, etc.) still map into the 5 streams for backward compatibility — see `QuizService` category→stream dictionary.

## Related
- [[API-Quiz]]
- [[DB-QuizResult-Table]]
- [[DB-QuizQuestion-Table]]
- [[Page-TakeQuiz]]
- [[Page-MyResults]]
