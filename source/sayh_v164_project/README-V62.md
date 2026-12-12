# SAYH V62 — Gift-to-salon bank read binding

Adds `gift-bank-reader.cjs` with server-side Firestore transaction lookup: gift -> trusted salonId -> salon bank record. Sender UID comes from verified authentication at the endpoint (not client input). Requires a trusted `authorizeSender` implementation. Checks bookingSalonId matches salonId, giftsEnabled, bank revision consistency when pinned, and workflow approval state. No client-supplied salon or bank data is accepted.

Run: `node --test *.test.cjs` (offline). This does **not** implement or deploy Firebase endpoints. Existing schemas may need migration to include `bookingSalonId`, `giftsEnabled`, and bank revision. IBAN read validation is format-only in legacy `senderBankView`; the bank admin update validates checksum. Emulator security and real Firebase tests remain outstanding. This is not production-ready.
