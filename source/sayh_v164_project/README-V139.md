# SAYH V139 — Minimal booking views

Added `salonBookingView` Firebase callable for authenticated, App-Check-protected views. Staff: bounded 30 most recent bookings per salon, role and active membership checked. Customer: fetch by booking ID only, require matching `customerUid` in authoritative record; older bookings without verified UID remain inaccessible until securely migrated. Projection deliberately excludes name, phone, prices, bank details. Firestore rules remain deny-by-default.

Important: No Firebase Emulator/live integration run. Staff list is bounded and may need cursor pagination later. Booking schema must populate `customerUid` securely in creation path; no fallback to phone number.
