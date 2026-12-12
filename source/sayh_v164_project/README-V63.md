# SAYH V63 — Gift transfer acknowledgement

Adds a pure, offline-testable payment state machine (`gift-payment.cjs`) with sender reporting, salon confirmation, and salon rejection/retry. No money moves through SAYH. The sender report **does not** establish receipt of funds. The salon must independently verify its bank account before confirming.

## Integration required before production

- Wrap transitions in verified Firebase Auth + server-side salon membership checks and atomic Firestore transactions, including revision checks and audit logs.
- Never trust client-provided manager IDs, bank account data, or proof of payment.
- Decide how to handle changes of the salon manager UID: the pure state machine uses stored `salonManagerUid`, so a trusted authorization layer must check current membership.
- Run official Firebase Emulator security tests and real device end-to-end tests.
- Consider additional reconciliation procedures for disputed transfers.

Run local tests: `node --test *.test.cjs`. No Firebase deployment has occurred.
