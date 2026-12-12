# SAYH V56 — Gift approval workflow scaffold

Adds `gift-approval.cjs` and eight local unit tests. Existing V55 files retained unchanged.

Workflow: requested -> awaiting_recipient -> recipient_accepted -> awaiting_transfer -> transfer_reported -> paid. Recipient may decline or request reschedule instead of accepting. The reschedule path is intentionally terminal in this scaffold until a separate trusted reapproval/rescheduling operation is implemented.

`transitionGift` checks the actor UID against trusted role UIDs supplied in the gift object and enforces action order. `senderBankView` only returns a restricted bank projection to the sender after both approvals. Bank account data should be fetched from trusted salon storage, never from the client.

**NOT PRODUCTION-READY:** This module is a pure state machine, not an authenticated Firebase endpoint or atomic Firestore transaction. Before deployment: verify Firebase Auth server-side; load gift, salon manager permissions and bank data from Firestore; enforce optimistic concurrency in a transaction; secure sender-only bank-view reads with server-only access and production rules; handle reschedule/reapproval and cancellations; implement transfer verification and audit logs; test on Firebase emulator. Do not deploy the existing isolated test Firestore rules as the full app policy. No Firebase deployment or payment transfer occurred.

Local tests: `node --test $(ls *.test.cjs | grep -v '^emulator-security.test.cjs$')` — 102 passed (94 existing + 8 new).
