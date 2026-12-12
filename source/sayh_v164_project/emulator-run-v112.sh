#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
[[ "${GCLOUD_PROJECT:-demo-sayh-offline}" == demo-* ]] || { echo 'REFUSED: demo project only' >&2; exit 2; }
[[ -z "${GOOGLE_APPLICATION_CREDENTIALS:-}" ]] || { echo 'REFUSED: production credentials present' >&2; exit 2; }
command -v firebase >/dev/null || { echo 'NOT RUN: Firebase CLI missing' >&2; exit 3; }
command -v java >/dev/null || { echo 'NOT RUN: Java missing' >&2; exit 3; }
[[ -d functions/node_modules ]] || { echo 'NOT RUN: Functions dependencies missing' >&2; exit 3; }
export GCLOUD_PROJECT=demo-sayh-offline
firebase emulators:exec --only firestore,auth,functions --project "$GCLOUD_PROJECT" \
 'node --test emulator-firestore-manager-v112.test.cjs && node emulator-manager-gift-v109.test.cjs'
