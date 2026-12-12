'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function setup(){
 const state={owner:'manager1',enabled:true,giftOwner:'manager1',booking:'booking1',revision:3,stage:'awaiting_recipient',writes:0,reads:[],beforeSalonRead:null};
 const db={collection:col=>({doc:id=>({path:`${col}/${id}`})}),runTransaction:async fn=>fn({
  get:async ref=>{state.reads.push(ref.path);if(ref.path==='gifts/booking1')return {exists:true,data:()=>({bookingId:state.booking,salonId:'salon1',salonManagerUid:state.giftOwner,workflowStatus:state.stage,revision:state.revision,recipientUid:'PRIVATE_RECIPIENT',iban:'PRIVATE_IBAN'})};
   if(ref.path==='salons/salon1'){if(state.beforeSalonRead)await state.beforeSalonRead();return {exists:true,data:()=>({giftManagerUid:state.owner,giftsEnabled:state.enabled})};}throw Error('unexpected path '+ref.path);},
  create:()=>{state.writes++},update:()=>{state.writes++},set:()=>{state.writes++},delete:()=>{state.writes++}
 })};
 return {state,api:createGiftCallables({db}),request:(uid='manager1')=>({auth:{uid},app:{},data:{bookingId:'booking1'}})};
}
test('V113 revocation between gift and salon reads denies old manager',async()=>{const f=setup();f.state.beforeSalonRead=()=>{f.state.owner='manager2'};await assert.rejects(f.api.salonGiftRecoveryStatus(f.request()),{code:'permission-denied'});assert.equal(f.state.writes,0);});
test('V113 disabled gifting during status read denies without mutation',async()=>{const f=setup();f.state.beforeSalonRead=()=>{f.state.enabled=false};await assert.rejects(f.api.salonGiftRecoveryStatus(f.request()),{code:'permission-denied'});assert.equal(f.state.writes,0);});
test('V113 old manager cannot regain access via stale gift owner after transfer',async()=>{const f=setup();f.state.owner='manager2';await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('manager1')),{code:'permission-denied'});assert.equal(f.state.writes,0);});
test('V113 new manager cannot access gift still assigned to previous manager',async()=>{const f=setup();f.state.owner='manager2';await assert.rejects(f.api.salonGiftRecoveryStatus(f.request('manager2')),{code:'permission-denied'});assert.equal(f.state.writes,0);});
test('V113 successful status lookup returns minimal fields and no secret or write',async()=>{const f=setup();const result=await f.api.salonGiftRecoveryStatus(f.request());assert.deepEqual(Object.keys(result).sort(),['bookingId','requiresManualReview','revision','workflowStatus'].sort());assert.doesNotMatch(JSON.stringify(result),/PRIVATE_RECIPIENT|PRIVATE_IBAN|recipientUid|iban/);assert.equal(f.state.writes,0);});
test('V113 concurrent revoked and authorized lookups stay independently scoped',async()=>{const f=setup();const first=await f.api.salonGiftRecoveryStatus(f.request('manager1'));f.state.owner='manager2';const second=await Promise.allSettled([f.api.salonGiftRecoveryStatus(f.request('manager1')),f.api.salonGiftRecoveryStatus(f.request('manager2'))]);assert.equal(first.revision,3);assert.equal(second[0].status,'rejected');assert.equal(second[1].status,'rejected');assert.equal(f.state.writes,0);});
