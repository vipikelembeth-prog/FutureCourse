---
description: Add a new EF Core migration to FutureCourse.Infrastructure
---

Add a new Entity Framework Core migration to the FutureCourse project.

## Steps

1. Run the migration command:
   ```
   cd backend/FutureCourse.Infrastructure
   dotnet ef migrations add $ARGUMENTS --startup-project ../FutureCourse.API
   ```
2. Confirm migration files were created in `Migrations/` folder
3. Run dotnet build to verify no compile errors
4. Remind user to push migration files to GitHub using /push

## Important Rules

- Migration name must be PascalCase (e.g. AddNotificationsTable)
- If $ARGUMENTS is empty, ask user for migration name
- HostAbortedException in output is NORMAL — not an error
- "Done. To undo this action, use 'ef migrations remove'" = success

## Usage

/migrate MigrationNameHere
