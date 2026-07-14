---
type: database
status: active
related: [[DB-Schema]] [[API-Quiz]] [[US-003-TakeQuiz]]
---

# DB: QuizResult Table

## Schema

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| Id | int | PK, Auto-increment | |
| StudentId | int | FK → Users.Id | |
| ResultData | string | Required | JSON blob |
| TakenAt | DateTime | Auto | |
| IsDeleted | bool | Default: false | Soft delete |

## ResultData JSON Structure

```json
{
  "categoryScores": {
    "Math": 9,
    "Biology": 3,
    "Arts": 6,
    "Language": 3,
    "Business": 3
  },
  "recommendations": [
    {
      "courseId": 1,
      "courseName": "Computer Science Engineering",
      "matchPercentage": 90,
      "category": "Engineering"
    }
  ]
}
```

## Important Behaviour
- Previous result is **soft-deleted** when student retakes quiz
- Only the latest (non-deleted) result is "active"
- All historical attempts are retrievable via `IsDeleted = true` query

## Relationships
```
QuizResult → User (Student)
```

## Related
- [[API-Quiz]]
- [[DB-QuizQuestion-Table]]
- [[DB-Users-Table]]
- [[US-003-TakeQuiz]]
