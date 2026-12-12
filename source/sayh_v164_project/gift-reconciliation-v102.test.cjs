'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8');
function setup({uid='recipient',receipt=null,owner='recipient'}={}){
 const db={collection:(name)=>({doc:(id)=>({path:`${name}/${id}`,collection:(sub)=>({doc:(rid)=>({path:`${name}/${id}/${sub}/${rid}`})})})}),runTransaction:async fn=>fn({get:async ref=>{
  if(ref.path==='gifts/booking')return {exists:true,data:()=>({bookingId:'booking',recipientUid:owner})};
  return receipt?{exists:true,data:()=>receipt}:{exists:false};
 }})};
 return {handler:createGiftCallables({db}).recipientGiftActionReceipt,request:{auth:{uid},app:{},data:{bookingId:'booking',action:'accept',requestId:'a'.repeat(32)}}};
}
test('V102 matching receipt is confirmed read-only',async()=>{
 const {handler,request}=setup({receipt:{actorUid:'recipient',bookingId:'booking',action:'accept',status:'recipient_accepted'}});
 assert.deepEqual(await handler(request),{found:true,status:'recipient_accepted'});
});
test('V102 missing receipt does not imply success',async()=>{
 const {handler,request}=setup();assert.deepEqual(await handler(request),{found:false});
});
test('V102 reassigned recipient denied',async()=>{
 const {handler,request}=setup({owner:'someoneElse'});await assert.rejects(handler(request),e=>e.code==='permission-denied');
});
test('V102 receipt binding mismatch denied',async()=>{
 const {handler,request}=setup({receipt:{actorUid:'recipient',bookingId:'booking',action:'decline',status:'declined'}});
 await assert.rejects(handler(request),e=>e.code==='failed-precondition');
});
test('V102 malformed and unauthenticated calls rejected',async()=>{
 const {handler,request}=setup();await assert.rejects(handler({...request,auth:null}),e=>e.code==='unauthenticated');
 await assert.rejects(handler({...request,data:{...request.data,extra:true}}),e=>e.code==='invalid-argument');
});
test('V102 client only clears after confirmed receipt, never automatically resends',()=>{
 const ui=read('flutter/lib/recipient_gift_secure_detail_v93.dart');
 const recovery=ui.slice(ui.indexOf('Future<void> _reconcilePending()'),ui.indexOf('Future<void> _retryPendingAction()'));
 assert.match(recovery,/if \(found\)/);assert.match(recovery,/pendingStore\.clear/);
 assert.doesNotMatch(recovery,/recipientActionWithId/);
 assert.match(read('functions/index.cjs'),/exports\.recipientGiftActionReceipt/);
});
