# SAYH V81 — concurrent gift transaction tests

Adds `gift-transaction-concurrency-v81.test.cjs`: deterministic optimistic transaction simulations that force two requests to read the same revision, detect a conflict, and retry. Covers recipient acceptance versus manager reassignment, two competing reschedules, and revision-bound outbox privacy. These tests exercise the real V75 callable handler implementation against a simulated transactional store; **they are not Firestore Emulator tests**.

Run local tests: `node --test $(find . -maxdepth 1 -name '*.test.cjs' ! -name 'emulator-*' -printf '%f ')`
Run actual Firestore emulator tests on a development machine with Firebase CLI: `bash emulator-run-v80.sh`. This environment does not have Firebase CLI installed.

Known remaining work: run actual emulator transactions and security rules, deploy only after review, validate FCM race conditions, and test Flutter on devices.
