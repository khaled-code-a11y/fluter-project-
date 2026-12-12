'use strict';
// Actual Firestore Emulator REST test; run only against a loopback demo project.
const assert=require('node:assert/strict');
const host=process.env.FIRESTORE_EMULATOR_HOST;
const project=process.env.GCLOUD_PROJECT||'demo-sayh-offline';
if(!host||!/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(host))throw Error('Loopback emulator required');
if(!/^demo-[a-z0-9-]+$/.test(project))throw Error('Demo project required');
const base=`http://${host}/v1/projects/${project}/databases/(default)/documents`;
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const token=uid=>`${enc({alg:'none',typ:'JWT'})}.${enc({iss:`https://securetoken.google.com/${project}`,aud:project,sub:uid,user_id:uid,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,firebase:{sign_in_provider:'custom'}})}.`;
const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(v)}:{stringValue:v}]));
async function call(path,method='GET',uid,body){return fetch(`${base}/${path}`,{method,headers:{'Content-Type':'application/json',Authorization:uid?`Bearer ${token(uid)}`:'Bearer owner'},body:body?JSON.stringify(body):undefined});}
async function expect(res,status,label){const body=await res.text();assert.equal(res.status,status,`${label}: ${res.status} ${body}`);}
(async()=>{
 const id=`v89_${process.pid}_${Date.now()}`,uid=`recipient_${id}`;
 await expect(await call(`gifts/${id}`,'PATCH',null,{fields:fields({bookingId:id,recipientUid:uid,revision:1})}),200,'seed authoritative gift');
 await expect(await call(`giftRecipientViews/${uid}/items/${id}`,'PATCH',null,{fields:fields({bookingId:id,revision:1,status:'pending'})}),200,'seed projection');
 await expect(await call(`giftRecipientViews/${uid}/items/${id}`,'GET',uid),200,'get matching document');
 await expect(await call(`giftRecipientViews/${uid}/items`,'GET',uid),403,'list prohibited');
 await expect(await call(`giftRecipientViews/${uid}/items/${id}`,'GET',`other_${id}`),403,'other user prohibited');
 await expect(await call(`gifts/${id}`,'PATCH',null,{fields:fields({bookingId:id,recipientUid:`other_${id}`,revision:2})}),200,'reassign gift');
 await expect(await call(`giftRecipientViews/${uid}/items/${id}`,'GET',uid),403,'stale owner prohibited');
 console.log('PASS V89: get allowed, list denied, reassigned projection denied');
})().catch(e=>{console.error(e);process.exitCode=1});
