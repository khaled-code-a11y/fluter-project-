# SAYH V97 — Uncertain gift action result on network failure

Recipient action failure can be ambiguous: Firebase may commit the request and then the client can time out. V97 explicitly tells the recipient the result could not be confirmed, does not automatically resubmit, and refreshes the authoritative gift state before restoring controls. If refresh fails, the action buttons remain hidden. Existing server-side transactional authorization and workflow preconditions are unchanged.

Caveats: This is not an end-to-end idempotency key protocol. A user-initiated retry after an uncertain outcome is subject to server workflow validation; production hardening should introduce server-verified idempotency keys and test offline/network-recovery scenarios in Flutter and Firebase Emulator. Node tests are static contract checks only. No Firebase deployment or device tests were performed.
