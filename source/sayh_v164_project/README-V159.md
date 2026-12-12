# SAYH V159 — Per-service cancellation UI integration (partial)

- Customer booking list allowlists `groupId` and a minimal pending `cancelRequest` flag; no bank, identity or internal staff data exposed.
- Customer can request cancellation of one service via existing authenticated App Check callable; no automatic cancellation.
- Existing salon booking view now exposes a minimal pending cancellation indicator to authorized staff only.
- New optional Flutter reception widget lets authorized staff approve or reject, using booking revision to detect stale decisions.
- No new Firebase products or Flutter dependencies.

**Not complete:** Reception widget is provided but not yet mounted in the production reception route; customer cancellation requests are only available for indexed multi-service bookings; cancellation approval must still release employee ledger intervals and update group aggregate state consistently; Firebase Emulator and Flutter device tests have not run. Do not deploy without resolving these issues. Existing Firebase Functions tests should be run locally.
