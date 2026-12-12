# SAYH V116 — manager live role recheck

The gift manager diagnostic screen is now bound to its salon and Firebase Functions instance. It checks live manager authorization on mount, polls every 20 seconds, and checks again after an inspection response before rendering it. Failed/revoked authorization invalidates the visible result. It cancels timers and discards stale session responses. Server-side checks remain authoritative.

Limitations: Polling cannot guarantee instant revocation or protect against a role change between the final role probe and display. Real-time listeners or stronger server-issued session semantics would be needed for that guarantee. Firebase Emulator and Flutter compile were not executed.
