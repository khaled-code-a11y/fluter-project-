'use strict';
// Integration checks against LOCAL Auth + Functions emulators only.
const assert=require('node:assert/strict');
const project=process.env.GCLOUD_PROJECT;
const functionsHost=process.env.FIREBASE_FUNCTIONS_EMULATOR_HOST;
const authHost=process.env.FIREBASE_AUTH_EMULATOR_HOST;
const local=h=>/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(h||'');
if(!project?.startsWith('demo-')||!local(functionsHost)||!local(authHost))throw Error('Local demo Firebase emulators required');
const base=`http://${functionsHost}/${project}/me-central2/`;
async function invoke(name,data,token){
 const response=await fetch(base+name,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},body:JSON.stringify({data})});
 const body=await response.text();
 assert.ok(body.length<12000);
 assert.doesNotMatch(body,/iban|accountHolder|bankAccount|recipientPhone|recipientUid|stack trace/i);
 return {status:response.status,body};
}
async function signup(){
 const response=await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({returnSecureToken:true})});
 assert.equal(response.status,200,await response.text());
 return (await response.json()).idToken;
}
(async()=>{
 let count=0;
 const endpoints=[['salonGiftManagerAccess',{salonId:'salon_1'}],['salonGiftRecoveryStatus',{bookingId:'booking_1'}]];
 for(const [name,data] of endpoints){
  const noAuth=await invoke(name,data);assert.ok([400,401,403].includes(noAuth.status),`${name}: ${noAuth.status}`);count++;
 }
 const token=await signup();
 for(const [name,data] of endpoints){
  const noAppCheck=await invoke(name,data,token);
  assert.ok([400,401,403].includes(noAppCheck.status),`${name}: ${noAppCheck.status}`);count++;
 }
 console.log(`PASS V109: ${count} local emulator authentication/App Check denial requests`);
})().catch(e=>{console.error(e);process.exitCode=1});
