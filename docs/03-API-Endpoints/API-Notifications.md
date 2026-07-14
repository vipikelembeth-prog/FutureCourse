---
type: api
status: active
related: [[DB-Notifications-Table]]
---

# API: Notifications

**Base Route:** `/api/notifications`
**Auth Required:** ✅ `[Authorize]` (any role)

---

## GET /api/notifications
**Purpose:** List the logged-in user's notifications

## GET /api/notifications/unread-count
**Purpose:** Count of unread notifications (for the bell-icon badge)

## PATCH /api/notifications/{id}/read
**Purpose:** Mark a single notification as read

## PATCH /api/notifications/read-all
**Purpose:** Mark all of the user's notifications as read

---

## Related
- [[DB-Notifications-Table]]
