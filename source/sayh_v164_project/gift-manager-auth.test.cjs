'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {makeGiftFirebaseAdapter}=require('./gift-firebase-adapter.cjs');
function fake(verifier){const gift={workflowStatus:'requested',revision:0,salonManagerUid:'manager',salonId:'salon',recipientUid:'recipient',senderUid:'sender'};let writes=0;const db={collection:()=>({doc:()=>({collection:()=>({doc:()=>({})})})}),runTransaction:async fn=>fn({get:async()=>({exists:true,data:()=>gift}),update:()=>writes++,create:()=>writes++})};return {adapter:makeGiftFirebaseAdapter({db,authorizeSalonManager:verifier}),writes:()=>writes}}
test('revoked manager cannot act even when stored on gift',async()=>{const f=fake(async()=>false);await assert.rejects(f.adapter.performAction({giftId:'g',action:'salon_preapprove',auth:{uid:'manager'},expectedRevision:0}),/revoked/);assert.equal(f.writes(),0)});
test('manager check must be configured',async()=>{const f=fake(undefined);await assert.rejects(f.adapter.performAction({giftId:'g',action:'salon_preapprove',auth:{uid:'manager'},expectedRevision:0}),/verifier required/)});
test('authorized manager can act',async()=>{const f=fake(async()=>true);const r=await f.adapter.performAction({giftId:'g',action:'salon_preapprove',auth:{uid:'manager'},expectedRevision:0});assert.equal(r.workflowStatus,'awaiting_recipient')});
