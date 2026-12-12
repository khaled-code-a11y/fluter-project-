# SAYH V68 — Firebase callable transport (client scaffold)

Adds `flutter/lib/gift_firebase_transport_v68.dart`, a concrete `GiftTransport` adapter using Firebase Cloud Functions callable operations. Requires Firebase Auth session, restricts operation names and request keys, applies a timeout, and avoids leaking raw server error messages. Firebase dependencies added to Flutter pubspec. Static contract tests added.

**NOT YET COMPLETE:** These callable function names are V67 contracts, not deployed endpoints. No Cloud Functions handlers are included in this release. Server-side authorization, Firebase App Check enforcement, safe bank DTOs, and transaction-bound workflow validation MUST be implemented and tested before deployment. App Check client initialization and Firebase.initializeApp must be done in the host app. Flutter SDK tests and official Firebase Emulator tests are still pending. This is not a working end-to-end integration.

Run local Node checks: `node --test $(ls *.test.cjs | grep -v '^emulator-security.test.cjs$' | grep -v '^emulator-gift-views.test.cjs$')`.
