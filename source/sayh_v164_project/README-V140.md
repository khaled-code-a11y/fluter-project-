# SAYH V140 — Customer booking identity binding

Added customerBookingCreate callable. UID is taken exclusively from Firebase verified auth context; rejects caller-supplied UID, requires App Check, validates an active salon service transactionally, and creates pending booking with server timestamp and revision 0. Existing V139 customer view can now validate owner identity. No phone-number fallback.

Caveats: booking creation presently supports one service per booking; multi-service requests and verified customer registration flows still require integration. Firebase Emulator/live integration not executed. No deployment.

Local test exit: 0
