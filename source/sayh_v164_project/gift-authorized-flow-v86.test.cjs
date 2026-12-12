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

test('V86 authorized role journey reaches paid with scoped bank visibility',async()=>{
 const f=fixture();
 await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
 const view=await f.api.recipientGiftView(f.call('recipient'));
 assert.equal(view.bookingId,'g1');assert.equal(view.iban,undefined);
 await f.api.recipientGiftAction(f.call('recipient',{action:'accept'}));
 await f.api.salonGiftAction(f.call('manager',{action:'confirmBooking'}));
 const bank=await f.api.senderGiftBankDetails(f.call('sender'));
 assert.equal(bank.bankName,'بنك');assert.ok(bank.iban.startsWith('SA'));
 await f.api.senderMarkGiftTransferred(f.call('sender'));
 await f.api.salonGiftAction(f.call('manager',{action:'confirmPayment'}));
 assert.equal(f.docs.get('gifts/g1').workflowStatus,'paid');
});
test('V86 missing auth and App Check reject without writes',async()=>{
 const f=fixture();const before=f.writes;
 for(const method of ['recipientGiftView','recipientGiftAction','senderGiftBankDetails','senderMarkGiftTransferred','salonGiftAction','salonGiftAmend']){
  const data=method==='recipientGiftAction'?{action:'accept'}:method==='salonGiftAction'?{action:'preapprove'}:method==='salonGiftAmend'?{action:'reschedule',appointmentAt:'2026-12-02T12:00:00Z'}:{};
  await assert.rejects(f.api[method](f.call(null,data)),{code:'unauthenticated'});
  await assert.rejects(f.api[method](f.call('manager',data,false)),{code:'failed-precondition'});
 }
 assert.equal(f.writes,before);
});
test('V86 strict callable input rejects extra fields including sensitive fields',async()=>{
 const f=fixture();const before=f.writes;
 for(const method of ['recipientGiftView','senderGiftBankDetails','senderMarkGiftTransferred']){
  await assert.rejects(f.api[method](f.call('sender',{iban:'SA000'})),{code:'invalid-argument'});
 }
 for(const method of ['recipientGiftAction','salonGiftAction']){
  await assert.rejects(f.api[method](f.call('manager',{action:'preapprove',price:999})),{code:'invalid-argument'});
 }
 assert.equal(f.writes,before);
});
test('V86 successful recipient view returns allowlisted fields only',async()=>{
 const f=fixture();const view=await f.api.recipientGiftView(f.call('recipient'));
 assert.deepEqual(Object.keys(view).sort(),['appointmentAt','bookingId','revision','salonId','salonName','senderName','serviceNames','status'].sort());
 assert.doesNotMatch(JSON.stringify(view),/iban|bank|price|accountHolder|senderUid/i);
});
test('V86 revoked manager cannot continue previously authorized gift flow',async()=>{
 const f=fixture();await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
 f.docs.get('salons/s1').giftManagerUid='replacement';
 const before=f.writes;
 await assert.rejects(f.api.salonGiftAction(f.call('manager',{action:'confirmBooking'})),{code:'permission-denied'});
 assert.equal(f.writes,before);
});
