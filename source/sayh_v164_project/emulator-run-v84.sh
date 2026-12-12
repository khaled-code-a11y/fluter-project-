#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v firebase >/dev/null || { echo 'Firebase CLI required' >&2; exit 2; }
command -v java >/dev/null || { echo 'Java required' >&2; exit 2; }
[[ "${GCLOUD_PROJECT:-demo-sayh-offline}" == demo-* ]] || { echo 'Only demo projects allowed' >&2; exit 2; }
export GCLOUD_PROJECT=demo-sayh-offline
unset GOOGLE_APPLICATION_CREDENTIALS
firebase emulators:exec --only firestore,auth,functions --project "$GCLOUD_PROJECT" \
  'node emulator-functions-auth-v84.test.cjs && node emulator-security.test.cjs && node emulator-gift-views.test.cjs && node emulator-recipient-reassignment-v80.test.cjs && node emulator-gift-conflicts-v82.test.cjs'
