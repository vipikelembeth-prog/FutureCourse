---
type: decision
status: active
related: [[Architecture-Overview]] [[Architecture-Backend]]
---

# Decision: Use Clean Architecture

## Choice
4-layer Clean Architecture: API → Application → Core ← Infrastructure

## Why
- **Testability** — Business logic in Application layer, zero framework dependencies
- **Separation of concerns** — DB logic never leaks into controllers
- **Flexibility** — Can swap DB (PostgreSQL → MySQL) without touching business logic
- **Maintainability** — Clear where to put new code

## How It Works
```
API Layer         → thin controllers, HTTP concerns only
Application Layer → all business logic (services)
Core Layer        → entities, interfaces, DTOs (no dependencies)
Infrastructure    → EF Core, repositories, migrations
```

## Rule
Dependencies only point inward. Core knows nothing about EF Core, HTTP, or any framework.

## Date
2026-05-01
