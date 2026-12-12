'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function setup({uid='manager',giftManager='manager',currentManager='manager',enabled=true,exists=true,status='awaiting_recipient'}={}){
 let reads=0,writes=0;
 const gift={bookingId:'b1',salonId:'s1',salonManagerUid:giftManager,workflowStatus:status,revision:4,recipientUid:'private-recipient',iban:'private-iban'};
 const db={collection:name=>({doc:id=>({path:`${name}/${id}`})}),runTransaction:async fn=>fn({get:async ref=>{reads++;if(ref.path==='gifts/b1')return {exists,data:()=>gift};if(ref.path==='salons/s1')return {exists:true,data:()=>({giftManagerUid:currentManager,giftsEnabled:enabled})};throw Error('unexpected read');},update:()=>{writes++},create:()=>{writes++},delete:()=>{writes++},set:()=>{writes++}})};
 const handler=createGiftCallables({db}).salonGiftRecoveryStatus;
 return {call:()=>handler({auth:{uid},app:{},data:{bookingId:'b1'}}),counts:()=>({reads,writes})};
}
test('V104 manager reads only non-sensitive diagnostic',async()=>{
 const s=setup();assert.deepEqual(await s.call(),{bookingId:'b1',workflowStatus:'awaiting_recipient',revision:4,requiresManualReview:true});assert.deepEqual(s.counts(),{reads:2,writes:0});
});
test('V104 manager from stale gift record cannot read',async()=>{const s=setup({currentManager:'newManager'});await assert.rejects(s.call(),e=>e.code==='permission-denied');});
test('V104 wrong actor and disabled gifts denied',async()=>{for(const opts of [{uid:'intruder'},{enabled:false}]){const s=setup(opts);await assert.rejects(s.call(),e=>e.code==='permission-denied');}});
test('V104 malformed status fails closed',async()=>{const s=setup({status:'unknown'});await assert.rejects(s.call(),e=>e.code==='failed-precondition');});
test('V104 endpoint is exported and never mutates state',()=>{const index=fs.readFileSync(__dirname+'/functions/index.cjs','utf8');assert.match(index,/exports\.salonGiftRecoveryStatus=wrap\('salonGiftRecoveryStatus'\)/);const source=fs.readFileSync(__dirname+'/functions/gift-callable-v69.cjs','utf8');const body=source.split('async function salonGiftRecoveryStatus(request){')[1].split('async function salonGiftAction(request){')[0];assert.doesNotMatch(body,/tx\.(update|create|set|delete)\s*\(/);});
