 'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function fixture(){
 const docs=new Map(Object.entries({
  'gifts/g1':{bookingId:'g1',salonId:'s1',bookingSalonId:'s1',senderUid:'sender',recipientUid:'recipient',salonManagerUid:'manager',workflowStatus:'requested',revision:0},
  'giftRecipientViews/recipient/items/g1':{bookingId:'g1',salonId:'s1',senderName:'مُهدي',salonName:'مشغل',serviceNames:['خدمة'],status:'pending',appointmentAt:'2026-12-01T12:00:00Z',revision:0},
  'salons/s1':{giftManagerUid:'manager',giftsEnabled:true,giftBankAccount:{bankName:'بنك',accountHolder:'مشغل',iban:'SA0000000000000000000000'}},
 }));
 let writes=0;
 const ref=path=>({path,collection:name=>({doc:id=>ref(path+'/'+name+'/'+(id||'audit-'+Math.random()))})});
 const db={collection:name=>({doc:id=>ref(name+'/'+id)}),runTransaction:async fn=>{
  const changes=[];
  const tx={get:async r=>({exists:docs.has(r.path),data:()=>structuredClone(docs.get(r.path))}),
   update:(r,p)=>changes.push(['update',r.path,p]),create:(r,p)=>changes.push(['create',r.path,p]),delete:r=>changes.push(['delete',r.path])};
  const result=await fn(tx);
  for(const [op,path,p] of changes){if(op==='delete')docs.delete(path);else if(op==='create'){if(docs.has(path))throw Error('already-exists');docs.set(path,structuredClone(p));}else{if(!docs.has(path))throw Error('not-found');docs.set(path,{...docs.get(path),...structuredClone(p)});}}
  writes+=changes.length;return result;
 }};
 const api=createGiftCallables({db,clock:()=> '2026-11-15T10:00:00Z'});
 const call=(uid,data,app=true)=>({auth:uid?{uid}:undefined,app:app?{appId:'demo'}:undefined,data:{bookingId:'g1',...data}});
 return {api,docs,call,get writes(){return writes}};
}
test('V85 recipient action matrix blocks sender and manager at every recipient transition',async()=>{
 for(const action of ['accept','decline','requestReschedule']){
  const f=fixture();await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
  for(const uid of ['sender','manager','stranger'])await assert.rejects(f.api.recipientGiftAction(f.call(uid,{action})),{code:'permission-denied'});
  assert.equal(f.docs.get('gifts/g1').workflowStatus,'awaiting_recipient');
  await f.api.recipientGiftAction(f.call('recipient',{action}));
 }
});
test('V85 salon action matrix denies sender recipient and stranger without mutations',async()=>{
 for(const action of ['preapprove','confirmBooking','confirmPayment','rejectPayment']){
  const f=fixture();const before=f.writes;
  for(const uid of ['sender','recipient','stranger'])await assert.rejects(f.api.salonGiftAction(f.call(uid,{action})),{code:'permission-denied'});
  assert.equal(f.writes,before);
 }
});
test('V85 sender bank and transfer endpoints deny every other role',async()=>{
 const f=fixture();await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
 await f.api.recipientGiftAction(f.call('recipient',{action:'accept'}));
 await f.api.salonGiftAction(f.call('manager',{action:'confirmBooking'}));
 const before=f.writes;
 for(const uid of ['recipient','manager','stranger']){
  await assert.rejects(f.api.senderGiftBankDetails(f.call(uid)),{code:'permission-denied'});
  await assert.rejects(f.api.senderMarkGiftTransferred(f.call(uid)),{code:'permission-denied'});
 }
 assert.equal(f.writes,before);
 assert.equal(f.docs.get('gifts/g1').workflowStatus,'awaiting_transfer');
});
test('V85 revoked manager cannot amend recipient or appointment',async()=>{
 const f=fixture();await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
 f.docs.get('salons/s1').giftManagerUid='replacement';const before=f.writes;
 for(const data of [{action:'reassignRecipient',newRecipientUid:'other'},{action:'reschedule',appointmentAt:'2026-12-02T12:00:00Z'}])
  await assert.rejects(f.api.salonGiftAmend(f.call('manager',data)),{code:'permission-denied'});
 assert.equal(f.writes,before);
});
test('V85 recipient view access follows reassignment and remains minimal',async()=>{
 const f=fixture();await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
 await f.api.salonGiftAmend(f.call('manager',{action:'reassignRecipient',newRecipientUid:'other'}));
 for(const uid of ['sender','manager','recipient','stranger'])
  await assert.rejects(f.api.recipientGiftView(f.call(uid)),{code:'permission-denied'});
 const view=await f.api.recipientGiftView(f.call('other'));
 assert.deepEqual(Object.keys(view).sort(),['appointmentAt','bookingId','revision','salonId','salonName','senderName','serviceNames','status'].sort());
 assert.doesNotMatch(JSON.stringify(view),/iban|accountHolder|price|giftBankAccount/i);
});
