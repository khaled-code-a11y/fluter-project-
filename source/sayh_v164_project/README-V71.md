# SAYH V71 — Gift callable consistency hardening

Changes: recipient gift view now verifies current recipient UID and salon ID against the authoritative gift record within a Firestore transaction. Sender bank details now reads the gift and salon bank account in a single Firestore transaction. Seven focused Node.js tests cover these conditions.

Run: `node --test gift-callable-v71.test.cjs`.

Important: Firestore Emulator and Flutter SDK have NOT been run. The full application and Firebase rules still require independent security review. No deployment performed.
