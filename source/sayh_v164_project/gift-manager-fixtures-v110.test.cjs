'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function fixture(){
 const state={manager:'owner1',enabled:true,giftManager:'owner1',status:'awaiting_recipient',revision:7,reads:0,writes:0};
 const db={collection:kind=>({doc:id=>({path:`${kind}/${id}`,get:async()=>({exists:true,data:()=>({giftManagerUid:state.manager,giftsEnabled:state.enabled})})})}),runTransaction:async work=>work({
  get:async ref=>{state.reads++;if(ref.path==='gifts/booking1')return {exists:true,data:()=>({bookingId:'booking1',salonId:'salon1',salonManagerUid:state.giftManager,workflowStatus:state.status,revision:state.revision,recipientUid:'secret',iban:'private'})};if(ref.path==='salons/salon1')return {exists:true,data:()=>({giftManagerUid:state.manager,giftsEnabled:state.enabled})};throw Error('Unexpected path');},
  create:()=>{state.writes++},update:()=>{state.writes++},delete:()=>{state.writes++},set:()=>{state.writes++}
 })};
 const api=createGiftCallables({db});
 const request=(uid,bookingId='booking1')=>({auth:{uid},app:{},data:{bookingId}});
 return {state,api,request};
}
test('V110 authorized manager gets minimal status without writes',async()=>{const f=fixture();const result=await f.api.salonGiftRecoveryStatus(f.request('owner1'));assert.deepEqual(result,{bookingId:'booking1',workflowStatus:'awaiting_recipient',revision:7,requiresManualReview:true});assert.equal(f.state.writes,0);assert.doesNotMatch(JSON.stringify(result),/secret|iban|private|recipientUid/i);});
test('V110 receptionist cannot read direct callable',async()=>{const f=fixture();await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('reception1')),{code:'permission-denied'});assert.equal(f.state.writes,0);});
test('V110 former manager denied after role revoked',async()=>{const f=fixture();await f.api.salonGiftRecoveryStatus(f.request('owner1'));f.state.manager='owner2';await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('owner1')),{code:'permission-denied'});assert.equal(f.state.writes,0);});
test('V110 gifts disabled prevents manager lookup',async()=>{const f=fixture();f.state.enabled=false;await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('owner1')),{code:'permission-denied'});});
test('V110 current salon manager cannot bypass gift manager mismatch',async()=>{const f=fixture();f.state.giftManager='owner2';await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('owner1')),{code:'permission-denied'});});
test('V110 unauthenticated and no App Check are denied',async()=>{const f=fixture();await assert.rejects(f.api.salonGiftRecoveryStatus({data:{bookingId:'booking1'},app:{}}),{code:'unauthenticated'});await assert.rejects(f.api.salonGiftRecoveryStatus({auth:{uid:'owner1'},data:{bookingId:'booking1'}}),{code:'failed-precondition'});});
test('V110 manager access role probe revocation is immediate',async()=>{const f=fixture();const access=uid=>f.api.salonGiftManagerAccess({auth:{uid},app:{},data:{salonId:'salon1'}});await assert.doesNotReject(access('owner1'));f.state.manager='owner2';await assert.rejects(access('owner1'),{code:'permission-denied'});});
