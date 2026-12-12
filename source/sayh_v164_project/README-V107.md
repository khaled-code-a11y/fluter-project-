# SAYH V107 — Manager role probe with no salon-document exposure

The V106 UI assumed a direct Firestore read of `salons/{salonId}`. The shipped isolated `firestore.rules` denies that read, and opening the whole salon document would disclose unnecessary information. V107 replaces that UI read with `salonGiftManagerAccess`, an authenticated, App-Check-enforced callable that verifies the current `giftManagerUid` and `giftsEnabled` and returns only `{allowed:true}`. Non-managers, receptionists, revoked managers, disabled salons and malformed requests are denied. The existing `salonGiftRecoveryStatus` callable remains the authorization boundary for each gift inspection.

New Flutter component: `flutter/lib/salon_manager_gift_entry_v107.dart`. Mount only in the manager dashboard and pass the correct salon ID. The Firestore deny-by-default rules remain unchanged. Do **not** grant client reads to the salon document merely to show the manager button. No deployment, Firebase Emulator execution, Flutter compilation, or real-device testing was performed.

Local Node tests: see `test-results-v107.txt`. Emulator-dependent tests are excluded because no emulator is running.
