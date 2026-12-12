# SAYH V98 — recipient action idempotency

- Flutter generates a cryptographically random 128-bit requestId for each recipient action.
- Firestore transaction reads the deterministic `gifts/{bookingId}/recipientActionReceipts/{requestId}` receipt before changing gift state. A committed retry with the same uid/action/bookingId returns its previous status, without duplicate audit or revision increment.
- A reused requestId with a different action or uid is rejected. The receipt and workflow mutation commit atomically.
- Legacy callable payloads without requestId are temporarily accepted for backwards compatibility; they do not get idempotency protection. The Flutter client now requires requestId.
- No automatic network retry was added. If the client loses its response, a new button press generates a new ID; refresh the authoritative gift state first. True same-ID retry needs retaining the original ID in the UI.
- Receipts are server-private under the default deny Firestore rules; lifecycle cleanup/retention policy should be established before production.
- Firebase Emulator and Flutter device tests not executed in this environment.
