 'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=__dirname;
test('V84 all six production callable endpoints enforce App Check',()=>{
 const entry=fs.readFileSync(path.join(root,'functions/index.cjs'),'utf8');
 assert.match(entry,/onCall\(\{region:'me-central2',enforceAppCheck:true\}/);
 for(const name of ['recipientGiftView','recipientGiftAction','senderGiftBankDetails','senderMarkGiftTransferred','salonGiftAction','salonGiftAmend'])assert.match(entry,new RegExp(`exports\\.${name}=wrap\\('${name}'\\)`));
});
test('V84 emulator test requires loopback and demo project',()=>{
 const script=fs.readFileSync(path.join(root,'emulator-functions-auth-v84.test.cjs'),'utf8');
 assert.match(script,/127\\\.0\\\.0\\\.1/);assert.match(script,/startsWith\('demo-'\)/);
 assert.match(script,/Refusing non-local/);
});
test('V84 tests both anonymous and signed-in without App Check',()=>{
 const script=fs.readFileSync(path.join(root,'emulator-functions-auth-v84.test.cjs'),'utf8');
 assert.match(script,/const unauth=await post/);assert.match(script,/authorization:`Bearer \$\{token\}`/);
 assert.match(script,/withoutAppCheck/);
});
test('V84 runner includes Auth, Functions and Firestore emulators',()=>{
 const script=fs.readFileSync(path.join(root,'emulator-run-v84.sh'),'utf8');
 assert.match(script,/--only firestore,auth,functions/);
 assert.match(script,/emulator-functions-auth-v84\.test\.cjs/);
 assert.match(script,/unset GOOGLE_APPLICATION_CREDENTIALS/);
});
