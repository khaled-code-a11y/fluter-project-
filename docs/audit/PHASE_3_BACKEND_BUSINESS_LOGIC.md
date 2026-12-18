# Phase 3 — Backend Business Logic & Locking Audit

- **Booking & Availability (`buildSalonAvailableSlots`, `POST /api/bookings`)**: Uses `Asia/Riyadh` salon timezone, validates active services/employees, enforces `withSalonLock`, and prevents double booking and past-date/closed-day reservations.
- **Cancellation Consistency (`POST /api/bookings/:id/cancel`)**: Implements immediate V164 cancellation (`status: 'cancelled'`), 15-minute anti-spam cooldown, queue sync (`syncSalonQueueState`), disk persistence, and `409` on repeated cancellation.
- **Quick Approval (`POST /api/reception/approve`)**: Protected by `requireWorkshopAccess` + `withSalonLock`, verifies deposit confirmation when required, blocks `cancelled`/`rejected` (`409`) and duplicate approvals (`400`), and synchronizes customer + queue state.
- **Queue, Offers, Portfolio & Subscriptions**: Protected by `requireWorkshopAccess` and `withSalonLock`, enforcing per-plan limits (`checkSalonLimit`, `checkSalonFeature`) and admin-only moderation/approvals (`requireAdminPermission`).
