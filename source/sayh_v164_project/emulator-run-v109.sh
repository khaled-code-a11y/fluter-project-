#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v firebase >/dev/null || { echo 'Firebase CLI required' >&2; exit 2; }
command -v java >/dev/null || { echo 'Java required' >&2; exit 2; }
[[ "${GCLOUD_PROJECT:-demo-sayh-offline}" == demo-* ]] || { echo 'Demo project required' >&2; exit 2; }
export GCLOUD_PROJECT=demo-sayh-offline
unset GOOGLE_APPLICATION_CREDENTIALS
firebase emulators:exec --only firestore,auth,functions --project "$GCLOUD_PROJECT" \
  'node emulator-manager-gift-v109.test.cjs && node emulator-security.test.cjs && node emulator-functions-auth-v84.test.cjs'
