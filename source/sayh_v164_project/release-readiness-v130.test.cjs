'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {evaluateReleaseReadiness}=require('./release-readiness-v130.cjs');
test('release gate fails closed on unverified integrations',()=>{
 const result=evaluateReleaseReadiness();
 assert.equal(result.readyForRelease,false);
 assert.ok(result.blockers.includes('flutterAndroidProject'));
 assert.ok(result.blockers.includes('emulatorVerified'));
});
test('existing gift code and Firebase harness are inventoried',()=>{
 const result=evaluateReleaseReadiness();
 assert.equal(result.checks.giftScreens,true);
 assert.equal(result.checks.functionsEntrypoint,true);
 assert.equal(result.checks.emulatorHarness,true);
});
test('evidence flags cannot be faked by truthy strings',()=>{
 const result=evaluateReleaseReadiness({flutterBuildVerified:'yes',emulatorVerified:1,deviceVerified:'true',productionRulesReviewed:'ok'});
 assert.equal(result.checks.flutterBuildVerified,false);
 assert.equal(result.checks.emulatorVerified,false);
 assert.equal(result.checks.deviceVerified,false);
 assert.equal(result.checks.productionRulesReviewed,false);
});
test('even claimed verifications cannot bypass missing platform projects and full app integration',()=>{
 const result=evaluateReleaseReadiness({flutterBuildVerified:true,emulatorVerified:true,deviceVerified:true,productionRulesReviewed:true});
 assert.equal(result.readyForRelease,false);
 assert.ok(result.blockers.includes('flutterAndroidProject'));
});
test('release report explicitly disclaims production readiness',()=>{
 const result=evaluateReleaseReadiness();
 assert.match(result.notes.join(' '),/not a complete Flutter application/);
 assert.match(result.notes.join(' '),/do not deploy/);
});
