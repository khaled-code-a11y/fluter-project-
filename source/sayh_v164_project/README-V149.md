# SAYH V149 — advance approval employee-ledger reservation

- Salon approval of an advance booking now reserves the employee's interval within the same Firestore transaction that confirms the booking. Uses the authoritative service duration and employee-day ledger; overlapping intervals, missing employee assignment, missing duration, absent ledger or outside-shift slots fail closed.
- Direct queue approval remains unchanged.
- The current V140/V141 customer create endpoints do not yet capture an employee assignment. Thus existing advance bookings without `employeeId` cannot be approved via this guarded route until a trusted assignment flow is implemented. This intentional fail-closed migration limitation must be addressed in V150.
- The ledger must be provisioned securely with trusted working windows. All other booking writers (cancellation, legacy approvals, other service paths) must use the same ledger before complete concurrency protection can be claimed.
- Local test: `node --test functions/booking-approval-ledger-v149.test.cjs` (7/7). No Firebase Emulator or production tests performed.
- No deployment or external sharing.
