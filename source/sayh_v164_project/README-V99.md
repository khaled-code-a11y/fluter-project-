# SAYH V99 — explicit same-request retry for recipient gifts

- GiftApiV67 exposes `newRecipientActionRequestId()` and `recipientActionWithId(bookingId, action, requestId)`, while retaining the original `recipientAction` API for legacy callers.
- Secure recipient detail holds the pending token, action and initiating uid **in memory only**. On an ambiguous response, new action buttons remain blocked. The recipient can explicitly retry using the *same* request ID after rechecking server-authorized view.
- Session changes and access revocation clear the token. No automatic retry, periodic polling, new paid service, or storage of financial information.
- Server's V98 receipt transaction deduplicates a repeated token for the same booking, user and action.
- Limitation: token is lost on app process termination, and the UI is not yet covered by actual Flutter widget tests. Server receipts require a production retention policy. A new request ID is not equivalent to a retry of the same request.
- Local Node contract and backend tests: 340/340 passed. Emulator tests intentionally excluded (emulator unavailable). Flutter SDK/device tests not run.
