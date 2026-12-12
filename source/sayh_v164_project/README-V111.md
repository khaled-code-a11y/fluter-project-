# SAYH V111 — manager recovery authorization edge cases

Adds six deterministic local behavior tests for missing gifts, missing salons, mismatched booking IDs, invalid revisions, invalid workflow states, and read-only terminal-state output. No customer data, real credentials, or external services are used. `emulator-preflight-v111.sh` checks demo-only configuration, Firebase CLI, Java and installed Functions dependencies before delegating to the existing V109 emulator runner. A preflight failure is **not** a successful Firebase Emulator run.

Local: `node --test gift-manager-edge-v111.test.cjs`.
Emulator (when installed): `./emulator-preflight-v111.sh`.
