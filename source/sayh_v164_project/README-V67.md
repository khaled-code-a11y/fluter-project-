# SAYH V67 — Flutter gift transport contract and loading states

This release extends V66 without overwriting existing source files.

- `flutter/lib/gift_api_v67.dart`: transport-neutral client contract; separate recipient and sender operations; strict response-field allowlists; action validation.
- `flutter/lib/gift_flow_v67.dart`: recipient and sender routes, loading/error/retry states, refresh after recipient action.
- `gift-ui-contract-v67.test.cjs`: static source-contract tests (not Dart runtime tests).

## Integration required
The operation names are **proposed contracts**, not deployed Firebase callable endpoints. Implement a Firebase Auth + App Check authenticated `GiftTransport`, map server workflow statuses (`awaiting_recipient` -> `pending`), authorize every endpoint server-side, and never return bank data before both approvals. Sender bank details must not be cached in logs. The current recipient screen acknowledges request submission, but it does not yet display a confirmed updated state reliably when backend state is asynchronous. Firebase Emulator and Flutter SDK tests remain pending.

## Verification
Run `node --test *.test.cjs` in the extracted root. No production Firebase integration or Flutter SDK execution is claimed.
