'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function setup(){
 const docs=new Map();const writes=[];
 const ref=p=>({path:p,collection:n=>({doc:id=>ref(p+'/'+n+'/'+(id||'autoAudit'))})});
 const db={collection:n=>({doc:id=>ref(n+'/'+id)}),runTransaction:async fn=>fn({get:async r=>({exists:docs.has(r.path),data:()=>docs.get(r.path)}),update:(r,v)=>{docs.set(r.path,{...docs.get(r.path),...v});writes.push(r.path)},create:(r,v)=>{if(docs.has(r.path))throw Error('already exists');docs.set(r.path,v);writes.push(r.path)}})};
 docs.set('gifts/b1',{bookingId:'b1',salonId:'s1',recipientUid:'r1',workflowStatus:'awaiting_recipient',revision:0});
 docs.set('giftRecipientViews/r1/items/b1',{bookingId:'b1',salonId:'s1',revision:0});
 return {api:createGiftCallables({db,clock:()=> '2026-11-15T00:00:00Z'}),docs,writes};
}
const req=(uid,action,requestId)=>({auth:{uid},app:{appId:'test'},data:{bookingId:'b1',action,requestId}});
test('same request id replays original status without revision increment or duplicate writes',async()=>{const {api,docs,writes}=setup();const a=req('r1','accept','req_1');assert.deepEqual(await api.recipientGiftAction(a),{status:'recipient_accepted'});const count=writes.length;assert.deepEqual(await api.recipientGiftAction(a),{status:'recipient_accepted'});assert.equal(writes.length,count);assert.equal(docs.get('gifts/b1').revision,1)});
test('reusing request id for a different action is rejected',async()=>{const {api}=setup();await api.recipientGiftAction(req('r1','accept','req_1'));await assert.rejects(api.recipientGiftAction(req('r1','decline','req_1')),{code:'failed-precondition'})});
test('invalid request id rejected before transaction',async()=>{const {api}=setup();await assert.rejects(api.recipientGiftAction(req('r1','accept','bad/id')),{code:'invalid-argument'})});
test('new request id cannot repeat already completed workflow transition',async()=>{const {api}=setup();await api.recipientGiftAction(req('r1','accept','req_1'));await assert.rejects(api.recipientGiftAction(req('r1','accept','req_2')),{code:'failed-precondition'})});
test('other recipient cannot replay receipt',async()=>{const {api}=setup();await api.recipientGiftAction(req('r1','accept','req_1'));await assert.rejects(api.recipientGiftAction(req('r2','accept','req_1')),{code:'permission-denied'})});
