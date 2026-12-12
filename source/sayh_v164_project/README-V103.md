# SAYH V103 — safe help for legacy or corrupt pending gift operations

Adds a local-only help dialog to the gift recipient screen for legacy, corrupted, expired or otherwise unverifiable pending operation records. It explicitly warns that a request may have committed, forbids blind resubmission, directs the recipient to contact the salon through their usual channel, and cautions against sharing login or bank details. It neither deletes the local record nor sends anything to a third party. Existing read-only receipt reconciliation remains available only for a verifiable token. No new Firebase calls or recurring jobs.

**Important limitation:** This is a safe support path, not automated recovery. It does not prove whether an old request succeeded or authorize a new action. Full manual resolution requires a separately designed authenticated administrative process. Flutter SDK and Firebase Emulator tests remain outstanding; Node source-contract tests do not establish device behavior.
