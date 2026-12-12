# SAYH V61 — Salon bank account edit authorization

Adds `gift-bank-admin.cjs`, a server-only Firestore transaction for editing the salon gift bank account. The injected `authorizeBankEditor` MUST query authoritative current salon ownership/delegated permissions using `tx`, and must not trust a client-supplied role or UID. The backend must obtain `auth.uid` from verified Firebase ID tokens (see V58). Requires optimistic `giftBankRevision` and writes a non-sensitive audit event. Saudi IBAN format and MOD-97 checksum are validated. No banking details are returned in the mutation response.

Run: `node --test *.test.cjs` and `node gift-bank-security.test.cjs`.

**Not production-ready:** This is an isolated module, not a deployed endpoint. Wire to verified auth/App Check and real salon permission schema; do not expose Admin SDK to Flutter. No Firebase Emulator or live Firebase test was run. V60 bank read still needs an explicit salon-to-gift relationship and consistency audit before production. Keep older archives until full integration review.
