# SAYH V92 — Secure recipient gift inbox navigation

Added `flutter/lib/recipient_gift_navigation_v92.dart`: a reusable navigation widget connecting the V91 inbox to the gift detail screen. On every tap it calls the authenticated `recipientGiftView` endpoint and validates bookingId before building the detail DTO; the cached list entry is never treated as authorization. Failed/revoked requests display a generic message, not cached private details. Duplicate simultaneous taps are suppressed. Recipient actions use `GiftApiV67.recipientAction`.

Updated `RecipientGiftView.fromServer` allowlist to accept the server's `revision` field (previously a valid response could fail parsing). No financial fields are shown in recipient views.

**Limitations:** The gift can be reassigned *after* the fresh server fetch while the detail screen remains open. The server must enforce authorization on every action; clients should additionally refresh or close sensitive detail screens when ownership changes. Flutter analyzer, Firebase Emulator, and iOS runtime were not executed here. The `flutter/` folder remains a prototype rather than a full deployable app.
