# SAYH V141 — Atomic multi-service booking requests

Adds `customerMultiBookingCreate` (Firebase Functions v2 callable) supporting 2–8 distinct services in one atomic Firestore transaction. Verified auth UID only, App Check, same-salon active-service checks, 14-day advance validation, group record and per-service pending booking records. Each service retains its own independent booking and queue; no queue number allocated before salon approval. Optional total price snapshot is written only when all services publish integer `priceHalalas`; existing price field names must be verified before relying on it.

Five local unit tests passed. Firebase Emulator and production tests NOT run. No deployment. Important follow-up: group-level approval/edit/cancellation coordination and UI integration remain incomplete. Existing V140 single-service endpoint is unchanged.
