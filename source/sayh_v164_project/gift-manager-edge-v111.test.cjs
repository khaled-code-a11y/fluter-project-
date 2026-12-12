'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function setup(){
 const state={exists:true,salonExists:true,manager:'manager',giftManager:'manager',enabled:true,bookingId:'gift1',salonId:'salon1',status:'paid',revision:4,writes:0};
 const db={collection:kind=>({doc:id=>({path:`${kind}/${id}`})}),runTransaction:async fn=>fn({
  get:async ref=>{if(ref.path==='gifts/gift1')return {exists:state.exists,data:()=>({bookingId:state.bookingId,salonId:state.salonId,salonManagerUid:state.giftManager,workflowStatus:state.status,revision:state.revision,recipientPhone:'private',iban:'private'})};if(ref.path==='salons/salon1')return {exists:state.salonExists,data:()=>({giftManagerUid:state.manager,giftsEnabled:state.enabled})};throw Error('unexpected read');},
  create:()=>state.writes++,update:()=>state.writes++,set:()=>state.writes++,delete:()=>state.writes++
 })};
 const api=createGiftCallables({db});const request=()=>({auth:{uid:'manager'},app:{},data:{bookingId:'gift1'}});
 return {state,api,request};
}
test('V111 missing gift returns not-found with no mutation',async()=>{const f=setup();f.state.exists=false;await assert.rejects(f.api.salonGiftRecoveryStatus(f.request()),{code:'not-found'});assert.equal(f.state.writes,0);});
test('V111 missing salon denies diagnostic',async()=>{const f=setup();f.state.salonExists=false;await assert.rejects(f.api.salonGiftRecoveryStatus(f.request()),{code:'permission-denied'});assert.equal(f.state.writes,0);});
test('V111 mismatched booking ID cannot disclose another gift',async()=>{const f=setup();f.state.bookingId='anotherGift';await assert.rejects(f.api.salonGiftRecoveryStatus(f.request()),{code:'permission-denied'});assert.equal(f.state.writes,0);});
test('V111 malformed revision fails closed',async()=>{const f=setup();f.state.revision=-1;await assert.rejects(f.api.salonGiftRecoveryStatus(f.request()),{code:'failed-precondition'});assert.equal(f.state.writes,0);});
test('V111 unknown workflow status fails closed',async()=>{const f=setup();f.state.status='invented';await assert.rejects(f.api.salonGiftRecoveryStatus(f.request()),{code:'failed-precondition'});assert.equal(f.state.writes,0);});
test('V111 terminal paid state remains read-only and minimal',async()=>{const f=setup();const result=await f.api.salonGiftRecoveryStatus(f.request());assert.deepEqual(result,{bookingId:'gift1',workflowStatus:'paid',revision:4,requiresManualReview:true});assert.equal(f.state.writes,0);assert.doesNotMatch(JSON.stringify(result),/iban|recipientPhone|private/);});
