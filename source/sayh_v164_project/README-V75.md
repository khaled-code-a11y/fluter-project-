# SAYH V75 — Atomic gift recipient reassignment and rescheduling

Added `salonGiftAmend` Firebase callable (manager only, App Check, Auth), actions `reassignRecipient` and `reschedule`. Reassignment deletes old recipient projection and creates safe new projection in same Firestore transaction as canonical gift revision; rescheduling updates booking, projection and gift revision in one transaction. Both return to `awaiting_recipient`, requiring fresh acceptance. Payment-stage gifts cannot be amended. All transaction reads precede writes.

## Limitations
This does not automatically deliver notifications; reassignment should trigger a separate trusted notification pipeline. A change to the canonical booking recipient identity (if a separate field exists) is not included, pending full booking schema review. Ensure all other gift writers use the same transaction/revision discipline. Firebase Emulator and Flutter SDK tests not run. Local mock tests do not model real Firestore concurrency.
