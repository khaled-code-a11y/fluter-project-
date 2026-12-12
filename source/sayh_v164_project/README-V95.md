# SAYH V95 — recipient gift entry integration and access checks

Added `flutter/lib/recipient_gift_entry_v95.dart`, an explicit dependency-injected Flutter entry screen for the recipient gift inbox. It connects the Firebase callable transport, authentication, Firestore listener, inbox and secure detail screens. The host app must initialize Firebase and App Check; this is not a standalone app and no root navigation or real Firebase project was deployed.

The V94 live guard now treats cached snapshots as untrusted and hides details pending a fresh authoritative server check. It also reauthorizes the first server snapshot and discards async view responses if the authenticated UID changed. No polling was added. Listening and rule reads may incur Firebase charges.

Tests are static Node contract tests; Firebase Emulator, Flutter analyzer, and real iOS/Android device tests are still pending. A realtime listener is not a guarantee of instantaneous revocation when offline.
