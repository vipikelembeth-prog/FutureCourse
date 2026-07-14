---
type: database
status: active
related: [[DB-Schema]] [[API-Courses]]
---

# DB: Course Table

## Schema

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| Id | int | PK | |
| Name | string | Required | e.g. "Computer Science Engineering" |
| Description | string | Required | |
| Category | enum | Required | Engineering, Medicine, Arts, Commerce, Science, Law, Design |
| Stream | string | Required | e.g. "Science", "Commerce" |
| SalaryRange | string | Required | e.g. "8-25 LPA" |
| CreatedAt | DateTime | Auto | |
| UpdatedAt | DateTime | Auto | |
| IsDeleted | bool | Default: false | Soft delete |

## CourseCategory Enum
```
Engineering = 1
Medicine = 2
Arts = 3
Commerce = 4
Science = 5
Law = 6
Design = 7
```

## Relationships
```
Course ──< CollegeSuggestion
```

## Seed Data
Course seeding is **additive** — checks by course name, adds only missing courses. Safe to run on existing database.

## Quiz → Course Category Mapping
```
Math      → Engineering, Science
Biology   → Medicine
Arts      → Arts, Design
Language  → Law
Business  → Commerce
```

## Related
- [[API-Courses]]
- [[DB-CollegeSuggestion-Table]]
- [[DB-Schema]]
