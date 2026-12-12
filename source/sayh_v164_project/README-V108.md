# SAYH V108 — manager role race guards

Starting from V107, harden the manager gift diagnostic entry against account and salon changes during an awaited authorization probe. The UI captures the original UID and salon ID, rechecks the server role before opening, verifies both are unchanged, and prevents overlapping navigation. It also rechecks authorization when the widget's salon, auth, or functions dependency changes, and replaces auth listeners on auth instance replacement. The server remains the authoritative permission boundary for every recovery lookup.

Six additional local Node tests cover current role revocation, receptionist denial, disabled gifts, minimal response, navigation guards, and widget update hooks. These are Node tests and source assertions, **not** Flutter widget tests or Firebase Emulator tests. No deployment or device test was run.
