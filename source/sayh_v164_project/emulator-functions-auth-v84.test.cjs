 'use strict';
// HTTP integration checks for actual Functions/Auth emulators. Never run against production.
const assert=require('node:assert/strict');
const FUNCTIONS=process.env.FIREBASE_FUNCTIONS_EMULATOR_HOST;
const AUTH=process.env.FIREBASE_AUTH_EMULATOR_HOST;
const PROJECT=process.env.GCLOUD_PROJECT;
const endpoints=['recipientGiftView','recipientGiftAction','senderGiftBankDetails','senderMarkGiftTransferred','salonGiftAction','salonGiftAmend'];
function loopback(value){return /^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(value||'');}
if(!loopback(FUNCTIONS)||!loopback(AUTH)||!PROJECT?.startsWith('demo-'))throw Error('Refusing non-local Functions/Auth emulator or non-demo project');
const base=`http://${FUNCTIONS}/${PROJECT}/me-central2/`;
async function post(name,data,headers={}){
 const response=await fetch(base+name,{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify({data})});
 const body=await response.text();
 assert.ok(body.length<20000,'Unexpectedly large response');
 assert.doesNotMatch(body,/iban|accountHolder|giftBankAccount|stack trace/i,'Sensitive or internal details leaked');
 return {status:response.status,body};
}
async function signup(){
 const res=await fetch(`http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-emulator-key`,{
  method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
 assert.equal(res.status,200,`Auth emulator signup failed: ${await res.text()}`);
 const payload=await res.json();assert.ok(payload.idToken);return payload.idToken;
}
(async()=>{
 let count=0;
 for(const name of endpoints){
  const unauth=await post(name,{bookingId:'v84-test'});
  assert.ok([400,401,403].includes(unauth.status),`${name} unauthenticated: ${unauth.status} ${unauth.body}`);count++;
 }
 const token=await signup();
 for(const name of endpoints){
  // With enforceAppCheck:true, a valid Auth token alone MUST NOT grant access.
  const withoutAppCheck=await post(name,{bookingId:'v84-test'},{authorization:`Bearer ${token}`});
  assert.ok([400,401,403].includes(withoutAppCheck.status),`${name} missing App Check: ${withoutAppCheck.status} ${withoutAppCheck.body}`);count++;
 }
 console.log(`PASS: ${count} real Functions/Auth emulator access-denial requests`);
})().catch(e=>{console.error(e);process.exitCode=1;});
