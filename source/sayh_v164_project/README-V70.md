# SAYH V70 — Firebase Functions v2 entrypoint (not deployed)

- Added `functions/index.cjs` to expose four callable endpoints using Firebase Functions v2 `onCall`, App Check enforcement, and Firebase Admin Firestore.
- Added `functions/package.json` and Firebase emulator configuration for Functions and Auth.
- Copied the V69 callable and its two direct dependencies into the deployable `functions/` folder.
- Normalized callable errors so internal exceptions do not disclose bank data.
- Added six local structural tests (`node --test gift-callable-v70.test.cjs`).

## Still required before production
1. Install npm dependencies in `functions/` on an authorized development machine.
2. Run `firebase emulators:exec --only auth,firestore,functions 'node --test ...'` with actual integration tests and verify rules. No emulator was run here.
3. Confirm `me-central2` is supported and appropriate for the Firebase project, billing, latency, and data residency before deployment; adjust if needed.
4. Verify actual Firestore gift/salon schemas, role revocation, transactional bank reads, App Check, and security rules. The V69 handler still contains known race/revocation limitations.
5. Run Flutter analyzer/widget tests and full end-to-end tests.

**No real Firebase connection or deployment was performed.**
