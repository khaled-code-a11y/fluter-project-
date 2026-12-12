# SAYH V74 — Salon gift actions with atomic projection updates

Adds `salonGiftAction` Firebase callable with actions `preapprove`, `confirmBooking`, `confirmPayment`, and `rejectPayment`. Reads authoritative gift, current salon manager authorization, and recipient projection inside one Firestore transaction before writing. Updates both gift and recipient projection revision atomically and appends an audit event. The sender's transfer report is **not proof of payment**: only the salon manager confirms receipt. No banking fields are returned to the recipient.

## Required Firestore contract
`salons/{salonId}.giftManagerUid` must contain the **current** authorized manager UID; `gifts/{bookingId}.salonManagerUid` must match. For businesses with multiple authorized managers, implement a vetted membership model before enabling this endpoint. `giftsEnabled` must be true. The recipient projection must already exist with matching revision. Callable must have authenticated Firebase user and App Check.

## Important limits
No deployed Firebase project, emulator run, Flutter compilation, or concurrent Firestore retry test. Reassignment/rescheduling/other writers remain outside this atomic update path and must be migrated before production. Local mock transactions do not model contention. The salon manager must verify funds in their bank account before calling `confirmPayment` (the API itself cannot verify external transfers). Ensure Firestore rules prohibit client direct writes to protected records.
