# SAYH V126 — Firebase token/session boundary guard

- Subscribe to Firebase idTokenChanges in addition to authStateChanges.
- Invalidate pending gift reads and cached manager access on token refresh or claims updates, including unchanged uid.
- Reauthorize on valid token events, without polling or background retries.
- Cancel both listeners on widget replacement and dispose.
- Existing callable backend must independently enforce authorization.
- Source contract tests are not Flutter compilation or Firebase Emulator integration tests.
