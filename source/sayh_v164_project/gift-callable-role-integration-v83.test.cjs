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
test('complete gift lifecycle requires manager and recipient approvals before bank visibility',async()=>{
 const f=fixture();
 await assert.rejects(f.api.senderGiftBankDetails(f.call('sender')),{code:'failed-precondition'});
 await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
 await assert.rejects(f.api.senderGiftBankDetails(f.call('sender')),{code:'failed-precondition'});
 await f.api.recipientGiftAction(f.call('recipient',{action:'accept'}));
 await assert.rejects(f.api.senderGiftBankDetails(f.call('sender')),{code:'failed-precondition'});
 await f.api.salonGiftAction(f.call('manager',{action:'confirmBooking'}));
 const bank=await f.api.senderGiftBankDetails(f.call('sender'));
 assert.deepEqual(Object.keys(bank).sort(),['accountHolder','bankName','iban']);
 await f.api.senderMarkGiftTransferred(f.call('sender'));
 assert.equal(f.docs.get('gifts/g1').workflowStatus,'transfer_reported');
 await f.api.salonGiftAction(f.call('manager',{action:'confirmPayment'}));
 assert.equal(f.docs.get('gifts/g1').workflowStatus,'paid');
 assert.equal(f.docs.get('giftRecipientViews/recipient/items/g1').revision,5);
});
test('recipient projection never exposes price, phone or bank account',async()=>{
 const f=fixture();const view=await f.api.recipientGiftView(f.call('recipient'));
 assert.equal(view.senderName,'مُهدي');
 for(const k of ['iban','price','phone','giftBankAccount'])assert.equal(Object.hasOwn(view,k),false);
});
test('cross-role calls and missing App Check context reject without mutation',async()=>{
 const f=fixture();const before=f.writes;
 await assert.rejects(f.api.salonGiftAction(f.call('sender',{action:'preapprove'})),{code:'permission-denied'});
 await assert.rejects(f.api.recipientGiftAction(f.call('sender',{action:'accept'})),{code:'permission-denied'});
 await assert.rejects(f.api.recipientGiftView(f.call('manager')),{code:'permission-denied'});
 await assert.rejects(f.api.senderGiftBankDetails(f.call('recipient')),{code:'permission-denied'});
 await assert.rejects(f.api.salonGiftAction(f.call('manager',{action:'preapprove'},false)),{code:'failed-precondition'});
 await assert.rejects(f.api.salonGiftAction(f.call(null,{action:'preapprove'})),{code:'unauthenticated'});
 assert.equal(f.writes,before);
});
test('manager revocation and disabled gifts block approval without writes',async()=>{
 const f=fixture();f.docs.get('salons/s1').giftManagerUid='newManager';
 await assert.rejects(f.api.salonGiftAction(f.call('manager',{action:'preapprove'})),{code:'permission-denied'});
 f.docs.get('salons/s1').giftManagerUid='manager';f.docs.get('salons/s1').giftsEnabled=false;
 await assert.rejects(f.api.salonGiftAction(f.call('manager',{action:'preapprove'})),{code:'permission-denied'});
 assert.equal(f.writes,0);
});
test('recipient decline stops confirmation and bank disclosure',async()=>{
 const f=fixture();await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
 await f.api.recipientGiftAction(f.call('recipient',{action:'decline'}));
 await assert.rejects(f.api.salonGiftAction(f.call('manager',{action:'confirmBooking'})),{code:'failed-precondition'});
 await assert.rejects(f.api.senderGiftBankDetails(f.call('sender')),{code:'failed-precondition'});
 assert.equal(f.docs.get('giftRecipientViews/recipient/items/g1').status,'declined');
});
test('changing recipient invalidates old view and old user actions',async()=>{
 const f=fixture();await f.api.salonGiftAction(f.call('manager',{action:'preapprove'}));
 await f.api.salonGiftAmend(f.call('manager',{action:'reassignRecipient',newRecipientUid:'newRecipient'}));
 assert.equal(f.docs.has('giftRecipientViews/recipient/items/g1'),false);
 assert.equal(f.docs.get('giftRecipientViews/newRecipient/items/g1').revision,2);
 await assert.rejects(f.api.recipientGiftView(f.call('recipient')),{code:'permission-denied'});
 await assert.rejects(f.api.recipientGiftAction(f.call('recipient',{action:'accept'})),{code:'permission-denied'});
 await f.api.recipientGiftAction(f.call('newRecipient',{action:'accept'}));
 assert.equal(f.docs.get('gifts/g1').workflowStatus,'recipient_accepted');
});
