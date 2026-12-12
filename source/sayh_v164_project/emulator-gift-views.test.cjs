'use strict';
// Real Firestore emulator integration test. Never run against production.
const assert=require('node:assert/strict');
const host=process.env.FIRESTORE_EMULATOR_HOST;
const project=process.env.GCLOUD_PROJECT||'demo-sayh-offline';
if(!host||!/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(host))throw Error('Local FIRESTORE_EMULATOR_HOST required');
if(!/^demo-[a-z0-9-]+$/.test(project))throw Error('Demo project required');
const root=`http://${host}/v1/projects/${project}/databases/(default)/documents`;
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const token=uid=>`${enc({alg:'none',typ:'JWT'})}.${enc({iss:`https://securetoken.google.com/${project}`,aud:project,sub:uid,user_id:uid,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,firebase:{sign_in_provider:'custom'}})}.`;
async function request(path,method='GET',uid=null,body){const headers={'Content-Type':'application/json'};if(uid)headers.Authorization=`Bearer ${token(uid)}`;return fetch(`${root}/${path}`,{method,headers,body:body?JSON.stringify(body):undefined});}
(async()=>{
 const path='giftRecipientViews/recipientA/items/bookingA';
 // Emulator-only admin bypass to seed server-written projection. Authorization Bearer owner is emulator admin.
 const admin=await fetch(`${root}/${path}`,{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields:{salonName:{stringValue:'Demo Salon'},status:{stringValue:'pending'}}})});
 assert.equal(admin.status,200,`seed failed: ${admin.status} ${await admin.text()}`);
 const tests=[
 ['recipient can read',()=>request(path,'GET','recipientA'),200],
 ['other user cannot read',()=>request(path,'GET','recipientB'),403],
 ['anonymous cannot read',()=>request(path),403],
 ['recipient cannot update',()=>request(path,'PATCH','recipientA',{fields:{status:{stringValue:'accepted'}}}),403],
 ['recipient cannot delete',()=>request(path,'DELETE','recipientA'),403],
 ['other user cannot create',()=>request('giftRecipientViews/recipientA/items/bookingB','PATCH','recipientB',{fields:{status:{stringValue:'accepted'}}}),403],
 ['recipient cannot access device tokens',()=>request('privateDeviceTokens/recipientA','GET','recipientA'),403],
 ['recipient cannot access salon outbox',()=>request('salons/salonA/notificationOutbox/eventA','GET','recipientA'),403]
 ];
 for(const [name,run,expected] of tests){const res=await run();assert.equal(res.status,expected,`${name}: ${res.status} ${await res.text()}`);console.log(`PASS ${name}`);}
})().catch(e=>{console.error(e);process.exitCode=1;});
