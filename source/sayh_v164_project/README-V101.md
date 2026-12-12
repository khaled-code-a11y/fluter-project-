# SAYH V101 — conservative pending-operation retention

Adds a UTC creation timestamp to newly saved secure-storage pending gift operation tokens. A record older than seven days, timestamped in the future, corrupted, or in a legacy format without a timestamp **fails closed**: the recipient screen blocks new actions and requires a future server-side reconciliation flow. No automatic deletion of ambiguous records or retry with a new ID is performed. This is deliberately safer than discarding evidence of a possibly committed action. Existing V100 records without timestamps are treated as unverified, not silently migrated.

The seven-day limit applies ONLY to client recovery eligibility, **not** Firestore server receipts. Deleting server receipts without a longer-term deduplication strategy would permit duplicate operations. No scheduled server cleanup is introduced. The storage key remains the same; no new service is required.

Limitations: local Node source-contract tests, not Flutter runtime or Firebase Emulator. Full reconciliation and user-facing recovery for expired tokens remain future work; they are blocked rather than cleared. Do not deploy without testing the device secure-storage lifecycle and server idempotency.
