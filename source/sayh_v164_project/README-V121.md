# SAYH V121 — manager retry connection UI

- Lock the manual retry action before awaiting the fresh manager authorization check.
- Suppress retry button while retry, inspection, or authorization preflight is active.
- Show a neutral Arabic progress message during retry authorization.
- Release the retry lock in `finally`, including errors and permission denial.
- No automatic polling or background retries were added.

Verification: local Node source-contract tests only; Flutter build, Firebase Emulator and production environment not exercised.
