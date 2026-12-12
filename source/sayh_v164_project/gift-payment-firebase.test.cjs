'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {makeGiftPaymentFirebase}=require('./gift-payment-firebase.cjs');
function setup(){
 let gift={revision:0,workflowStatus:'awaiting_transfer',senderUid:'sender',salonManagerUid:'manager',salonId:'salon',bookingSalonId:'salon'};
 const audit=[];let managerAllowed=true;
 const ref={collection:()=>({doc:()=>({})})};
 const db={collection:()=>({doc:()=>ref}),runTransaction:async fn=>fn({get:async()=>({exists:true,data:()=>({...gift})}),update:(_,patch)=>{gift={...gift,...patch}},create:(_,entry)=>audit.push(entry)})};
 const api=makeGiftPaymentFirebase({db,verifyAuth:async token=>({uid:token}),authorizeSalonManager:async({uid})=>managerAllowed&&uid==='manager',clock:()=> '2026-11-15T07:00:00.000Z'});
 return {api,getGift:()=>gift,audit,disableManager:()=>managerAllowed=false};
}
test('sender reports but not paid',async()=>{const s=setup();const r=await s.api.performPaymentAction({giftId:'g1',action:'sender_report',idToken:'sender',expectedRevision:0});assert.equal(r.workflowStatus,'transfer_reported');assert.equal(s.audit.length,1)});
test('manager confirms only after report',async()=>{const s=setup();await assert.rejects(s.api.performPaymentAction({giftId:'g1',action:'salon_confirm',idToken:'manager',expectedRevision:0}));await s.api.performPaymentAction({giftId:'g1',action:'sender_report',idToken:'sender',expectedRevision:0});await s.api.performPaymentAction({giftId:'g1',action:'salon_confirm',idToken:'manager',expectedRevision:1});assert.equal(s.getGift().workflowStatus,'paid')});
test('sender cannot confirm',async()=>{const s=setup();await s.api.performPaymentAction({giftId:'g1',action:'sender_report',idToken:'sender',expectedRevision:0});await assert.rejects(s.api.performPaymentAction({giftId:'g1',action:'salon_confirm',idToken:'sender',expectedRevision:1}))});
test('revoked manager denied',async()=>{const s=setup();await s.api.performPaymentAction({giftId:'g1',action:'sender_report',idToken:'sender',expectedRevision:0});s.disableManager();await assert.rejects(s.api.performPaymentAction({giftId:'g1',action:'salon_confirm',idToken:'manager',expectedRevision:1}))});
test('stale revision denied',async()=>{const s=setup();await s.api.performPaymentAction({giftId:'g1',action:'sender_report',idToken:'sender',expectedRevision:0});await assert.rejects(s.api.performPaymentAction({giftId:'g1',action:'sender_report',idToken:'sender',expectedRevision:0}))});
test('manager rejection permits retry',async()=>{const s=setup();await s.api.performPaymentAction({giftId:'g1',action:'sender_report',idToken:'sender',expectedRevision:0});await s.api.performPaymentAction({giftId:'g1',action:'salon_reject',idToken:'manager',expectedRevision:1});assert.equal(s.getGift().workflowStatus,'awaiting_transfer');assert.equal(s.getGift().transferReportedAt,null)});
