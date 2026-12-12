 'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createGiftNotificationDispatcher}=require('./functions/gift-notification-v77.cjs');
const {createGiftNotificationRetrySweep}=require('./functions/gift-notification-retry-v78.cjs');
// In-memory Firestore contract double; this is NOT the Firebase Emulator.
function fixture(){
 const events=new Map(),gifts=new Map(),tokens=new Map();let sent=[];let fail=false;
 const snap=(obj)=>({exists:!!obj,data:()=>obj});
 const ref=(path)=>({path,async get(){return snap(read(path));},collection(n){return {doc:id=>ref(path+'/'+n+'/'+id)}}});
 function read(path){const p=path.split('/');return p[0]==='gifts'?(p.length===2?gifts.get(p[1]):events.get(path)):tokens.get(p[1]);}
 const db={collection:n=>({doc:id=>ref(n+'/'+id)}),async runTransaction(fn){return fn({get:r=>r.get(),update:(r,patch)=>Object.assign(read(r.path),patch)});},collectionGroup:n=>({where(field,op,value){this.filters??=[];this.filters.push([field,op,value]);return this;},limit(n){this.max=n;return this;},async get(){return {docs:[...events].filter(([path,e])=>this.filters.every(([f,op,v])=>op==='=='?e[f]===v:e[f]<=v)).slice(0,this.max).map(([path])=>({ref:{path}}))};}})};
 const messaging={async send(payload){if(fail)throw Object.assign(Error('transient'),{code:'messaging/unavailable'});sent.push(payload);}};
 const add=(id,overrides={})=>{const gift={recipientUid:'u1',revision:1,salonId:'s1',workflowStatus:'awaiting_recipient',...overrides};gifts.set(id,gift);tokens.set('u1',{enabled:true,token:'token1'});tokens.set('u2',{enabled:true,token:'token2'});const path=`gifts/${id}/notificationOutbox/evt`;const e={status:'pending',bookingId:id,recipientUid:gift.recipientUid,revision:gift.revision,salonId:'s1',type:'gift.recipient.changed',attempts:0};events.set(path,e);return {gift,event:e,path};};
 return {db,messaging,add,tokens,gifts,events,get sent(){return sent;},setFail:x=>{fail=x;}};
}
test('V79 end-to-end in-memory: new recipient gets one push and old revision is rejected',async()=>{
 const f=fixture(),old=f.add('old'),current=f.add('new',{recipientUid:'u2',revision:2});old.gift.recipientUid='u2';old.gift.revision=2;
 const send=createGiftNotificationDispatcher({db:f.db,messaging:f.messaging,clock:()=>1000});
 assert.equal((await send({bookingId:'old',eventId:'evt'})).result,'obsolete');
 assert.equal((await send({bookingId:'new',eventId:'evt'})).result,'sent');
 assert.equal(f.sent.length,1);assert.equal(f.sent[0].token,'token2');
 assert.equal(f.sent[0].data.revision,'2');
 assert.equal((await send({bookingId:'new',eventId:'evt'})).result,'sent');assert.equal(f.sent.length,1);
});
test('V79 in-memory retry: failed send is retried by due sweep, then acknowledged',async()=>{
 const f=fixture(),{event}=f.add('b1');let now=1000;const send=createGiftNotificationDispatcher({db:f.db,messaging:f.messaging,clock:()=>now});
 f.setFail(true);assert.equal((await send({bookingId:'b1',eventId:'evt'})).result,'retry');assert.equal(event.nextAttemptAt,31000);
 const sweep=createGiftNotificationRetrySweep({db:f.db,dispatch:send,clock:()=>now});
 assert.equal((await sweep()).dispatched,0);now=31001;f.setFail(false);
 assert.equal((await sweep()).dispatched,1);assert.equal(event.status,'sent');assert.equal(f.sent.length,1);
 assert.equal((await sweep()).dispatched,0);
});
test('V79 in-memory reassignment before retry marks previous recipient obsolete',async()=>{
 const f=fixture(),{gift,event}=f.add('b2');let now=1000;const send=createGiftNotificationDispatcher({db:f.db,messaging:f.messaging,clock:()=>now});
 f.setFail(true);await send({bookingId:'b2',eventId:'evt'});gift.recipientUid='u2';gift.revision=2;now=32000;f.setFail(false);
 const sweep=createGiftNotificationRetrySweep({db:f.db,dispatch:send,clock:()=>now});
 await sweep();assert.equal(event.status,'obsolete');assert.equal(f.sent.length,0);
});
test('V79 in-memory no device token prevents send',async()=>{
 const f=fixture(),{event}=f.add('b3');f.tokens.get('u1').enabled=false;
 const send=createGiftNotificationDispatcher({db:f.db,messaging:f.messaging,clock:()=>1000});
 assert.equal((await send({bookingId:'b3',eventId:'evt'})).result,'no_token');assert.equal(event.status,'no_token');assert.equal(f.sent.length,0);
});
test('V79 notification payload excludes bank and price fields',async()=>{
 const f=fixture();f.add('b4');const send=createGiftNotificationDispatcher({db:f.db,messaging:f.messaging,clock:()=>1000});
 await send({bookingId:'b4',eventId:'evt'});const payload=JSON.stringify(f.sent[0]);
 for(const secret of ['iban','accountHolder','bankName','price','phone','token1-secret'])assert.equal(payload.includes(secret),false);
});
