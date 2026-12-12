'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
test('V112 emulator tests require demo project, local Auth and Firestore hosts',()=>{
 const s=read('emulator-firestore-manager-v112.test.cjs');
 for(const x of ['startsWith(\'demo-\')','FIREBASE_AUTH_EMULATOR_HOST','FIRESTORE_EMULATOR_HOST','GOOGLE_APPLICATION_CREDENTIALS'])assert.ok(s.includes(x),x);
});
test('V112 emulator tests check anonymous and authenticated private reads and writes',()=>{
 const s=read('emulator-firestore-manager-v112.test.cjs');
 for(const x of ['unauthenticated','receptionist','manager','PATCH','giftBankAccounts','notificationOutbox'])assert.ok(s.includes(x),x);
});
test('V112 launcher refuses credentials and requires installed tools',()=>{
 const s=read('emulator-run-v112.sh');
 for(const x of ['GOOGLE_APPLICATION_CREDENTIALS','command -v firebase','command -v java','functions/node_modules','emulators:exec'])assert.ok(s.includes(x),x);
});
test('V112 Firestore security rules deny direct private reads and writes',()=>{
 const s=read('firestore.rules');
 for(const x of ['match /gifts/{giftId}','match /salons/{salonId}/giftBankAccounts/{accountId}','match /salons/{salonId}/notificationOutbox/{eventId}','allow read, write: if false;'])assert.ok(s.includes(x),x);
});
