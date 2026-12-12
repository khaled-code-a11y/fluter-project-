 'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function setup(status='requested',revision=2,manager='m1',viewRevision=revision){
 const docs={'gifts/b1':{bookingId:'b1',salonId:'s1',bookingSalonId:'s1',recipientUid:'r1',senderUid:'u1',salonManagerUid:'m1',workflowStatus:status,revision,transferReportedAt:status==='transfer_reported'?'2026-11-15T09:00:00Z':undefined},'giftRecipientViews/r1/items/b1':{bookingId:'b1',salonId:'s1',revision:viewRevision,status:'pending'},'salons/s1':{giftManagerUid:manager,giftsEnabled:true}};
 let writes=0;const ref=path=>({path,collection:n=>({doc:id=>ref(path+'/'+n+'/'+(id||'audit1'))})});
 const db={collection:n=>({doc:id=>ref(n+'/'+id)}),runTransaction:async fn=>{const pending=[];const tx={get:async r=>({exists:!!docs[r.path],data:()=>({...docs[r.path]})}),update:(r,patch)=>pending.push([r.path,patch]),create:(r,data)=>pending.push([r.path,data])};const out=await fn(tx);pending.forEach(([path,patch])=>docs[path]={...docs[path],...patch});writes=pending.length;return out;}};
 const api=createGiftCallables({db,clock:()=> '2026-11-15T10:00:00Z'});
 const request=(action,uid='m1')=>({auth:{uid},app:{appId:'test'},data:{bookingId:'b1',action}});
 return {docs,api,request,get writes(){return writes}};
}
test('salon preapproval updates gift and projection together',async()=>{const h=setup();await h.api.salonGiftAction(h.request('preapprove'));assert.equal(h.docs['gifts/b1'].workflowStatus,'awaiting_recipient');assert.equal(h.docs['giftRecipientViews/r1/items/b1'].revision,3);assert.equal(h.docs['giftRecipientViews/r1/items/b1'].status,'pending');});
test('salon booking confirmation updates gift and projection',async()=>{const h=setup('recipient_accepted');await h.api.salonGiftAction(h.request('confirmBooking'));assert.equal(h.docs['gifts/b1'].workflowStatus,'awaiting_transfer');assert.equal(h.docs['giftRecipientViews/r1/items/b1'].revision,3);});
test('salon payment confirmation records verified state',async()=>{const h=setup('transfer_reported');await h.api.salonGiftAction(h.request('confirmPayment'));assert.equal(h.docs['gifts/b1'].workflowStatus,'paid');assert.ok(h.docs['gifts/b1'].paymentConfirmedAt);assert.equal(h.docs['giftRecipientViews/r1/items/b1'].revision,3);});
test('salon payment rejection resets transfer report',async()=>{const h=setup('transfer_reported');await h.api.salonGiftAction(h.request('rejectPayment'));assert.equal(h.docs['gifts/b1'].workflowStatus,'awaiting_transfer');assert.equal(h.docs['gifts/b1'].transferReportedAt,null);});
test('former manager denied without writes',async()=>{const h=setup('requested',2,'newManager');await assert.rejects(h.api.salonGiftAction(h.request('preapprove')),{code:'permission-denied'});assert.equal(h.writes,0);});
test('stale recipient projection denied without writes',async()=>{const h=setup('requested',2,'m1',1);await assert.rejects(h.api.salonGiftAction(h.request('preapprove')),{code:'failed-precondition'});assert.equal(h.writes,0);});
test('wrong state denied without writes',async()=>{const h=setup('requested');await assert.rejects(h.api.salonGiftAction(h.request('confirmPayment')),{code:'failed-precondition'});assert.equal(h.writes,0);});
test('unauthorized uid denied without writes',async()=>{const h=setup();await assert.rejects(h.api.salonGiftAction(h.request('preapprove','other')),{code:'permission-denied'});assert.equal(h.writes,0);});
