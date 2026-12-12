'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const root=__dirname;
const read=p=>fs.readFileSync(`${root}/${p}`,'utf8');
test('V109 emulator runner is demo-only and never uses production credentials',()=>{
 const s=read('emulator-run-v109.sh');assert.match(s,/demo-sayh-offline/);assert.match(s,/unset GOOGLE_APPLICATION_CREDENTIALS/);assert.match(s,/--only firestore,auth,functions/);
});
test('V109 integration test refuses nonlocal endpoints',()=>{
 const s=read('emulator-manager-gift-v109.test.cjs');assert.match(s,/startsWith\('demo-'\)/);assert.match(s,/local\(functionsHost\)/);assert.match(s,/local\(authHost\)/);
});
test('V109 integration test covers both manager entry and recovery callable',()=>{
 const s=read('emulator-manager-gift-v109.test.cjs');assert.match(s,/salonGiftManagerAccess/);assert.match(s,/salonGiftRecoveryStatus/);
});
test('V109 integration test covers unauthenticated and missing App Check',()=>{
 const s=read('emulator-manager-gift-v109.test.cjs');assert.match(s,/noAuth/);assert.match(s,/noAppCheck/);
});
test('V109 manager authorization is rechecked for each recovery request',()=>{
 const s=read('functions/gift-callable-v69.cjs');const start=s.indexOf('async function salonGiftRecoveryStatus('),end=s.indexOf('async function salonGiftAction(',start);const body=s.slice(start,end);assert.match(body,/salonSnap\.data\(\)\.giftManagerUid!==uid/);assert.match(body,/salonSnap\.data\(\)\.giftsEnabled!==true/);assert.match(body,/gift\.salonManagerUid!==uid/);
});
test('V109 no direct Firestore access to gifts is granted',()=>{
 const s=read('firestore.rules');assert.match(s,/allow read, write: if false;/);assert.doesNotMatch(s,/allow read, write: if true;/);
});
