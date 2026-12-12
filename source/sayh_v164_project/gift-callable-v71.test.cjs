 'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function fakeDb({gift,view,salon}){
 const refs={};
 const ref=(path)=>({path,collection:(name)=>({doc:(id)=>ref(path+'/'+name+'/'+id)})});
 const collection=(name)=>({doc:(id)=>ref(name+'/'+id)});
 const docs={'gifts/b1':gift,'giftRecipientViews/r1/items/b1':view,'salons/s1':salon};
 const reads=[];
 const db={collection,runTransaction:async fn=>fn({get:async r=>{reads.push(r.path);return {exists:Object.hasOwn(docs,r.path)&&docs[r.path]!==null,data:()=>docs[r.path]};}})};
 return {db,reads};
}
const base={bookingId:'b1',recipientUid:'r1',senderUid:'u1',salonId:'s1',workflowStatus:'awaiting_transfer'};
const view={bookingId:'b1',salonId:'s1',senderName:'مرسل',status:'awaiting_transfer'};
const salon={giftsEnabled:true,giftBankAccount:{bankName:'Bank',accountHolder:'Owner',iban:'SA0000000000000000000000'}};
const req=(uid)=>({auth:{uid},app:{appId:'app'},data:{bookingId:'b1'}});
test('recipient view checks current gift recipient ownership',async()=>{
 const {db}=fakeDb({gift:{...base,recipientUid:'r2'},view,salon});
 await assert.rejects(createGiftCallables({db}).recipientGiftView(req('r1')),{code:'permission-denied'});
});
test('recipient view requires salon binding to match gift',async()=>{
 const {db}=fakeDb({gift:base,view:{...view,salonId:'other'},salon});
 await assert.rejects(createGiftCallables({db}).recipientGiftView(req('r1')),{code:'failed-precondition'});
});
test('recipient view contains no bank data',async()=>{
 const {db}=fakeDb({gift:base,view,salon});
 const result=await createGiftCallables({db}).recipientGiftView(req('r1'));
 assert.equal(result.senderName,'مرسل');assert.equal(result.iban,undefined);
});
test('bank view reads gift and salon inside one transaction',async()=>{
 const {db,reads}=fakeDb({gift:base,view,salon});
 const result=await createGiftCallables({db}).senderGiftBankDetails(req('u1'));
 assert.equal(result.bankName,'Bank');assert.deepEqual(reads,['gifts/b1','salons/s1']);
});
test('bank view refuses a different sender',async()=>{
 const {db}=fakeDb({gift:base,view,salon});
 await assert.rejects(createGiftCallables({db}).senderGiftBankDetails(req('other')),{code:'permission-denied'});
});
test('bank view refuses disabled gifts',async()=>{
 const {db}=fakeDb({gift:base,view,salon:{...salon,giftsEnabled:false}});
 await assert.rejects(createGiftCallables({db}).senderGiftBankDetails(req('u1')),{code:'failed-precondition'});
});
test('bank view refuses before approvals',async()=>{
 const {db}=fakeDb({gift:{...base,workflowStatus:'awaiting_recipient'},view,salon});
 await assert.rejects(createGiftCallables({db}).senderGiftBankDetails(req('u1')),{code:'failed-precondition'});
});
