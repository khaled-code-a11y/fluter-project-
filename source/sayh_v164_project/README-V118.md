# SAYH V118 — network-failure fail-closed manager gift inspection

On gift-inspection errors (including offline and timeout), clear cached manager authorization and any prior status. On resume, clear old results before rechecking authorization. A fresh authorization probe is required after the gift response rather than reusing a preflight probe that may have started earlier. No polling or additional Firebase service is introduced.

Scope: source and local tests only. There is no connectivity plugin or instant network-change listener, so an idle screen may retain a prior result until resume or interaction. Firebase Emulator and Flutter compilation have not been run.
