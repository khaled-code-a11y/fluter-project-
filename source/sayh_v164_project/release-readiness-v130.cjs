'use strict';
// Read-only release gate. Never connects to Firebase or deploys.
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const exists = p => fs.existsSync(path.join(root, p));
function evaluateReleaseReadiness({flutterBuildVerified=false, emulatorVerified=false, deviceVerified=false, productionRulesReviewed=false}={}) {
  const files = {
    flutterManifest: exists('flutter/pubspec.yaml'),
    flutterEntrypoint: exists('flutter/lib/main.dart'),
    flutterAndroidProject: exists('flutter/android/app/build.gradle') || exists('flutter/android/app/build.gradle.kts'),
    flutterIosProject: exists('flutter/ios/Runner.xcodeproj/project.pbxproj'),
    firebaseConfiguration: exists('firebase.json'),
    firestoreRules: exists('firestore.rules'),
    functionsEntrypoint: exists('functions/index.cjs'),
    emulatorHarness: exists('emulator-run-v112.sh'),
    giftScreens: exists('flutter/lib/gift_screens.dart'),
  };
  const checks = {
    ...files,
    fullAppIntegrated: false, // must be replaced by audited integration evidence in a future release gate
    flutterBuildVerified: flutterBuildVerified === true,
    emulatorVerified: emulatorVerified === true,
    deviceVerified: deviceVerified === true,
    productionRulesReviewed: productionRulesReviewed === true,
  };
  const blockers = Object.entries(checks).filter(([,ok])=>!ok).map(([name])=>name);
  return {
    readyForRelease: blockers.length===0,
    checks, blockers,
    notes: [
      'This repository is a gift-feature integration prototype, not a complete Flutter application.',
      'The Firestore rules cover gift-related paths only; do not deploy as the complete app policy.',
      'Local Node tests do not prove Flutter compilation, device behavior, or Firebase emulator security.',
      'Verification flags require independent evidence and must never be inferred from file presence.',
      'No deployment, external network requests, purchases, or production data access occur.'
    ]
  };
}
module.exports={evaluateReleaseReadiness};
if(require.main===module) {
 const result=evaluateReleaseReadiness();
 console.log(JSON.stringify(result,null,2));
 process.exitCode=result.readyForRelease?0:2;
}
