 'use strict';
// REAL Firestore emulator REST test. No production credentials or non-demo project allowed.
const assert=require('node:assert/strict');
const host=process.env.FIRESTORE_EMULATOR_HOST;
const project=process.env.GCLOUD_PROJECT||'demo-sayh-offline';
if(!host||!/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(host))throw Error('Loopback Firestore emulator required');
if(!/^demo-[a-z0-9-]+$/.test(project))throw Error('Refusing non-demo project');
const base=`http://${host}/v1/projects/${project}/databases/(default)/documents`;
const headers={'Content-Type':'application/json',Authorization:'Bearer owner'};
const name=p=>`projects/${project}/databases/(default)/documents/${p}`;
const str=x=>({stringValue:String(x)});
async function call(path,body){const r=await fetch(`${base}${path}`,{method:'POST',headers,body:JSON.stringify(body)});const raw=await r.text();let data;try{data=JSON.parse(raw)}catch{data={raw}};return {status:r.status,data};}
async function patch(path,fields){const r=await fetch(`${base}/${path}`,{method:'PATCH',headers,body:JSON.stringify({fields})});const data=await r.json();assert.equal(r.status,200,JSON.stringify(data));return data;}
async function get(path){const r=await fetch(`${base}/${path}`,{headers});assert.equal(r.status,200);return r.json();}
async function run(){
 const id=`v82_${process.pid}_${Date.now()}`;const gift=`gifts/${id}`;const view=`giftRecipientViews/recipient_${id}/items/${id}`;
 const initial=await patch(gift,{revision:{integerValue:'1'},recipientUid:str('old'),workflowStatus:str('awaiting_recipient')});
 // Two simultaneous conditional writes based on the same server updateTime.
 const expected=initial.updateTime;
 const updates=[
  {update:{name:name(gift),fields:{revision:{integerValue:'2'},recipientUid:str('new'),workflowStatus:str('awaiting_recipient')}},currentDocument:{updateTime:expected}},
  {update:{name:name(gift),fields:{revision:{integerValue:'2'},recipientUid:str('old'),workflowStatus:str('recipient_accepted')}},currentDocument:{updateTime:expected}}
 ];
 const [a,b]=await Promise.all(updates.map(write=>call(':commit',{writes:[write]})));
 assert.equal([a,b].filter(x=>x.status===200).length,1,'exactly one stale-revision commit may succeed');
 assert.equal([a,b].filter(x=>x.status!==200).length,1,'stale commit must fail');
 const current=await get(gift);
 assert.equal(current.fields.revision.integerValue,'2');
 const winner=current.fields.recipientUid.stringValue;
 // Atomic authoritative gift + projection update in one Firestore commit.
 const next={update:{name:name(gift),fields:{revision:{integerValue:'3'},recipientUid:str('fresh'),workflowStatus:str('awaiting_recipient')}},currentDocument:{updateTime:current.updateTime}};
 const projection={update:{name:name(view),fields:{bookingId:str(id),revision:{integerValue:'3'},status:str('pending')}},currentDocument:{exists:false}};
 const commit=await call(':commit',{writes:[next,projection]});assert.equal(commit.status,200,JSON.stringify(commit.data));
 const [finalGift,finalView]=await Promise.all([get(gift),get(view)]);
 assert.equal(finalGift.fields.revision.integerValue,finalView.fields.revision.integerValue);
 assert.equal(finalGift.fields.recipientUid.stringValue,'fresh');
 assert.ok(['new','old'].includes(winner));
 console.log('PASS V82: real Firestore emulator conditional conflict and atomic projection');
}
run().catch(e=>{console.error(e);process.exitCode=1});
