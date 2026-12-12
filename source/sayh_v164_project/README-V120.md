# SAYH V120 — manager gift inspection manual retry

- Add a manual retry action after inspection failure; no background or automatic retry requests.
- Require a fresh manager access check before retrying a gift inspection.
- Reject empty booking IDs locally to avoid unnecessary Firebase calls.
- Clear retry state and stale status when booking ID changes, screen session invalidates, or new inspection starts.
- Use generic Arabic failure text without disclosing gift existence or authorization details.

Limitations: Local source-contract tests only; no Flutter compilation, Firebase Emulator, production deployment, or live network simulation.
