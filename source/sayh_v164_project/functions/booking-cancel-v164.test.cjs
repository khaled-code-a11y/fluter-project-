'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createCustomerCancellation}=require('./booking-cancel-v164.cjs');
const {createGroupChangeHandler}=require('./booking-group-change-v142.cjs');
const at=Date.UTC(2026,10,16,9),base='salons/s/';
function fixture({group=true,kind='direct',state='confirmed',sharedLedger=false}={}){
 const docs=new Map();
 const booking=(id,price,offset=0)=>({id,salonId:'s',customerUid:'c',serviceId:id,kind,state,number:price/100,revision:0,priceHalalas:price,...(group?{groupId:'g'}:{}),...(kind==='advance'?{employeeId:sharedLedger?'e':id,appointmentAt:at+offset}:{})});
 docs.set(base+'bookings/a',booking('a',1000));
 if(group){docs.set(base+'bookings/b',booking('b',2000,3600000));docs.set(base+'bookingGroups/g',{salonId:'s',customerUid:'c',bookingIds:['a','b'],state,totalPriceHalalas:3000});}
 for(const b of [...docs.values()].filter(b=>b.id&&b.kind==='advance'&&b.state!=='pending')){
  const path=base+`employeeDayLedgers/${b.employeeId}_2026-11-16`;
  if(!docs.has(path))docs.set(path,{employeeId:b.employeeId,day:'2026-11-16',reservations:[]});
  docs.get(path).reservations.push({bookingId:b.id,start:b.appointmentAt,durationMinutes:30,status:'held'});
 }
 let writeCount=0,tail=Promise.resolve();
 // Serialized transactions model committed revisions; staged writes roll back on throw.
 // Assert Firestore's all-reads-before-writes constraint independently of the code.
 const db={doc:path=>({path}),runTransaction:fn=>{
  const run=tail.then(async()=>{
   const writes=[];
   const result=await fn({get:async ref=>{
    assert.equal(writes.length,0,'read after write');
    const data=docs.get(ref.path);return {exists:!!data,data:()=>structuredClone(data)};
   },update:(ref,fields)=>{assert.ok(docs.has(ref.path));writes.push([ref.path,structuredClone(fields)]);}});
   for(const [path,fields] of writes){docs.set(path,{...docs.get(path),...fields});writeCount++;}
   return result;
  });tail=run.catch(()=>{});return run;
 }};
 const api=createCustomerCancellation({db,now:()=>123});
 const req=(changes={},uid='c')=>({auth:{uid},app:{},data:{salonId:'s',bookingId:'a',scope:'booking',expectedRevision:0,...changes}});
 return {docs,db,api,req,writeCount:()=>writeCount};
}
for(const kind of ['direct','advance'])for(const state of ['pending','confirmed','skipped']){
 test(`${kind} ${state}: customer cancels individual booking without staff`,async()=>{
  const f=fixture({group:false,kind,state});const r=await f.api.cancel(f.req());
  assert.equal(r.ok,true);const b=f.docs.get(base+'bookings/a');assert.equal(b.state,'cancelled');assert.equal(b.revision,1);assert.equal(b.number,10);assert.equal(b.cancellation.cancelledBy,'c');
 });
}
test('one service cancellation adjusts group price, leaves sibling and queue numbers intact',async()=>{
 const f=fixture();const sibling=structuredClone(f.docs.get(base+'bookings/b'));
 assert.equal((await f.api.cancel(f.req())).ok,true);
 assert.deepEqual(f.docs.get(base+'bookings/b'),sibling);assert.equal(f.docs.get(base+'bookingGroups/g').totalPriceHalalas,2000);assert.equal(f.docs.get(base+'bookingGroups/g').state,'confirmed');
});
test('whole group cancellation releases shared ledger once without losing other reservations',async()=>{
 const f=fixture({kind:'advance',sharedLedger:true}),path=base+'employeeDayLedgers/e_2026-11-16';
 f.docs.get(path).reservations.push({bookingId:'outside',start:at+7200000,status:'held'});
 const r=await f.api.cancel(f.req({scope:'group',expectedRevisions:{a:0,b:0}}));
 assert.equal(r.ok,true);assert.equal(r.bookings.length,2);assert.deepEqual(f.docs.get(path).reservations.map(x=>x.status),['cancelled','cancelled','held']);
 assert.equal(f.docs.get(base+'bookingGroups/g').totalPriceHalalas,0);assert.equal(f.docs.get(base+'bookingGroups/g').state,'cancelled');
});
test('whole group cancellation reads separate ledgers before any writes',async()=>{
 const f=fixture({kind:'advance'});assert.equal((await f.api.cancel(f.req({scope:'group',expectedRevisions:{a:0,b:0}}))).ok,true);
 assert.equal(f.docs.get(base+'employeeDayLedgers/a_2026-11-16').reservations[0].status,'cancelled');assert.equal(f.docs.get(base+'employeeDayLedgers/b_2026-11-16').reservations[0].status,'cancelled');
});
test('later invalid ledger rolls back ALL releases and bookings',async()=>{
 const f=fixture({kind:'advance'});f.docs.delete(base+'employeeDayLedgers/b_2026-11-16');
 const before=structuredClone([...f.docs]);const r=await f.api.cancel(f.req({scope:'group',expectedRevisions:{a:0,b:0}}));
 assert.equal(r.code,'failed-precondition');assert.equal(f.writeCount(),0);assert.deepEqual([...f.docs],before);
});
test('wrong reserved start cannot release another interval',async()=>{
 const f=fixture({group:false,kind:'advance'});f.docs.get(base+'employeeDayLedgers/a_2026-11-16').reservations[0].start++;
 assert.equal((await f.api.cancel(f.req())).code,'failed-precondition');assert.equal(f.writeCount(),0);
});
test('whole group keeps completed services and their historical price',async()=>{
 const f=fixture();f.docs.get(base+'bookings/b').state='completed';
 const r=await f.api.cancel(f.req({scope:'group',expectedRevisions:{a:0,b:0}}));assert.equal(r.ok,true);assert.equal(r.bookings.length,1);
 assert.equal(f.docs.get(base+'bookings/b').state,'completed');assert.equal(f.docs.get(base+'bookingGroups/g').totalPriceHalalas,2000);assert.equal(f.docs.get(base+'bookingGroups/g').state,'completed');
});
for(const state of ['completed','cancelled','rejected'])test(`terminal ${state} cannot be cancelled`,async()=>{
 const f=fixture({group:false,state});assert.equal((await f.api.cancel(f.req())).code,'failed-precondition');assert.equal(f.writeCount(),0);
});
test('unauthenticated, missing App Check, foreign owner and salon staff are blocked',async()=>{
 const f=fixture();const r=f.req();delete r.auth;assert.equal((await f.api.cancel(r)).code,'unauthenticated');
 const noApp=f.req();delete noApp.app;assert.equal((await f.api.cancel(noApp)).code,'failed-precondition');
 for(const uid of ['other','manager']){assert.equal((await f.api.cancel(f.req({},uid))).code,'permission-denied');}
 assert.equal(f.writeCount(),0);
});
test('forged group or sibling ownership fails closed',async()=>{
 for(const target of ['bookingGroups/g','bookings/b']){const f=fixture();f.docs.get(base+target).customerUid='other';assert.equal((await f.api.cancel(f.req())).ok,false);assert.equal(f.writeCount(),0);}
});
test('stale anchor and any stale group sibling block cancellation',async()=>{
 const f=fixture();f.docs.get(base+'bookings/b').revision=1;
 assert.equal((await f.api.cancel(f.req({expectedRevision:1}))).code,'aborted');
 assert.equal((await f.api.cancel(f.req({scope:'group',expectedRevisions:{a:0,b:0}}))).code,'aborted');assert.equal(f.writeCount(),0);
});
test('group confirmation revisions cannot omit, add or forge members',async()=>{
 for(const revisions of [{a:0,b:0,extra:0},{a:0,extra:0},{a:0,b:-1}]){
  const f=fixture();assert.equal((await f.api.cancel(f.req({scope:'group',expectedRevisions:revisions}))).ok,false);assert.equal(f.writeCount(),0);
 }
});
test('malformed and missing groups cannot bypass summary validation',async()=>{
 for(const change of [f=>f.docs.delete(base+'bookingGroups/g'),f=>f.docs.get(base+'bookings/a').groupId='../x',f=>f.docs.get(base+'bookingGroups/g').bookingIds=['a','a']]){
  const f=fixture();change(f);assert.equal((await f.api.cancel(f.req())).code,'failed-precondition');assert.equal(f.writeCount(),0);
 }
});
test('duplicate concurrent requests commit one cancellation and one revision',async()=>{
 const f=fixture();const results=await Promise.all([f.api.cancel(f.req()),f.api.cancel(f.req())]);
 assert.equal(results.filter(r=>r.ok).length,1);assert.equal(results.filter(r=>r.code==='aborted').length,1);assert.equal(f.docs.get(base+'bookings/a').revision,1);
});
test('legacy pending request can be superseded by customer without salon decision',async()=>{
 const f=fixture();Object.assign(f.docs.get(base+'bookings/a'),{cancelRequest:{status:'pending',requestedBy:'c'},amendment:{status:'pending',proposal:{priceHalalas:999}}});
 assert.equal((await f.api.cancel(f.req())).ok,true);assert.equal(f.docs.get(base+'bookings/a').cancelRequest.status,'cancelled');assert.equal(f.docs.get(base+'bookings/a').amendment.status,'voided');
});
test('preview is owner-only, bounded, read-only and excludes PII/payment data',async()=>{
 const f=fixture();Object.assign(f.docs.get(base+'bookings/a'),{phone:'secret',bank:'secret',priceHalalas:9876});
 const req={auth:{uid:'c'},app:{},data:{salonId:'s',bookingId:'a'}};
 const r=await f.api.preview(req);assert.equal(r.ok,true);assert.equal(r.bookings.length,2);assert.deepEqual(Object.keys(r.bookings[0]).sort(),['id','revision','serviceId','state']);assert.equal(f.writeCount(),0);
 assert.equal((await f.api.preview({...req,auth:{uid:'other'}})).code,'permission-denied');
});
test('old client requestCancel cancels directly; staff approve/reject no longer exist',async()=>{
 const f=fixture(),handler=createGroupChangeHandler({db:f.db,now:()=>123});
 const req={auth:{uid:'c'},app:{},data:{salonId:'s',groupId:'g',bookingId:'a',action:'requestCancel',expectedRevision:0}};
 assert.equal((await handler(req)).state,'cancelled');
 for(const action of ['approveCancel','rejectCancel'])assert.equal((await handler({...req,auth:{uid:'manager'},data:{...req.data,action,expectedRevision:1}})).code,'invalid-argument');
});
test('legacy route rejects forged group ID',async()=>{
 const f=fixture(),handler=createGroupChangeHandler({db:f.db});
 assert.equal((await handler({auth:{uid:'c'},app:{},data:{salonId:'s',groupId:'other',bookingId:'a',action:'requestCancel',expectedRevision:0}})).code,'permission-denied');assert.equal(f.writeCount(),0);
});
test('unexpected fields, invalid scope, malformed IDs and revisions rejected',async()=>{
 for(const changes of [{customerUid:'other'},{scope:'all'},{bookingId:'../x'},{expectedRevision:-1},{expectedRevision:Number.MAX_SAFE_INTEGER},{expectedRevisions:{a:0,b:0}}]){
  const f=fixture();assert.equal((await f.api.cancel(f.req(changes))).code,'invalid-argument');assert.equal(f.writeCount(),0);
 }
});
