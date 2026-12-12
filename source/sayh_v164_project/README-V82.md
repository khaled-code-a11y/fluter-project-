# SAYH V82 — Firestore Emulator concurrency verification harness

Adds `emulator-gift-conflicts-v82.test.cjs`, a **real Firestore Emulator REST** test covering two simultaneous conditional commits from the same document revision (exactly one succeeds), and a multi-document atomic commit synchronizing a gift and its recipient view. This tests Firestore conditional atomicity, **not** the entire Cloud Functions handler or Firebase Auth/App Check integration.

Run real tests on a development machine with Firebase CLI, Java and network access to install/download emulator if necessary:

```bash
bash emulator-run-v82.sh
```

The runner is restricted to a demo Firebase project and loopback emulator host. It does not deploy or send notifications. The local Node contract tests are separate and can run without Firebase.

**Remaining**: execute this suite against actual Emulator, add concurrent callable integration against functions emulator with authenticated identities, test FCM token race and Flutter on devices, review cost and deployment security before launch.
