# SAYH V66 — Flutter gift screens (presentation prototype)

Adds `flutter/lib/gift_screens.dart` with Arabic RTL recipient gift card, accept/decline/reschedule actions, and sender-only transfer confirmation screen.

## Security boundaries
- Recipient DTO rejects unexpected fields, including price, bank details, and phone numbers. Never send raw gift/booking Firestore documents to this widget.
- `RecipientGiftScreen` requires a server-projected DTO; it does **not** fetch directly from Firestore.
- `SenderTransferScreen` requires a separate bank response obtained by an authenticated, authorized server operation after approvals. Do not instantiate it for recipients.
- Callback handlers are placeholders for a future authenticated API integration. Never write approval or payment status directly from client.
- The recipient `pending` display status must be mapped server-side from the workflow state (`awaiting_recipient`); never trust client-provided status.
- This release is **not** a full runnable Flutter application; no Firebase project credentials or connected backend are supplied.

## Verification
Run `node --test *.test.cjs` for existing backend tests and new static contract tests. Flutter SDK is needed for `flutter analyze` and device tests; it is not installed in the current build environment. Firebase Emulator tests remain unverified.
