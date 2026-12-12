 'use strict';
// Deterministic optimistic Firestore transaction simulation; NOT a Firebase Emulator run.
const test=require('node:test');
const assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function harness(){
 const docs=new Map(Object.entries({
  'gifts/b1':{bookingId:'b1',salonId:'s1',recipientUid:'r1',senderUid:'u1',salonManagerUid:'m1',workflowStatus:'awaiting_recipient',revision:1},
  'salons/s1':{giftManagerUid:'m1',giftsEnabled:true},
  'bookings/b1':{salonId:'s1',appointmentAt:'2026-11-20T10:00:00Z'},
  'giftRecipientViews/r1/items/b1':{bookingId:'b1',salonId:'s1',senderName:'Sender',salonName:'Salon',serviceNames:['Spa'],status:'pending',appointmentAt:'2026-11-20T10:00:00Z',revision:1}
 }));
 const versions=new Map([...docs.keys()].map(k=>[k,1]));
 const clone=x=>structuredClone(x);
 let waiting=0, release; const gate=new Promise(resolve=>release=resolve);
 let conflicts=0, commits=0, autoId=0;
 const ref=path=>({path,collection:n=>({doc:id=>ref(path+'/'+n+'/'+(id||`auto_${++autoId}`))})});
 const db={collection:n=>({doc:id=>ref(n+'/'+id)}),runTransaction:async fn=>{
  for(let attempt=0;attempt<5;attempt++){
   const readVersions=new Map(),writes=[];let wrote=false;
   const tx={get:async r=>{
    assert.equal(wrote,false,'all reads must precede writes');
    if(!readVersions.has(r.path))readVersions.set(r.path,versions.get(r.path)||0);
    const value=docs.get(r.path);
    // Force first two independent transactions to see same gift revision.
    if(r.path==='gifts/b1' && waiting<2 && attempt===0){waiting++;if(waiting===2)release();await gate;}
    return {exists:value!==undefined,data:()=>clone(value)};
   },update:(r,p)=>{wrote=true;writes.push(['update',r.path,clone(p)])},create:(r,p)=>{wrote=true;writes.push(['create',r.path,clone(p)])},delete:r=>{wrote=true;writes.push(['delete',r.path])}};
   const result=await fn(tx);
   // Commit section is synchronous, so no concurrent interleaving.
   if([...readVersions].some(([path,version])=>(versions.get(path)||0)!==version)){conflicts++;continue;}
   for(const [op,path,value] of writes){
    if(op==='create'&&docs.has(path))throw Error('ALREADY_EXISTS');
    if(op==='update'&&!docs.has(path))throw Error('NOT_FOUND');
    if(op==='delete')docs.delete(path);else if(op==='create')docs.set(path,value);else docs.set(path,{...docs.get(path),...value});
    versions.set(path,(versions.get(path)||0)+1);
   }
   commits++;return result;
  }
  throw Error('ABORTED');
 }};
 const api=createGiftCallables({db,clock:()=> '2026-11-15T10:00:00Z'});
 const call=(uid,action,extra={})=>({auth:{uid},app:{appId:'test'},data:{bookingId:'b1',action,...extra}});
 return {api,call,docs,get conflicts(){return conflicts},get commits(){return commits}};
}
test('concurrent acceptance and reassignment cannot both authorize old recipient',async()=>{
 const h=harness();
 const results=await Promise.allSettled([
  h.api.recipientGiftAction(h.call('r1','accept')),
  h.api.salonGiftAmend(h.call('m1','reassignRecipient',{newRecipientUid:'r2'}))
 ]);
 assert.ok(h.conflicts>=1,'stale transaction must conflict');
 assert.equal(h.docs.get('gifts/b1').recipientUid,'r2');
 assert.equal(h.docs.get('gifts/b1').workflowStatus,'awaiting_recipient');
 assert.equal(h.docs.get('giftRecipientViews/r1/items/b1'),undefined);
 assert.equal(h.docs.get('giftRecipientViews/r2/items/b1').revision,h.docs.get('gifts/b1').revision);
 assert.ok(results.some(x=>x.status==='fulfilled'));
 await assert.rejects(h.api.recipientGiftView({auth:{uid:'r1'},app:{},data:{bookingId:'b1'}}),{code:'permission-denied'});
});
test('concurrent reschedules leave booking, gift, and projection consistent',async()=>{
 const h=harness();
 const dates=['2026-11-21T12:00:00Z','2026-11-22T12:00:00Z'];
 const results=await Promise.allSettled(dates.map(appointmentAt=>h.api.salonGiftAmend(h.call('m1','reschedule',{appointmentAt}))));
 assert.equal(results.filter(x=>x.status==='fulfilled').length,2);
 assert.ok(h.conflicts>=1);
 const gift=h.docs.get('gifts/b1'),booking=h.docs.get('bookings/b1'),view=h.docs.get('giftRecipientViews/r1/items/b1');
 assert.equal(gift.revision,3);assert.equal(view.revision,3);
 assert.equal(booking.appointmentAt,view.appointmentAt);
 assert.ok(dates.includes(view.appointmentAt));
 assert.equal(h.docs.get('gifts/b1/notificationOutbox/gift_amended_2').revision,2);
 assert.equal(h.docs.get('gifts/b1/notificationOutbox/gift_amended_3').revision,3);
});
test('reassignment outbox targets new recipient and contains no bank or price fields',async()=>{
 const h=harness();
 const [a,b]=await Promise.allSettled([
  h.api.recipientGiftAction(h.call('r1','accept')),
  h.api.salonGiftAmend(h.call('m1','reassignRecipient',{newRecipientUid:'r2'}))
 ]);
 const gift=h.docs.get('gifts/b1');
 const outbox=h.docs.get(`gifts/b1/notificationOutbox/gift_amended_${gift.revision}`);
 assert.equal(outbox.recipientUid,'r2');
 assert.equal(outbox.revision,gift.revision);
 assert.equal(/iban|bank|price|phone/i.test(JSON.stringify(outbox)),false);
});
