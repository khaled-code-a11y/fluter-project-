 'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function setup(status='awaiting_recipient',manager='m1'){
 const docs={
 'gifts/b1':{bookingId:'b1',salonId:'s1',recipientUid:'r1',senderUid:'u1',salonManagerUid:'m1',workflowStatus:status,revision:2},
 'salons/s1':{giftManagerUid:manager,giftsEnabled:true},
 'bookings/b1':{salonId:'s1',appointmentAt:'2026-11-20T10:00:00Z'},
 'giftRecipientViews/r1/items/b1':{bookingId:'b1',salonId:'s1',senderName:'Sender',salonName:'Salon',serviceNames:['Spa'],status:'pending',appointmentAt:'2026-11-20T10:00:00Z',revision:2}};
 let writes=0;
 const ref=path=>({path,collection:n=>({doc:id=>ref(path+'/'+n+'/'+(id||'a1'))})});
 const db={collection:n=>({doc:id=>ref(n+'/'+id)}),runTransaction:async fn=>{
  const pending=[];let writing=false;
  const tx={get:async r=>{assert.equal(writing,false,'reads must precede writes');return {exists:Object.hasOwn(docs,r.path),data:()=>structuredClone(docs[r.path])}},update:(r,p)=>{writing=true;pending.push(['update',r.path,p])},create:(r,p)=>{writing=true;pending.push(['create',r.path,p])},delete:r=>{writing=true;pending.push(['delete',r.path])}};
  const result=await fn(tx);for(const [op,path,patch] of pending){if(op==='delete')delete docs[path];else docs[path]={...(docs[path]||{}),...patch}}writes=pending.length;return result;
 }};
 const api=createGiftCallables({db,clock:()=> '2026-11-15T10:00:00Z'});
 const request=(action,other={},uid='m1')=>({auth:{uid},app:{appId:'ok'},data:{bookingId:'b1',action,...other}});
 return {docs,api,request,get writes(){return writes}};
}
test('reassignment atomically revokes old view and creates only safe new view',async()=>{const h=setup();const r=await h.api.salonGiftAmend(h.request('reassignRecipient',{newRecipientUid:'r2'}));assert.equal(r.revision,3);assert.equal(h.docs['giftRecipientViews/r1/items/b1'],undefined);assert.equal(h.docs['gifts/b1'].recipientUid,'r2');assert.equal(h.docs['giftRecipientViews/r2/items/b1'].revision,3);assert.equal(h.docs['giftRecipientViews/r2/items/b1'].status,'pending');assert.equal(JSON.stringify(h.docs['giftRecipientViews/r2/items/b1']).includes('iban'),false)});
test('reschedule updates booking gift revision and view in one transaction',async()=>{const h=setup('reschedule_requested');await h.api.salonGiftAmend(h.request('reschedule',{appointmentAt:'2026-11-21T12:00:00Z'}));assert.equal(h.docs['bookings/b1'].appointmentAt,'2026-11-21T12:00:00Z');assert.equal(h.docs['gifts/b1'].revision,3);assert.equal(h.docs['giftRecipientViews/r1/items/b1'].revision,3);});
test('former manager blocked without writes',async()=>{const h=setup('awaiting_recipient','newManager');await assert.rejects(h.api.salonGiftAmend(h.request('reassignRecipient',{newRecipientUid:'r2'})),{code:'permission-denied'});assert.equal(h.writes,0)});
test('paid gift cannot be reassigned',async()=>{const h=setup('paid');await assert.rejects(h.api.salonGiftAmend(h.request('reassignRecipient',{newRecipientUid:'r2'})),{code:'failed-precondition'});assert.equal(h.writes,0)});
test('invalid appointment blocked without writes',async()=>{const h=setup();await assert.rejects(h.api.salonGiftAmend(h.request('reschedule',{appointmentAt:'bad'})),{code:'invalid-argument'});assert.equal(h.writes,0)});
test('duplicate recipient view blocks reassignment',async()=>{const h=setup();h.docs['giftRecipientViews/r2/items/b1']={revision:99};await assert.rejects(h.api.salonGiftAmend(h.request('reassignRecipient',{newRecipientUid:'r2'})),{code:'failed-precondition'});assert.equal(h.writes,0)});
test('non recipient cannot read reassigned gift',async()=>{const h=setup();await h.api.salonGiftAmend(h.request('reassignRecipient',{newRecipientUid:'r2'}));await assert.rejects(h.api.recipientGiftView({auth:{uid:'r1'},app:{},data:{bookingId:'b1'}}),{code:'permission-denied'});});
