# SAYH V77 — reliable gift notification delivery

Adds transaction-based lease claims, five-attempt bounded retry, exponential backoff and terminal dead-letter status to the V76 Firestore notification outbox dispatcher. Invalid/disabled tokens are marked no_token. Acknowledgements are fenced by attempt and lease timestamp. A separate scheduled runner is **not yet implemented**, so retry records require a scheduler in a subsequent version.

**Not exactly-once**: crash after FCM accepts a message but before Firestore acknowledgement can result in a duplicate. Old-recipient notifications can still race with reassignment after the last check; clients must re-fetch current authoritative gift data. Do not deploy without emulator integration tests and verification of permissions and token storage.
