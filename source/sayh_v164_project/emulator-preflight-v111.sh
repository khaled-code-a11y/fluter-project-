#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ "${GCLOUD_PROJECT:-demo-sayh-offline}" != demo-* ]]; then echo 'REFUSED: demo project required' >&2; exit 2; fi
if [[ -n "${GOOGLE_APPLICATION_CREDENTIALS:-}" ]]; then echo 'REFUSED: production credentials present' >&2; exit 2; fi
if ! command -v firebase >/dev/null 2>&1; then echo 'NOT RUN: Firebase CLI unavailable. No emulator tests executed.'; exit 3; fi
if ! command -v java >/dev/null 2>&1; then echo 'NOT RUN: Java unavailable. No emulator tests executed.'; exit 3; fi
if [[ ! -d functions/node_modules ]]; then echo 'NOT RUN: Firebase Functions dependencies not installed. No emulator tests executed.'; exit 3; fi
exec ./emulator-run-v109.sh
