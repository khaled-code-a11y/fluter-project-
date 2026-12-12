# SAYH V142 — per-service cancellation approval

Adds Firebase callable `multiBookingServiceCancel` and `booking-group-change-v142.cjs`. Customer may request cancellation of one service in a multi-service booking. Salon owner/manager/reception may approve or reject. Uses Firestore transaction and revision checking, does not alter other services, does not allocate queue numbers, and does not automatically cancel. Six local tests passed.

Limitations: no Firebase Emulator execution, no deployed validation, no client UI, no group-level coordinated approval or service amendment. Integration with queue views, cancellation notifications, and group aggregate state remains to be validated. Existing source files retained.
