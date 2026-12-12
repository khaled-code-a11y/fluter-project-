# SAYH V91 — Flutter recipient gift inbox

Added `flutter/lib/recipient_gift_inbox_v91.dart`, a reusable authenticated recipient gift inbox widget using `GiftApiV67.recipientInbox`. Supports initial loading, empty states, manual refresh, retry, cursor-based "عرض المزيد", duplicate suppression, and tap-to-open callback. The caller MUST re-fetch authoritative gift details before opening; listing data is not authorization.

Extended `GiftApiV67` with a strict allowlisted `RecipientGiftPage` response and `FirebaseGiftTransportV68` with a separate `recipientGiftInbox` request path that does not require bookingId. No sensitive financial fields in the inbox UI. An empty page can still have `nextCursor`; user may press "عرض المزيد" to scan further.

Integration requirement: initialize Firebase/Auth/App Check, create `FirebaseGiftTransportV68`, `GiftApiV67`, and route `RecipientGiftInboxV91(api: api, onOpen: ...)` from the application's authenticated navigation. The current Flutter folder is an integration prototype, not a complete distributable iOS/Android app. No automatic deep-link wiring was added.

Local Node tests: static contracts and existing server unit tests. Flutter SDK, Flutter analyzer, Firebase Emulator and live FCM were not available/run. Firebase deployment not performed. Query cost remains bounded per server page but not zero.
