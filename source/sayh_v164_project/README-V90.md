# SAYH V90 — recipient gift inbox

Adds `functions/gift-inbox-v90.cjs` and Firebase callable `recipientGiftInbox` to provide a bounded, server-validated recipient inbox. Requires Firebase Authentication and App Check. Accepts `{limit?: 1..10, cursor?: bookingId}` and returns `{items, nextCursor}`. It scans up to 10 projections per page, verifies current recipient ownership and matching gift revision, and returns only allowlisted safe fields. Stale records are skipped but consume scan slots, and the cursor advances past scanned entries. No broad client-side list access is granted.

Security and cost notes: the endpoint makes up to 11 projection query reads and 10 authoritative gift reads per page (depending on Firestore accounting and returned records); it is not free. Query occurs before the verification transaction; emulator tests and production integration review are still required. An empty `items` page can have a non-null `nextCursor` if stale entries were skipped. The function is not deployed. No Flutter inbox UI is added in this version.

Tests: `node --test $(find . -maxdepth 1 -name '*.test.cjs' ! -name 'emulator-*' | sort)` — 289/289 passed locally. Firebase Emulator and Flutter tests not run.
