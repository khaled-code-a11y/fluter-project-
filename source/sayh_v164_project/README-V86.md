# SAYH V86 — authorized callable flow and request validation

Five new executable offline Node tests cover the permitted sender/recipient/salon flow through payment confirmation, explicit Auth/App Check denial for all six callable handlers, strict request-field validation, allowlisted recipient projection, and manager revocation after an authorized action.

These tests exercise the dependency-injected handler implementation with an in-memory transactional fake. They do **not** prove Firebase Functions App Check enforcement, real Auth tokens, Firestore security rules, or transaction isolation. V84 emulator HTTP denial tests remain prepared but were not executed.

Run: `node --test $(find . -maxdepth 1 -name '*.test.cjs' ! -name 'emulator-*' | sort)`

No deployment or real payment/notification was performed.
