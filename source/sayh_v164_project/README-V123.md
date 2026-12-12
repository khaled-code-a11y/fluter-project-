# SAYH V123 — stale request and booking change guards

- Snapshot booking ID before asynchronous authorization, reject if changed before read.
- Increment input epoch on booking edits, session invalidation, widget context changes and disposal.
- Guard manual retry against changing booking while awaiting fresh authorization.
- Prevent an older request's finally block from unlocking a newer inspection.
- No new Firebase calls, dependencies or polling.
- Verification is Node source-contract tests only; Flutter and Firebase Emulator not executed.
