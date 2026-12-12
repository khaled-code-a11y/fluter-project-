# SAYH V124 — Firebase manager account-switch isolation

- Bind the current authorization to the observed Firebase uid.
- Immediately invalidate displayed gift data, role grants, pending reads and retry state when the Firebase auth listener reports a different account.
- Invalidate in-flight role probes so a late result from the previous account cannot authorize the new account.
- Recheck manager access for the newly active account without adding polling or paid services.
- This is UI defense in depth; the backend must still enforce live authorization for every read.
- Tests are Node source-contract checks; Flutter compilation and Firebase Emulator integration were not run.
