# SAYH V160 — Release employee reservation on per-service cancellation

Updated `functions/booking-group-change-v142.cjs` to release the employee/day ledger reservation in the SAME Firestore transaction as approving cancellation of a confirmed or skipped advance booking. A pending advance booking has no reserved interval and can be cancelled without ledger access. Rejection never releases a reservation. Missing employee identity, appointment or ledger reservation fails closed. Sibling bookings are untouched.

New tests: `booking-cancel-ledger-v160.test.cjs` (4 tests); existing V142 cancellation tests remain passing (6 tests).

Limits: Other cancellation pathways may still need ledger release; booking-group aggregate status and price reconciliation not implemented here. Emulator/device integration not run. No new dependencies or paid services.
