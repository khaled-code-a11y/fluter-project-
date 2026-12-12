# SAYH V158 — Customer amendment decision UI

- Extends the existing V155 customer booking list projection with an allowlisted pending amendment (`groupId`, `scheduledAt`, `priceHalalas`) only after verifying the authenticated customer owns the booking.
- Flutter shows pending proposed date/price and accept/reject controls using the existing `multiBookingServiceAmend` callable with the current booking revision.
- Server-side V143 transaction remains the source of truth for authorization, acceptance, conflict protection and price updates; proposed values do not change the booking until acceptance.
- No new dependencies, services, polling or payment providers.
- Two additional local tests cover proposal projection and hiding decided amendments.
- Limitations: Flutter SDK and Firebase Emulator not available in this execution environment, so UI/device and integration behavior remain unverified. The customer booking index is still required; older bookings without index entries remain invisible. Date changes may be refused by existing ledger constraints.
