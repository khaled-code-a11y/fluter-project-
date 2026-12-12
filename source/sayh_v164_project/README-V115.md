# SAYH V115 — manager gift inspection session race guards

The manager gift inspection screen now optionally binds to FirebaseAuth and the expected manager UID. On sign-out or account switch, it invalidates in-flight inspection generations and clears any visible result. Late successful or failed responses are ignored, and fresh requests are disabled until the session matches. The manager navigation wrapper passes this binding to the screen. Existing backend authorization remains authoritative.

Six new local source-contract tests: `node --test gift-manager-session-race-v115.test.cjs`.

Limitations: This does not establish real-time manager role revocation while the same UID remains signed in; the server must enforce live role checks on every call. Flutter compile, Firebase Emulator, and device testing are still pending.
