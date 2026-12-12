'use strict';
// Run ONLY against the Firestore Emulator. This is intentionally not a local mock test.
const assert=require('node:assert/strict');
const BASE=process.env.FIRESTORE_EMULATOR_HOST;
const PROJECT=process.env.GCLOUD_PROJECT||'demo-sayh-offline';
if(!BASE)throw Error('Set FIRESTORE_EMULATOR_HOST=127.0.0.1:8088 and start Firebase Emulator first');
if(!/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(BASE))throw Error('Refusing non-loopback emulator host');
if(!PROJECT.startsWith('demo-'))throw Error('Refusing non-demo project');
const prefix=`http://${BASE}/v1/projects/${PROJECT}/databases/(default)/documents/`;
async function checkDenied(path){
 const url=prefix+path;
 for(const [method,body] of [['GET',undefined],['PATCH',JSON.stringify({fields:{status:{stringValue:'sent'}}})],['DELETE',undefined]]){
  const res=await fetch(url,{method,headers:{'Content-Type':'application/json'},body});
  assert.equal(res.status,403,`${method} ${path}: expected permission denied, got ${res.status} ${await res.text()}`);
 }
}
(async()=>{
 await checkDenied('privateDeviceTokens/testUser');
 await checkDenied('salons/testSalon/notificationOutbox/testEvent');
 await checkDenied('salons/testSalon/bookings/testBooking');
 console.log('PASS: 9 unauthenticated emulator operations denied by rules');
})().catch(e=>{console.error(e);process.exitCode=1;});
