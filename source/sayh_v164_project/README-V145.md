# SAYH V145 — guarded advance booking slot reassignment

Adds `functions/booking-slot-v145.cjs` and integrates it into V143/V144 amendment acceptance. A date change is permitted only for a confirmed advance booking with a trusted employee ID, a verified old reservation owned by the booking, and an explicitly provisioned, unoccupied new employee slot. Both reservations and booking time change in the same Firestore transaction; rejected amendments do not change reservations. Direct queue bookings are not moved by this code.

**Important integration dependency:** The production booking creation flow must first provision and reserve employeeSlots documents with schema `{employeeId,scheduledAt,available,bookingId}` and ensure their integrity through trusted server-only writes. Existing bookings lacking this schema fail closed. Slot duration/overlap and employee working hours are not modeled here; therefore this is a narrow exact-slot guard, NOT complete employee scheduling or overlap protection. Never enable production schedule amendments until these prerequisites and real Firestore Emulator concurrency tests are completed. No deployment or external sharing performed.

Local tests: `node --test booking-amend-v143.test.cjs booking-safety-v144.test.cjs booking-slot-v145.test.cjs` => 15 passed, 0 failed. Mock transactions are not equivalent to Firestore Emulator tests.
