# SAYH V119 — prevent duplicate gift inspection requests

The manager gift inspection screen now takes a synchronous in-flight lock before awaiting the manager authorization probe. Rapid taps while the probe is pending cannot start a second inspection or a second gift status request. The lock releases in a `finally` even when permission fails, the screen unmounts, or the network request throws. Existing generation and server authorization guards remain in place.

Scope: local source and contract tests; Flutter compilation and Firebase Emulator have not been executed. No production deployment.
