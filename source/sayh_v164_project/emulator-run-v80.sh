#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v firebase >/dev/null 2>&1; then
  echo 'Firebase CLI required: npm install -g firebase-tools' >&2; exit 2
fi
if ! command -v java >/dev/null 2>&1; then
  echo 'Java required for Firestore Emulator' >&2; exit 2
fi
export GCLOUD_PROJECT=demo-sayh-offline
# firebase emulators:exec sets emulator host variables for the child command.
# Do NOT pass a real Firebase project ID or production credentials.
unset GOOGLE_APPLICATION_CREDENTIALS
firebase emulators:exec --only firestore --project "$GCLOUD_PROJECT" \
  'node emulator-security.test.cjs && node emulator-gift-views.test.cjs && node emulator-recipient-reassignment-v80.test.cjs'
