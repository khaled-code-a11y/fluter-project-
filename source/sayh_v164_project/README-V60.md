# SAYH V60 — Bank data isolation and gift approval security checks

Based on the complete V59 archive. Adds explicit deny rules for bank-account and authoritative gift documents in both top-level and salon-scoped layouts, and an offline regression test checking sender-only bank access after all approvals.

Run offline: `node gift-bank-security.test.cjs`. Run existing Node tests: `node --test *.test.cjs` (the emulator integration tests are separate scripts and require Firebase Emulator).

**Security limitations:** These rules are an isolated test policy, NOT a complete production rule set. Firebase Admin SDK bypasses rules; a deployed backend must independently verify identity, salon ownership, recipient identity, approvals, revision concurrency and gift/bank linkage. The sender-only view function must only be invoked with trusted server-fetched gift and bank documents. No official Firebase Emulator run or live deployment is claimed. No real IBAN or credentials included.
