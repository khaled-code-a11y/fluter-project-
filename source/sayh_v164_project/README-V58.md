# SAYH V58 — verified entry boundary and salon manager revocation hook

Adds `gift-verified-entry.cjs`: server-only wrapper that verifies Firebase ID tokens with revocation checking and (by default) Firebase App Check tokens. Never trust `auth` or role fields supplied by clients. Adds an **obligatory** `authorizeSalonManager({tx,salonId,uid,gift})` callback to salon actions in the transaction. The deploying team must implement it using server-controlled membership/owner records read with the supplied transaction `tx` to avoid race conditions. This package intentionally does not invent a membership schema.

## Still not production ready
- No live Firebase or emulator integration performed. All tests are Node.js fakes.
- Endpoint wiring, rate limiting, current salon membership model, Firebase rules, App Check configuration, cancellation/rescheduling flows, recipient identity, bank-change policy and receipt verification remain outstanding.
- Keep bank data only on trusted salon records; protect bank-read endpoint against abusive requests.
- `gift-firebase-adapter.cjs` must only be deployed server-side. `gift-verified-entry.cjs` must never be bundled into Flutter.

Local test: `node --test $(ls *.test.cjs | grep -v '^emulator-security.test.cjs$')`.
