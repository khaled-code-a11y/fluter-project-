# SAYH V94 — foreground gift access invalidation

Added an **opt-in** Firebase Firestore single-document snapshot listener to the V93 recipient detail page. Supply `FirebaseFirestore` and `FirebaseAuth` to `RecipientGiftNavigationV93` to activate the live guard. The listener watches only `giftRecipientViews/{uid}/items/{bookingId}` and never treats snapshot data as authorized details: callable `recipientGiftView` is the only source displayed. On a changed projection, re-fetch authoritative view. On projection deletion, permission error, or sign-out, conceal details immediately. Stop the listener on app background and dispose; restart on resume.

This avoids a timer/polling loop but Firestore listeners **are not free**: initial reads, updates and reconnects may incur reads; rule `get/exists` checks may also incur charges. There is no guarantee of instantaneous invalidation while offline or when notification delivery is delayed. The server remains the final authority for actions.

Important: listener activation is opt-in until the app integration supplies `firestore` and `auth`; no application root or Firebase initialization exists in this prototype. The legacy class names retain V93 to avoid breaking callers. No Flutter analyzer, Firebase Emulator, or device tests were run. Tests in `gift-live-guard-v94.test.cjs` are static contracts only.
