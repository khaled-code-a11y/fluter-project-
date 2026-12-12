# SAYH V127 — Manager role verification failure recovery

- A denied or failed manager role check clears any displayed gift status and cached grant.
- The screen shows a generic Arabic verification error and offers manual retry only while the session is valid.
- No booking existence, banking information, or role details are exposed.
- Role checks remain bounded by the existing 18-second limit; no automatic retries or polling.
- Backend callable authorization remains mandatory; local source tests are not Flutter or Firebase Emulator integration tests.
