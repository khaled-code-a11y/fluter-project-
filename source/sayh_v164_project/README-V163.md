# SAYH V163 — cancellation authorization and consistency

- Strengthened booking-group cancellation authorization: booking customer must equal group customer; pending cancellation must have been requested by that customer.
- Validates sibling revision and ownership before cancellation approval.
- Pending advance reservations can be cancelled without a ledger release; confirmed/skipped advance reservations still require ledger release in the transaction.
- Added four regression tests. `node --test functions/*.test.cjs`: 48 passed, 0 failed.
- This is a source-level local test result, NOT a Firebase Emulator, Flutter, or deployment test.
- No external services, dependencies, or deployments added.
- Further audit needed for single-booking salon reject/cancel and multi-booking group summary synchronization.
