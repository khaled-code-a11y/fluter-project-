'use strict';
// REAL Firestore emulator only. Never run against production.
const assert=require('node:assert/strict');
const host=process.env.FIRESTORE_EMULATOR_HOST;
const project=process.env.GCLOUD_PROJECT||'demo-sayh-offline';
if(!host||!/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(host))throw Error('Loopback FIRESTORE_EMULATOR_HOST required');
if(!/^demo-[a-z0-9-]+$/.test(project))throw Error('Demo project required');
const root=`http://${host}/v1/projects/${project}/databases/(default)/documents`;
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const token=uid=>`${enc({alg:'none',typ:'JWT'})}.${enc({iss:`https://securetoken.google.com/${project}`,aud:project,sub:uid,user_id:uid,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,firebase:{sign_in_provider:'custom'}})}.`;
const adminHeaders={'Content-Type':'application/json',Authorization:'Bearer owner'};
const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(v)}:{stringValue:v}]));
async function req(path,method='GET',uid,body){const headers=uid?{'Content-Type':'application/json',Authorization:`Bearer ${token(uid)}`}:adminHeaders;return fetch(`${root}/${path}`,{method,headers,body:body?JSON.stringify(body):undefined});}
async function expect(res,code,label){const body=await res.text();assert.equal(res.status,code,`${label}: ${res.status} ${body}`);}
(async()=>{
 const suffix=`v80_${process.pid}_${Date.now()}`;
 const booking=`booking_${suffix}`;const old=`old_${suffix}`;const fresh=`new_${suffix}`;
 const oldPath=`giftRecipientViews/${old}/items/${booking}`;
 const newPath=`giftRecipientViews/${fresh}/items/${booking}`;
 const giftPath=`gifts/${booking}`;
 // Admin SDK equivalent bypass only for emulator fixtures.
 await expect(await req(giftPath,'PATCH',null,{fields:fields({bookingId:booking,recipientUid:old,revision:1})}),200,'seed authoritative gift');
 await expect(await req(oldPath,'PATCH',null,{fields:fields({bookingId:booking,revision:1,status:'pending'})}),200,'seed old projection');
 await expect(await req(oldPath,'GET',old),200,'old owner initially reads');
 await expect(await req(oldPath,'GET',fresh),403,'new user cannot read old view');
 // Emulate atomic server reassignment using Firestore REST commit: delete old projection,
 // create new projection, update authoritative gift in ONE commit.
 const commit=`http://${host}/v1/projects/${project}/databases/(default)/documents:commit`;
 const name=p=>`projects/${project}/databases/(default)/documents/${p}`;
 const writes=[
  {delete:name(oldPath)},
  {update:{name:name(newPath),fields:fields({bookingId:booking,revision:2,status:'pending'})},currentDocument:{exists:false}},
  {update:{name:name(giftPath),fields:fields({bookingId:booking,recipientUid:fresh,revision:2})}}
 ];
 await expect(await fetch(commit,{method:'POST',headers:adminHeaders,body:JSON.stringify({writes})}),200,'atomic reassignment commit');
 await expect(await req(oldPath,'GET',old),404,'old recipient view removed');
 await expect(await req(newPath,'GET',fresh),200,'new recipient reads new view');
 await expect(await req(newPath,'GET',old),403,'old recipient denied new view');
 await expect(await req(giftPath,'GET',old),403,'old recipient denied authoritative gift');
 await expect(await req(newPath,'PATCH',fresh,{fields:fields({revision:99})}),403,'new recipient cannot forge revision');
 await expect(await req(newPath,'DELETE',fresh),403,'new recipient cannot delete view');
 console.log('PASS V80: Firestore emulator atomic reassignment and client rules');
})().catch(e=>{console.error(e);process.exitCode=1});
