# SAYH V151 — guarded employee administration (partial)

Added `salonEmployeeManage` Firebase callable with App Check, Firebase auth UID, server-side owner/manager membership, strict request allowlist, revision-based concurrency control, and validation that assigned services are active in the same salon. Existing active employee service assignments cannot be removed or disabled until a booking-safe migration is implemented. Reception may view/manage bookings but cannot change employee master data in this initial implementation.

This is **not** a complete employee-management dashboard: display UI, shifts/working hours management, employee reassignment, safe disablement, Firestore security rule review, and Firebase Emulator tests remain pending. Tests: `node --test functions/salon-employee-manage-v151.test.cjs` (8 local tests).
