# SAYH V59 — Firebase Emulator integration harness

This stage adds `emulator-gift-views.test.cjs` with eight real-emulator checks: recipient-only read, cross-user/anonymous denial, denial of client modifications, and private token/outbox denial. It complements the existing `emulator-security.test.cjs` (nine denial checks). All rules are **isolated test rules**, not the full SAYH app policy.

## Run on a development machine (no production credentials)
1. Install Node.js 20+, Java 17+, and Firebase CLI (`npm install -g firebase-tools`).
2. From this directory run `firebase emulators:exec --only firestore --project demo-sayh-offline 'node emulator-security.test.cjs && node emulator-gift-views.test.cjs'`.
3. The CLI sets `FIRESTORE_EMULATOR_HOST`. Do not use a live project ID. Do not deploy these test rules to production.

## Limitations
No official emulator execution was performed in the packaging environment. Firebase CLI was unavailable in V58 readiness checks. Authentication JWT behavior may require adjustment for the installed emulator version. Tests do not prove backend Admin SDK authorization, App Check, bank-read endpoint safety, recipient verification, payment confirmation, or full salon rules. Production deployment remains blocked pending a verified end-to-end emulator run and security review.
