 'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGiftNotificationDispatcher}=require('./functions/gift-notification-v76.cjs');
function fixture(recipient='r2',revision=3){
 const docs={'gifts/b1':{recipientUid:recipient,revision,salonId:'s1',workflowStatus:'awaiting_recipient'},
 'gifts/b1/notificationOutbox/gift_amended_3':{status:'pending',bookingId:'b1',recipientUid:'r2',revision:3,salonId:'s1',type:'gift.recipient.changed'},
 'privateDeviceTokens/r2':{enabled:true,token:'secret-token'}};
 const sent=[];
 const ref=path=>({get:async()=>({exists:Object.hasOwn(docs,path),data:()=>({...docs[path]})}),update:async patch=>Object.assign(docs[path],patch),collection:n=>({doc:id=>ref(path+'/'+n+'/'+id)})});
 const db={collection:n=>({doc:id=>ref(n+'/'+id)})};
 return {docs,sent,run:createGiftNotificationDispatcher({db,messaging:{send:async message=>sent.push(message)}})};
}
test('valid recipient gets non-sensitive push',async()=>{const f=fixture();assert.equal((await f.run({bookingId:'b1',eventId:'gift_amended_3'})).result,'sent');assert.equal(f.sent.length,1);assert.equal(JSON.stringify(f.sent[0]).includes('iban'),false);assert.equal(f.docs['gifts/b1/notificationOutbox/gift_amended_3'].status,'sent')});
test('changed recipient blocks stale push',async()=>{const f=fixture('r3');assert.equal((await f.run({bookingId:'b1',eventId:'gift_amended_3'})).result,'obsolete');assert.equal(f.sent.length,0)});
test('changed revision blocks stale push',async()=>{const f=fixture('r2',4);assert.equal((await f.run({bookingId:'b1',eventId:'gift_amended_3'})).result,'obsolete');assert.equal(f.sent.length,0)});
test('disabled token blocks push',async()=>{const f=fixture();f.docs['privateDeviceTokens/r2'].enabled=false;assert.equal((await f.run({bookingId:'b1',eventId:'gift_amended_3'})).result,'no_token');assert.equal(f.sent.length,0)});
test('already sent event is ignored',async()=>{const f=fixture();f.docs['gifts/b1/notificationOutbox/gift_amended_3'].status='sent';assert.equal((await f.run({bookingId:'b1',eventId:'gift_amended_3'})).result,'ignored')});
test('bad event identifiers rejected',async()=>{const f=fixture();await assert.rejects(f.run({bookingId:'../x',eventId:'e'}));assert.equal(f.sent.length,0)});
test('outbox created atomically in salon amend handler',()=>{const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'functions/gift-callable-v69.cjs'),'utf8');assert.match(src,/tx\.create\(ref\.collection\('notificationOutbox'\)/);assert.match(src,/revision:nextRevision/)});
