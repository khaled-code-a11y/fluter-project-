# SAYH V87 — security readiness audit

Added an executable, read-only static audit of gift Firestore rules, callable authentication/App Check, data projection allowlist, and emulator launcher readiness. Run `node gift-security-readiness-v87.cjs` to see the checks and unresolved risks. Four local Node tests validate the audit and ensure its caveats are explicit.

**Not production ready.** The audit does not execute Firebase Emulator, validate real Firebase Auth/App Check tokens, verify transaction isolation, or prove recipient revocation under a notification race. The recipient projection Firestore rule allows a user to read their own projection without checking current gift ownership; server-side atomic removal is essential. The repository's Firestore rules intentionally deny unrelated app features and must not be deployed as the complete app policy. No Firebase deployment, external service, or payment occurred.

To run actual emulator tests on a development machine with Node 22, Java, Firebase CLI and installed dependencies: `bash emulator-run-v84.sh`. Use a demo project only. Do not run against production.
