# SAYH V117 — low-cost manager authorization checks

Removed 20-second authorization polling from the manager gift recovery screen to reduce Firebase callable invocations. Authorization is checked when the screen opens, on application resume, immediately before inspection, and after the inspection response. Concurrent probes are coalesced; stale results are invalidated on resume or widget identity changes. The server remains authoritative for every protected request.

Important: A role revoked while the user remains on an idle foreground screen is not instantly detected. The next interaction/resume checks authorization; any already-rendered status could remain visible until then. No real Firebase Emulator or Flutter compilation was performed.
