'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {createGiftCallables}=require('./gift-callable-v69.cjs');
function fakeDb(){
 const docs=new Map();const writes=[];
 const ref=(path)=>({path,collection:(name)=>({doc:(id)=>ref(path+'/'+name+'/'+(id||'audit1'))}),get:async()=>({exists:docs.has(path),data:()=>docs.get(path)})});
 const db={collection:(name)=>({doc:(id)=>ref(name+'/'+id)}),runTransaction:async(fn)=>fn({get:(r)=>r.get(),update:(r,changes)=>{docs.set(r.path,{...docs.get(r.path),...changes});writes.push(r.path)},create:(r,v)=>{docs.set(r.path,v);writes.push(r.path)}})};
 return {db,docs,writes};
}
const req=(uid,data,app={appId:'test'})=>({auth:{uid},app,data});
const gift={bookingId:'b1',salonId:'s1',bookingSalonId:'s1',senderUid:'sender',recipientUid:'recipient',salonManagerUid:'manager',workflowStatus:'awaiting_recipient',revision:0};
test('requires verified auth, App Check and exact payload',async()=>{
 const {db}=fakeDb();const api=createGiftCallables({db});
 await assert.rejects(api.recipientGiftView({data:{bookingId:'b1'},app:{}}),{code:'unauthenticated'});
 await assert.rejects(api.recipientGiftView(req('recipient',{bookingId:'b1'},null)),{code:'failed-precondition'});
 await assert.rejects(api.recipientGiftView(req('recipient',{bookingId:'b1',iban:'SA123'})),{code:'invalid-argument'});
});
test('recipient view never returns bank data and rejects poisoned projection',async()=>{
 const {db,docs}=fakeDb();const api=createGiftCallables({db});
 docs.set('giftRecipientViews/recipient/items/b1',{bookingId:'b1',senderName:'Gift',serviceNames:['SPA'],status:'pending'});
 assert.deepEqual(await api.recipientGiftView(req('recipient',{bookingId:'b1'})),docs.get('giftRecipientViews/recipient/items/b1'));
 docs.get('giftRecipientViews/recipient/items/b1').iban='SA123';
 await assert.rejects(api.recipientGiftView(req('recipient',{bookingId:'b1'})),{code:'failed-precondition'});
 await assert.rejects(api.recipientGiftView(req('other',{bookingId:'b1'})),{code:'not-found'});
});
test('recipient action authorizes and transitions transactionally',async()=>{
 const {db,docs}=fakeDb();docs.set('gifts/b1',{...gift});const api=createGiftCallables({db,clock:()=> '2026-11-15T00:00:00Z'});
 await assert.rejects(api.recipientGiftAction(req('other',{bookingId:'b1',action:'accept'})),{code:'permission-denied'});
 assert.deepEqual(await api.recipientGiftAction(req('recipient',{bookingId:'b1',action:'accept'})),{status:'recipient_accepted'});
 assert.equal(docs.get('gifts/b1').revision,1);
 await assert.rejects(api.recipientGiftAction(req('recipient',{bookingId:'b1',action:'accept'})),{code:'failed-precondition'});
});
test('bank data restricted to sender after approvals, exact DTO',async()=>{
 const {db,docs}=fakeDb();docs.set('gifts/b1',{...gift,workflowStatus:'awaiting_transfer'});
 docs.set('salons/s1',{giftsEnabled:true,giftBankAccount:{bankName:'Bank',accountHolder:'Owner',iban:'SA0000000000000000000000',secret:'no'}});
 const api=createGiftCallables({db});
 await assert.rejects(api.senderGiftBankDetails(req('other',{bookingId:'b1'})),{code:'permission-denied'});
 assert.deepEqual(await api.senderGiftBankDetails(req('sender',{bookingId:'b1'})),{bankName:'Bank',accountHolder:'Owner',iban:'SA0000000000000000000000'});
 docs.get('gifts/b1').workflowStatus='awaiting_recipient';
 await assert.rejects(api.senderGiftBankDetails(req('sender',{bookingId:'b1'})),{code:'failed-precondition'});
});
test('transfer report is not payment confirmation',async()=>{
 const {db,docs}=fakeDb();docs.set('gifts/b1',{...gift,workflowStatus:'awaiting_transfer'});
 const api=createGiftCallables({db,clock:()=> '2026-11-15T00:00:00Z'});
 await assert.rejects(api.senderMarkGiftTransferred(req('other',{bookingId:'b1'})),{code:'permission-denied'});
 assert.deepEqual(await api.senderMarkGiftTransferred(req('sender',{bookingId:'b1'})),{status:'transfer_reported'});
 assert.notEqual(docs.get('gifts/b1').workflowStatus,'paid');
 await assert.rejects(api.senderMarkGiftTransferred(req('sender',{bookingId:'b1'})),{code:'failed-precondition'});
});
