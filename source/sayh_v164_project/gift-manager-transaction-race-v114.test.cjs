'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');

// Deterministic Firestore transaction retry simulation, NOT Firebase Emulator.
function fixture(){
 const state={manager:'managerA',enabled:true,version:0,writes:0,attempts:0,changeBeforeCommit:null};
 const db={collection:collection=>({doc:id=>({path:`${collection}/${id}`,get:async()=>({exists:true,data:()=>({giftManagerUid:state.manager,giftsEnabled:state.enabled})})})}),runTransaction:async callback=>{
  for(let attempt=0;attempt<3;attempt++){
   state.attempts++;
   const seen=state.version;
   const tx={get:async ref=>{
    if(ref.path==='gifts/bookingA')return {exists:true,data:()=>({bookingId:'bookingA',salonId:'salonA',salonManagerUid:'managerA',workflowStatus:'awaiting_recipient',revision:4,recipientUid:'SECRET_UID',iban:'SECRET_IBAN'})};
    if(ref.path==='salons/salonA')return {exists:true,data:()=>({giftManagerUid:state.manager,giftsEnabled:state.enabled})};
    throw Error('Unexpected document '+ref.path);
   },create:()=>{state.writes++},update:()=>{state.writes++},set:()=>{state.writes++},delete:()=>{state.writes++}};
   const result=await callback(tx);
   if(state.changeBeforeCommit){const change=state.changeBeforeCommit;state.changeBeforeCommit=null;change(state);}
   if(seen!==state.version)continue; // Firestore would retry a transaction on conflicting document revision.
   return result;
  }
  throw Error('transaction retry exhausted');
 }};
 return {state,api:createGiftCallables({db}),request:uid=>({auth:{uid},app:{},data:{bookingId:'bookingA'}})};
}
test('V114 revocation before transaction commit triggers retry and denies',async()=>{
 const f=fixture();f.state.changeBeforeCommit=s=>{s.manager='managerB';s.version++};
 await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('managerA')),{code:'permission-denied'});
 assert.equal(f.state.attempts,2);assert.equal(f.state.writes,0);
});
test('V114 disabling gifts before commit triggers retry and denies',async()=>{
 const f=fixture();f.state.changeBeforeCommit=s=>{s.enabled=false;s.version++};
 await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('managerA')),{code:'permission-denied'});
 assert.equal(f.state.attempts,2);assert.equal(f.state.writes,0);
});
test('V114 unrelated update retry permits authorized minimal response',async()=>{
 const f=fixture();f.state.changeBeforeCommit=s=>{s.version++};
 const response=await f.api.salonGiftRecoveryStatus(f.request('managerA'));
 assert.equal(f.state.attempts,2);assert.deepEqual(Object.keys(response).sort(),['bookingId','workflowStatus','revision','requiresManualReview'].sort());
 assert.doesNotMatch(JSON.stringify(response),/SECRET_UID|SECRET_IBAN/);assert.equal(f.state.writes,0);
});
test('V114 manager role probe cannot grant recovery status to different manager',async()=>{
 const f=fixture();f.state.manager='managerB';
 const allowed=await f.api.salonGiftManagerAccess({auth:{uid:'managerB'},app:{},data:{salonId:'salonA'}});
 assert.deepEqual(allowed,{allowed:true});
 await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('managerB')),{code:'permission-denied'});
 assert.equal(f.state.writes,0);
});
