# Phase 0 — Repository Baseline & Architecture

## 1. Project Structure
- **Web Backend & Frontend**: `source/sayh_v164_project/web_runner/`
  - `server.js`: Zero-dependency Node.js HTTP server (`http`, `fs`, `path`, `crypto`) serving REST APIs, SSE (`/api/realtime/stream`), and static SPA assets.
  - `index.html`: Single-page container hosting Customer mobile view, Workshop Reception tablet view, and Owner/Admin dashboard.
  - `js/state.js`: Client state store, CSRF-aware `fetch` wrapper, `apiRequest`, SSE listener, and auth/booking/amendment handlers.
  - `js/mobile-ui.js`, `js/dashboards-ui.js`, `js/offers-marketplace.js`: UI renderers for Customer, Workshop, and Owner/Admin views.
  - `data/*.json` & `uploads/`: Persistent JSON files and uploaded media/receipts.
- **Flutter Mobile App**: `source/sayh_v164_project/flutter/`
  - `pubspec.yaml`: `name: sayh_app`, version `1.64.0+164`, Firebase dependencies (`firebase_core`, `firebase_auth`, `cloud_functions`, `cloud_firestore`, `flutter_secure_storage`).
  - `lib/`: Models (`models.dart` with `BookingState`), services (`app_data_service.dart`, `firestore_service.dart`), and screens.
  - `test/`: `booking_cancellation_confirmation_test.dart`, `queue_preview_test.dart`, `sayh_app_smoke_test.dart`.
  - `android/` & `ios/`: Currently contain only `android/app/google-services.json` and `ios/Runner/GoogleService-Info.plist` (Gradle/Manifest and Xcode Runner files require `flutter create` on a Flutter/Xcode host).

## 2. Known Environment Limitations
- `flutter` SDK and `Xcode` are not installed on this Windows host; Flutter analyzer/test/APK/IPA builds are unexecuted here.
