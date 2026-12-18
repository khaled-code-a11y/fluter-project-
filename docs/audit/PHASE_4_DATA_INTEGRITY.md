# Phase 4 — Storage & Data Integrity

- **JSON Persistence**: Implemented `atomicWriteJsonSync(filePath, data)` in `server.js`, writing to `${filePath}.tmp.${process.pid}.${Date.now()}` followed by `fs.renameSync` to prevent partial/corrupted writes on `bookings.json`, `salons.json`, and `owner_auth.json`.
- **In-Memory + Disk Sync**: Protected by `withSalonLock(salonId, ...)` for concurrent booking, queue reset, offer featuring, and subscription upgrade transactions (including atomic rollback on subscription activation failure).
- **Private Data Isolation**: `owner_auth.json` is excluded from `/api/state` and `.gitignore`d; receipt directories under `/uploads/upgrade_receipts` and `/uploads/booking_receipts` return `403` directly and are served only via authenticated `/api/upgrade-receipts/*` and `/api/booking-receipts/*`.
