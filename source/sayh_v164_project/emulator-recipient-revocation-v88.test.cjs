'use strict';
// Run only with loopback Firestore emulator and demo project; do not use production.
const assert=require('node:assert/strict');
const host=process.env.FIRESTORE_EMULATOR_HOST;
const project=process.env.GCLOUD_PROJECT||'demo-sayh-offline';
if(!host||!/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(host))throw Error('Loopback emulator required');
if(!/^demo-[a-z0-9-]+$/.test(project))throw Error('Demo project required');
const root=`http://${host}/v1/projects/${project}/databases/(default)/documents`;
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const token=uid=>`${enc({alg:'none',typ:'JWT'})}.${enc({iss:`https://securetoken.google.com/${project}`,aud:project,sub:uid,user_id:uid,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+3600,firebase:{sign_in_provider:'custom'}})}.`;
const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(v)}:{stringValue:v}]));
async function req(path,method='GET',uid,body){const headers=uid?{'Content-Type':'application/json',Authorization:`Bearer ${token(uid)}`}:{'Content-Type':'application/json',Authorization:'Bearer owner'};return fetch(`${root}/${path}`,{method,headers,body:body?JSON.stringify(body):undefined});}
async function status(r,expected,label){const body=await r.text();assert.equal(r.status,expected,`${label}: ${r.status} ${body}`);}
(async()=>{
 const id=`v88_${process.pid}_${Date.now()}`;const old=`old_${id}`,fresh=`fresh_${id}`;
 const gift=`gifts/${id}`,view=`giftRecipientViews/${old}/items/${id}`;
 await status(await req(gift,'PATCH',null,{fields:fields({bookingId:id,recipientUid:old,revision:1})}),200,'seed gift');
 await status(await req(view,'PATCH',null,{fields:fields({bookingId:id,revision:1,status:'pending'})}),200,'seed view');
 await status(await req(view,'GET',old),200,'owner may read matching revision');
 // Simulate delayed cleanup: change authoritative owner WITHOUT deleting stale view.
 await status(await req(gift,'PATCH',null,{fields:fields({bookingId:id,recipientUid:fresh,revision:2})}),200,'reassign authoritative gift');
 await status(await req(view,'GET',old),403,'stale owner denied despite lingering projection');
 await status(await req(view,'GET',fresh),403,'new owner cannot read old projection');
 await status(await req(gift,'PATCH',null,{fields:fields({bookingId:id,recipientUid:old,revision:3})}),200,'restore owner new revision');
 await status(await req(view,'GET',old),403,'old revision denied even for restored owner');
 await status(await req(view,'PATCH',old,{fields:fields({revision:3})}),403,'client cannot forge revision');
 console.log('PASS V88: live ownership and revision enforced by Firestore rules');
})().catch(e=>{console.error(e);process.exitCode=1});
