# SAYH V125 — sign-out and same-account re-login isolation

- Sign-out invalidates pending gift reads, role probes, displayed status and retry state.
- No manager-access callable is sent while signed out.
- Signing back into the same Firebase uid is treated as a fresh authorization session.
- Existing authorization probes remain bounded; no polling or new dependencies.
- Server must independently authorize every gift read. Source-contract tests only; Flutter and Emulator not run.
