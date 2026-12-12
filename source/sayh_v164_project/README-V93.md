# SAYH V93 — recipient gift lifecycle reauthorization

- Added `flutter/lib/recipient_gift_secure_detail_v93.dart`: lifecycle-aware gift details view that clears displayed gift data when app is inactive and fetches a fresh authorized view on resume. Responses from obsolete requests are discarded using a generation counter.
- Added `flutter/lib/recipient_gift_navigation_v93.dart` to navigate to the new secure details widget, without trusting cached inbox rows.
- Each action checks current server ownership immediately before submission; the server-side action endpoint remains the final authorization boundary.
- Added six local static contract tests (`gift-lifecycle-v93.test.cjs`).

## Limitations

Lifecycle-based revalidation does **not** detect reassignment while the app stays foregrounded; a live subscription or periodic revalidation would be needed for that. Already-seen details cannot be erased from human memory, screenshots, or OS snapshots retroactively. Flutter analyzer, iOS simulator and Firebase Emulator were not run. This remains a Flutter prototype, not a production-ready app.
