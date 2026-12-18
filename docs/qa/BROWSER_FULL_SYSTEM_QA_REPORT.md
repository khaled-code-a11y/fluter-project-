# SAYH — Complete Browser-Based End-to-End QA & Hardening Report

**Date:** 2026-12-18  
**Target URL:** `http://localhost:3000/`  
**Scope:** Real-browser end-to-end QA across Customer, Workshop Reception/Management, and Owner/Admin Auth Gate, plus backend security, CSRF, SSE isolation, and production-hardening verification.

---

## A. Executive Summary & Readiness Verdict

**Overall Web Application Verdict:** **READY FOR STAGED PRODUCTION DEPLOYMENT** (with `NODE_ENV=production` and authenticated `sayh_admin_session` / `sayh_operator_session` / `sayh_customer_session` cookies).  
**Mobile Native (Flutter) Verdict:** **NOT READY** (previously identified compile errors and missing Android Gradle/Manifest & iOS Xcode native build wrappers remain outside the web runner scope).

During real-browser QA, **4 real functional/UI defects** were uncovered, fixed in the codebase, and re-verified live in the browser alongside **52/52 backend security, CSRF, SSE, and regression checks**:
1. **Customer Booking Amendment Authorization Bug (CRITICAL/HIGH — FIXED):** `POST /api/bookings/:id/amend` erroneously called `requireWorkshopAccess(req, res, salon.id)`, blocking customers with HTTP `403` whenever the operator session was on a different salon. Fixed to validate customer ownership / operator / admin authorization while preserving `requireWorkshopAccess` on `amend/approve` and `amend/reject`.
2. **Booking Details Modal Formatting & Employee Fallback (MEDIUM — FIXED):** Booking codes rendered with a double hash (`##SAYH4623`) and defaulted `employeeName === null` to `'سارة'`. Fixed to avoid duplicate `#` prefixes and display `'أي موظفة متاحة'` when no employee is assigned.
3. **Narrow Mobile Frame Clipping at `360x800` & `390x844` (LOW/MEDIUM — FIXED):** `.phone-wrapper` had a fixed `width: 405px`, causing horizontal edge clipping on narrow mobile viewports. Fixed with `width: min(405px, 100%)` and `@media (max-width: 430px)` rules.
4. **PRO Plan Usage Counter Showing `0 / ∞` (LOW — FIXED):** `الاشتراك والباقة` displayed `0 / ∞` for `الخدمات` and `الموظفات` on `تاج العروس` (PRO) despite 5 default services and 3 employees existing. Fixed to reflect active salon services/employees on unlimited PRO plans (`5 / ∞`, `3 / ∞`).

---

## B. Responsive & Cross-Viewport Audit

| Viewport | Layout Result | Observed `.phone-wrapper` / Viewport Metrics |
|---|---|---|
| `360x800` (Mobile) | **PASS** (after fix) | `.phone-wrapper` `left = 8px`, `width = 328.8px`, `right = 336.8px` (`<= 360px`), zero horizontal clipping |
| `390x844` (Mobile) | **PASS** (after fix) | `.phone-wrapper` `left = 8px`, `width = 359.2px`, `right = 367.2px` (`<= 390px`), zero horizontal clipping |
| `430x932` (Large Mobile) | **PASS** | Full `405px` phone frame centered with zero overflow |
| `768x1024` (Tablet) | **PASS** | Clean layout, no overlap or clipping |
| `1366x768` (Laptop) | **PASS** | Customer + Workshop views render cleanly |
| `1920x1080` (Desktop) | **PASS** | Full split/workspace layout renders cleanly |

---

## C. Customer Journey (Real Browser Verification)

- **Live-Turn Booking Creation:** Created live-turn booking `#SAYH4623` (turn `#13`) and post-fix `#SAYH4628` (turn `18`, `قص الشعر` + `منكير`, `230 ريال`) via `POST /api/bookings` (`HTTP 200`). Verified persistence across `page.reload()`.
- **Booking Details Modal (`تفاصيل الحجز`):** Confirmed single-hash booking code `#SAYH4628` and accurate employee display (`أي موظفة متاحة` when no preference was selected).
- **Booking Amendment (`تعديل الحجز`):** Confirmed customer submission (`تأكيد وإرسال التعديل للمشغل`) via `POST /api/bookings/%23SAYH4628/amend` returns **`HTTP 200`** even when the operator panel defaults to a different salon (`قصر الزمرد`), transitioning to `طلب تعديل مرسل — حالة الطلب: بانتظار الموافقة`.
- **Booking Cancellation:** Tested immediate cancellation (`POST /api/bookings/%23SAYH4624/cancel` -> `HTTP 200`, immediate `تم الإلغاء ❌`).
  - *Minor Remaining Observation (LOW):* The `تخطي التجميد للاختبار` cooldown banner/button did not render immediately upon returning to book after cancelling `#SAYH4624` in the initial run.

---

## D. Workshop Reception & Management Journey

Verified in real browser on `تاج العروس`:
- **Reception Queue & Booking Lifecycle:**
  - Quick approve (`قبول وتأكيد`) — **PASS**
  - Amendment approval (`قبول التعديل ✅`) — **PASS**
  - Service start (`بدء الخدمة`) — **PASS**
  - Temporary skip (`تخطي مؤقت` -> `Skipped`, turn `#13` preserved) — **PASS**
  - Restore to waiting (`إعادة إلى الانتظار` -> `Waiting`, turn `#13` preserved) — **PASS**
  - Complete service (`إنهاء الخدمة` -> `Completed`) — **PASS**
  - Manual booking (`+ إضافة حجز يدوي`) — **PASS**
- **Management Tabs:**
  - `إدارة الخدمات`, `إدارة الموظفات`, `إدارة العروض التسويقية`, `معرض الأعمال`, `الاشتراك والباقة`, and `التقارير وفرص سيح` all rendered and functioned cleanly.
  - `الاشتراك والباقة` PRO counters verified post-fix: `الخدمات: 5 / ∞`, `الموظفات: 3 / ∞`, `الحجوزات الشهرية: 3 / ∞`, `العروض: 2 / 6`, `معرض الأعمال: 3 / 20`.
  - *Minor Cosmetic Observation (LOW):* `اختبار 🧪` badge slightly overlaps the `لوحة الاستقبال` header title at certain widths.

---

## E. Owner / Admin Security & Auth Gate

- `#ownerScreen` renders **only** the `دخول لوحة إدارة سيح` login gate with **0** dashboard/financial/audit data exposed before authentication.
- Unauthenticated `GET /api/state` strips customer bookings, reception bookings, owner subscriptions, admin audit logs, and employee phone numbers.

---

## F. Automated Backend Security, CSRF & SSE Isolation Results

Executed after the final code edit against the restarted server (`http://localhost:3000/`):

1. **`test_security_and_fixes.js` — 16 / 16 PASSED**
   - Unauthenticated `/api/state` data scoping & phone stripping
   - `POST /api/reset` blocked (`401`) without admin auth
   - Spoofed `x-operator-role` rejected (`401`)
   - Cross-workshop isolation (`403` on Workshop B accessing Workshop A dashboard or approving Workshop A booking)
   - Concurrent approval race protection (`1` accepted, `1` rejected `400`)
   - Customer immediate cancel (`200`) & approving cancelled booking rejected (`409`)

2. **`test_post_fix_audit.js` — 13 / 13 PASSED**
   - Forged `sayh_admin_session` & `sayh_operator_session` cookies rejected (`401`)
   - Spoofed `?role=admin` on `/api/upgrade-receipts`, `/api/booking-receipts`, `/api/notifications` rejected (`401`)
   - `HttpOnly` & `SameSite=Lax` cookie flags verified
   - IDOR blocked (`403`) on `/api/reception/settings`, `/api/reception/profile`, `/api/reception/reports/taj_al_aroos`
   - SSE `booking_accepted` event delivered to Workshop A only (not Workshop B, not Anonymous)

3. **`test_prod_hardening.js` — 23 / 23 PASSED**
   - CSRF (`X-CSRF-Token`) & `Origin` validation enforced (`403` on missing/invalid)
   - Cross-workshop `403` enforcement across upload, `queue/start`, `skip`, `restore`, `queue/complete`, `queue/reset`, `advance-queue`, `services`, `employees`, `offers`, `portfolio`, and `upgrade-request`
   - `NODE_ENV=production` locks `isTestingMode === false`, disables `toggle-testing-mode`, `/api/reset`, `/api/cooldown/skip`, enforces `Secure` cookies, and rejects unauthenticated `switch-salon` (`401`)

---

## G. Browser Console & Network Telemetry (Post-Fix Verification)

- **Console / Page Errors:** `0`
- **Failed / `>= 400` Network Requests:** `0` across `50` tracked requests during post-fix verification.

---

## H. Files Modified During QA Fixes

- [`source/sayh_v164_project/web_runner/server.js`](file:///c:/Users/Khaled/OneDrive/Desktop/fluter/source/sayh_v164_project/web_runner/server.js#L3146-L3162) — Fixed `POST /api/bookings/:id/amend` authorization to check customer ownership / operator / admin instead of `requireWorkshopAccess`.
- [`source/sayh_v164_project/web_runner/js/mobile-ui.js`](file:///c:/Users/Khaled/OneDrive/Desktop/fluter/source/sayh_v164_project/web_runner/js/mobile-ui.js#L988-L990) — Fixed duplicate `##` booking code prefix and replaced `'سارة'` fallback with `'أي موظفة متاحة'`.
- [`source/sayh_v164_project/web_runner/css/styles.css`](file:///c:/Users/Khaled/OneDrive/Desktop/fluter/source/sayh_v164_project/web_runner/css/styles.css#L69-L72) — Made `.phone-wrapper` responsive (`min(405px, 100%)`) and added `@media (max-width: 430px)` rules.
- [`source/sayh_v164_project/web_runner/js/dashboards-ui.js`](file:///c:/Users/Khaled/OneDrive/Desktop/fluter/source/sayh_v164_project/web_runner/js/dashboards-ui.js#L974-L983) — Updated PRO `الخدمات` and `الموظفات` usage display to reflect active items (`5 / ∞`, `3 / ∞`).
