'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {makeGiftFirebaseAdapter}=require('./gift-firebase-adapter.cjs');
function fixture(status='requested'){
 let gift={workflowStatus:status,revision:0,salonManagerUid:'manager',recipientUid:'recipient',senderUid:'sender',salonId:'salon1',bookingId:'booking1'};
 const audits=[];
 const db={collection(name){return {doc(id){return name==='gifts'?{
 async get(){return {exists:true,data:()=>({...gift})}},
 collection(){return {doc(){return {id:'audit1'}}}}
 }:{async get(){return {exists:true,data:()=>({giftBankAccount:{bankName:'Bank',accountHolder:'Salon',iban:'SA'+'1'.repeat(22)}})}}}}}},
 async runTransaction(fn){const updates=[];const tx={get:async()=>({exists:true,data:()=>({...gift})}),update:(r,v)=>updates.push(v),create:(r,v)=>audits.push(v)};const result=await fn(tx);for(const u of updates)gift={...gift,...u};return result;}};
 return {adapter:makeGiftFirebaseAdapter({db,clock:()=> '2026-11-15T05:00:00.000Z',authorizeSalonManager:async()=>true}),getGift:()=>gift,audits};
}
test('authorized salon preapproval is atomic and audited',async()=>{const f=fixture();const v=await f.adapter.performAction({giftId:'gift1',action:'salon_preapprove',auth:{uid:'manager'},expectedRevision:0});assert.equal(v.workflowStatus,'awaiting_recipient');assert.equal(f.audits.length,1);assert.equal(f.audits[0].actorUid,'manager')});
test('unauthenticated actor rejected',async()=>{const f=fixture();await assert.rejects(f.adapter.performAction({giftId:'gift1',action:'salon_preapprove',auth:null,expectedRevision:0}),/Unauthenticated/)});
test('wrong actor rejected',async()=>{const f=fixture();await assert.rejects(f.adapter.performAction({giftId:'gift1',action:'salon_preapprove',auth:{uid:'sender'},expectedRevision:0}),/Unauthorized/)});
test('stale revision rejected',async()=>{const f=fixture();await assert.rejects(f.adapter.performAction({giftId:'gift1',action:'salon_preapprove',auth:{uid:'manager'},expectedRevision:3}),/Revision conflict/)});
test('bank withheld before approvals',async()=>{const f=fixture();await assert.rejects(f.adapter.getSenderBankDetails({giftId:'gift1',auth:{uid:'sender'}}),/Approvals incomplete/)});
test('bank withheld from recipient even after approvals',async()=>{const f=fixture('awaiting_transfer');await assert.rejects(f.adapter.getSenderBankDetails({giftId:'gift1',auth:{uid:'recipient'}}),/Unauthorized/)});
test('sender receives restricted bank view after approvals',async()=>{const f=fixture('awaiting_transfer');const bank=await f.adapter.getSenderBankDetails({giftId:'gift1',auth:{uid:'sender'}});assert.deepEqual(Object.keys(bank).sort(),['accountHolder','bankName','bookingId','iban'].sort())});
test('replayed action rejected after first commit',async()=>{const f=fixture();const a={giftId:'gift1',action:'salon_preapprove',auth:{uid:'manager'},expectedRevision:0};await f.adapter.performAction(a);await assert.rejects(f.adapter.performAction(a),/Revision conflict/);assert.equal(f.audits.length,1)});
test('invalid document path rejected',async()=>{const f=fixture();await assert.rejects(f.adapter.performAction({giftId:'../x',action:'salon_preapprove',auth:{uid:'manager'},expectedRevision:0}),/Invalid identifier/)});
