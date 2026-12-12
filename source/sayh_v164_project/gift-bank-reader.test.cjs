'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {makeGiftBankReader}=require('./gift-bank-reader.cjs');
const bank={bankName:'Test Bank',accountHolder:'Test Holder',iban:'SA'+ '1'.repeat(22)};
function harness(giftOverrides={},salonOverrides={}){
 const gift={senderUid:'sender1',bookingId:'booking1',salonId:'salon1',bookingSalonId:'salon1',workflowStatus:'awaiting_transfer',giftBankRevision:2,...giftOverrides};
 const salon={giftsEnabled:true,giftBankRevision:2,giftBankAccount:bank,...salonOverrides};
 const reads=[];
 const db={collection(name){return {doc(id){return {name,id}}}},runTransaction:async fn=>fn({get:async ref=>{reads.push(ref);const value=ref.name==='gifts'?gift:salon;return {exists:!!value,data:()=>value}}})};
 return {reader:makeGiftBankReader({db,authorizeSender:async()=>true}),reads};
}
test('authorized sender reads bank from gift-linked salon',async()=>{const {reader,reads}=harness();assert.equal((await reader.readForSender({giftId:'gift1',auth:{uid:'sender1'}})).iban,bank.iban);assert.deepEqual(reads.map(r=>r.id),['gift1','salon1'])});
test('rejects other users',async()=>{const {reader,reads}=harness();await assert.rejects(reader.readForSender({giftId:'gift1',auth:{uid:'other'}}),/Unauthorized/);assert.equal(reads.length,1)});
test('rejects cross-salon booking',async()=>{const {reader}=harness({bookingSalonId:'salon2'});await assert.rejects(reader.readForSender({giftId:'gift1',auth:{uid:'sender1'}}),/mismatch/)});
test('rejects disabled gifts',async()=>{const {reader}=harness({}, {giftsEnabled:false});await assert.rejects(reader.readForSender({giftId:'gift1',auth:{uid:'sender1'}}),/disabled/)});
test('rejects stale bank revision',async()=>{const {reader}=harness({}, {giftBankRevision:3});await assert.rejects(reader.readForSender({giftId:'gift1',auth:{uid:'sender1'}}),/revision/)});
test('rejects incomplete approvals',async()=>{const {reader,reads}=harness({workflowStatus:'recipient_accepted'});await assert.rejects(reader.readForSender({giftId:'gift1',auth:{uid:'sender1'}}),/Approvals incomplete/);assert.equal(reads.length,1)});
test('rejects missing trusted identity',async()=>{const {reader}=harness();await assert.rejects(reader.readForSender({giftId:'gift1',auth:{uid:'invalid uid'}}),/Invalid identifier/)});
test('rejects untrusted sender authorization',async()=>{const {reader}=harness();const other=makeGiftBankReader({db:{collection:n=>({doc:id=>({name:n,id})}),runTransaction:async fn=>fn({get:async ref=>({exists:true,data:()=>ref.name==='gifts'?{senderUid:'sender1',salonId:'salon1',bookingSalonId:'salon1',workflowStatus:'awaiting_transfer'}:{giftsEnabled:true,giftBankAccount:bank}})})},authorizeSender:async()=>false});await assert.rejects(other.readForSender({giftId:'gift1',auth:{uid:'sender1'}}),/Sender unauthorized/)});
