# Phase 1 — Security Audit & Verification

## 1. Authentication & Session Architecture
- **Admin / Super Owner (`sayh_admin_session`)**: Stored in `data/owner_auth.json` with `scrypt` (`N=16384, r=8, p=1`) + `crypto.timingSafeEqual`, `tokenVersion` revocation, login rate limiting (5 attempts / 15 min), and `HttpOnly; SameSite=Lax` (+ `Secure` in production/HTTPS).
- **Workshop Operator (`sayh_operator_session`)**: Server-side `operatorSessions` map bound to `salonId`; client headers (`x-operator-role`, `x-operator-salon-id`) are completely ignored.
- **Customer (`sayh_customer_session`)**: Server-side `customerSessions` map scoping customer bookings, gifts, notifications, and deposit receipts.

## 2. CSRF, Origin & Security Headers
- `validateOriginAndCsrf` validates `Origin`/`Referer` against `SAYH_ALLOWED_ORIGINS` on all `POST`/`PUT`/`PATCH`/`DELETE` `/api/*` requests, requires `Origin`/`Referer` in `NODE_ENV=production`, and validates `X-CSRF-Token` against `sayh_csrf_token` via `crypto.timingSafeEqual` whenever `sayh_admin_session`, `sayh_operator_session`, or `sayh_customer_session` is present.
- All JSON and static responses include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`.

## 3. Endpoint Authorization & SSE Isolation
- `GET /api/state`: Scoped by `buildScopedStateForRequest`; unauthenticated callers receive only public catalog data.
- `POST /api/reset`: Blocked in production (`403`), requires `super_owner` + `confirmReset: 'CONFIRM_RESET_ALL_DATA'`.
- `GET /api/realtime/stream` & `broadcastEvent`: Re-evaluates caller session on every broadcast and filters payloads by `adminAuth`, `opAuth.salonId`, or `custSessId`.
- `GET /api/upgrade-receipts/*`, `GET /api/booking-receipts/*`, `POST /api/upload`: Enforce session authentication, workshop/customer ownership, extension/MIME allowlists, magic bytes on receipts, and size limits (`10MB` images/receipts, `45MB` portfolio media).

## 4. Verified Test Results
- `test_security_and_fixes.js`: **20/20 passed**
- `test_post_fix_audit.js`: **13/13 passed**
- `test_prod_hardening.js`: **25/25 passed**
