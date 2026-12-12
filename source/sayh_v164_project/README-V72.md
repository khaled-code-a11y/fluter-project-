# SAYH V72 — Recipient-view revision consistency

The recipient gift view now checks that its revision equals the authoritative gift revision whenever the gift has a nonnegative integer revision. This rejects stale cached cards after concurrent changes. The returned view includes revision; legacy records without revision remain readable for migration.

Run `node --test gift-callable-v72.test.cjs` and existing Node tests.

**Not verified:** real concurrent Firestore transactions, emulator rules, Flutter compilation, and deployment. A follow-up must ensure all view writers atomically maintain the same revision; otherwise versioned cards will be temporarily unavailable. This change does not by itself revoke offline cached data.
