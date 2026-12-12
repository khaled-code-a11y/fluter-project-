'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {syncGiftView,revokeGiftView}=require('./gift-sync.cjs');
function fakeDb(){const records=new Map();return {records,doc(path){return {path}},async runTransaction(fn){const pending=[];const result=await fn({async get(ref){return {exists:records.has(ref.path),data:()=>records.get(ref.path)}},set(ref,value){pending.push(()=>records.set(ref.path,value))},delete(ref){pending.push(()=>records.delete(ref.path))}});pending.forEach(f=>f());return result}}}
const booking={id:'b1',salonId:'s1',salonName:'Salon',serviceNames:['Spa'],appointmentAt:'2026-11-20T17:00:00+03:00',price:300,iban:'SECRET'};
const gift={bookingId:'b1',salonId:'s1',recipientUid:'u1',senderName:'Sender',status:'pending',payerPhone:'SECRET'};
test('publishes sanitized view',async()=>{const db=fakeDb();await syncGiftView({db,booking,gift,expectedRevision:1});const data=db.records.get('giftRecipientViews/u1/items/b1');assert.equal(data.senderName,'Sender');assert.equal(data.revision,1);assert.equal(JSON.stringify(data).includes('SECRET'),false)});
test('rejects recipient mismatch',async()=>{const db=fakeDb();await assert.rejects(syncGiftView({db,booking,gift:{...gift,recipientUid:'u2',salonId:'other'}}));assert.equal(db.records.size,0)});
test('reassignment revokes prior view',async()=>{const db=fakeDb();await syncGiftView({db,booking,gift});await syncGiftView({db,booking,gift:{...gift,recipientUid:'u2'},previousRecipientUid:'u1'});assert.equal(db.records.has('giftRecipientViews/u1/items/b1'),false);assert.equal(db.records.has('giftRecipientViews/u2/items/b1'),true)});
test('older revision cannot overwrite newer view',async()=>{const db=fakeDb();await syncGiftView({db,booking,gift:{...gift,status:'accepted'},expectedRevision:5});const r=await syncGiftView({db,booking,gift,expectedRevision:4});assert.equal(r.outcome,'stale');assert.equal(db.records.get('giftRecipientViews/u1/items/b1').status,'accepted')});
test('revokes view',async()=>{const db=fakeDb();await syncGiftView({db,booking,gift});assert.equal((await revokeGiftView({db,recipientUid:'u1',bookingId:'b1'})).outcome,'revoked');assert.equal(db.records.size,0)});
test('revoke absent is safe',async()=>{const db=fakeDb();assert.equal((await revokeGiftView({db,recipientUid:'u1',bookingId:'b1'})).outcome,'absent')});
test('invalid old recipient id rejected',async()=>{const db=fakeDb();await assert.rejects(syncGiftView({db,booking,gift,previousRecipientUid:'../bad'}))});
test('invalid revision rejected',async()=>{const db=fakeDb();await assert.rejects(syncGiftView({db,booking,gift,expectedRevision:-1}))});
test('fails closed without Admin transaction',async()=>await assert.rejects(syncGiftView({db:{},booking,gift})));
