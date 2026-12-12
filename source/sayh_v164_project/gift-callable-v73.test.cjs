 'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
const gift={bookingId:'b1',salonId:'s1',recipientUid:'r1',senderUid:'u1',salonManagerUid:'m1',workflowStatus:'awaiting_recipient',revision:3};
const view={bookingId:'b1',salonId:'s1',revision:3,status:'pending'};
function harness(g=gift,v=view){
 const docs={'gifts/b1':{...g},'giftRecipientViews/r1/items/b1':v&&{...v}};
 const ref=path=>({path,collection:n=>({doc:id=>ref(path+'/'+n+'/'+id)})});
 let writes=0;
 const db={collection:n=>({doc:id=>ref(n+'/'+id)}),runTransaction:async fn=>{
  const pending=[];const tx={get:async r=>({exists:!!docs[r.path],data:()=>({...docs[r.path]})}),update:(r,patch)=>pending.push([r.path,patch]),create:(r,doc)=>pending.push([r.path,doc])};
  const result=await fn(tx);for(const [path,patch] of pending)docs[path]={...docs[path],...patch};writes=pending.length;return result;
 }};
 const api=createGiftCallables({db,clock:()=> '2026-11-15T10:00:00Z'});
 const request=(uid,action)=>({auth:{uid},app:{appId:'test'},data:{bookingId:'b1',...(action?{action}:{})}});
 return {docs,api,request,get writes(){return writes}};
}
test('recipient acceptance atomically updates gift and safe view revision',async()=>{const h=harness();await h.api.recipientGiftAction(h.request('r1','accept'));assert.equal(h.docs['gifts/b1'].revision,4);assert.equal(h.docs['giftRecipientViews/r1/items/b1'].revision,4);assert.equal(h.docs['giftRecipientViews/r1/items/b1'].status,'accepted');});
test('stale projection rejects action without partial writes',async()=>{const h=harness(gift,{...view,revision:2});await assert.rejects(h.api.recipientGiftAction(h.request('r1','accept')),{code:'failed-precondition'});assert.equal(h.writes,0);});
test('recipient mismatch blocks updates',async()=>{const h=harness();await assert.rejects(h.api.recipientGiftAction(h.request('u1','accept')),{code:'permission-denied'});assert.equal(h.writes,0);});
test('missing view blocks updates',async()=>{const h=harness(gift,null);await assert.rejects(h.api.recipientGiftAction(h.request('r1','accept')),{code:'failed-precondition'});assert.equal(h.writes,0);});
test('decline changes recipient status and revision',async()=>{const h=harness();await h.api.recipientGiftAction(h.request('r1','decline'));assert.equal(h.docs['giftRecipientViews/r1/items/b1'].status,'declined');assert.equal(h.docs['giftRecipientViews/r1/items/b1'].revision,4);});
