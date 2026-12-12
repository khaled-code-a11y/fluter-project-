 'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {createGiftNotificationDispatcher,MAX_ATTEMPTS}=require('./functions/gift-notification-v77.cjs');
function fake({event={},gift={},token={enabled:true,token:'secret'}}={}){
 const e={status:'pending',bookingId:'b',recipientUid:'u',revision:1,salonId:'s',type:'gift.recipient.changed',...event};
 const g={recipientUid:'u',revision:1,salonId:'s',workflowStatus:'awaiting_recipient',...gift};
 let sends=0;const doc=(obj)=>({get:async()=>({exists:!!obj,data:()=>obj}),update:async patch=>Object.assign(obj,patch)});
 const eventRef=doc(e),giftRef=doc(g),tokenRef=doc(token);
 giftRef.collection=()=>({doc:()=>eventRef});
 const db={collection:name=>({doc:()=>name==='gifts'?giftRef:tokenRef}),runTransaction:async fn=>fn({get:ref=>ref.get(),update:(ref,patch)=>Object.assign(ref===eventRef?e:g,patch)})};
 const messaging={send:async()=>{sends++;}};
 return {e,g,db,messaging,get sends(){return sends;}};
}
test('sends and acknowledges once',async()=>{const f=fake();const send=createGiftNotificationDispatcher({...f,clock:()=>100});assert.equal((await send({bookingId:'b',eventId:'x'})).result,'sent');assert.equal((await send({bookingId:'b',eventId:'x'})).result,'sent');assert.equal(f.sends,1);});
test('active lease blocks duplicate dispatch',async()=>{const f=fake({event:{status:'sending',leaseUntil:9999,attempts:1}});const send=createGiftNotificationDispatcher({...f,clock:()=>100});assert.equal((await send({bookingId:'b',eventId:'x'})).result,'leased');assert.equal(f.sends,0);});
test('old recipient revision is obsolete',async()=>{const f=fake({gift:{revision:2}});const send=createGiftNotificationDispatcher({...f,clock:()=>100});assert.equal((await send({bookingId:'b',eventId:'x'})).result,'obsolete');assert.equal(f.sends,0);});
test('no token is terminal',async()=>{const f=fake({token:{enabled:false}});const send=createGiftNotificationDispatcher({...f,clock:()=>100});assert.equal((await send({bookingId:'b',eventId:'x'})).result,'no_token');});
test('exhausted attempts become dead',async()=>{const f=fake({event:{status:'retry',attempts:MAX_ATTEMPTS,nextAttemptAt:0}});const send=createGiftNotificationDispatcher({...f,clock:()=>100});assert.equal((await send({bookingId:'b',eventId:'x'})).result,'dead');});
test('future retry is not sent early',async()=>{const f=fake({event:{status:'retry',nextAttemptAt:200}});const send=createGiftNotificationDispatcher({...f,clock:()=>100});assert.equal((await send({bookingId:'b',eventId:'x'})).result,'not_due');});
