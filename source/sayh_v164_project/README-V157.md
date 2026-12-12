# SAYH V157 — Lightweight customer booking details

- Expands each existing customer booking card in-place, using the already fetched V155 list response.
- Shows booking type, server state, approved queue number, appointment (Saudi UTC+3), and revision.
- Pending booking is explicitly marked as unconfirmed until salon approval.
- No additional Firebase reads, listeners, dependencies, new functions, or payment services.
- This is **read-only**. It does not display pending amendment proposals: the V155 list projection does not include them, and adding fields without reviewing their authorization would be unsafe.
- Service IDs are shown until server-owned display names are safely available.
- Still pending: real Flutter/device and Firebase Emulator integration tests, auth/App Check configuration, secure amendment display.
