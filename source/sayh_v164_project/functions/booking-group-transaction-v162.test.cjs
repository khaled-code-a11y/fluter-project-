'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {createGroupChangeHandler}=require('./booking-group-change-v142.cjs');
function fixture(action='requestCancel', ledger=true){
 const base='salons/s1/';const docs=new Map([
 [base+'bookingGroups/g1',{salonId:'s1',customerUid:'customer',bookingIds:['b1','b2']}],
 [base+'bookings/b1',{id:'b1',salonId:'s1',groupId:'g1',customerUid:'customer',revision:1,kind:'advance',state:'confirmed',employeeId:'e1',appointmentAt:1763200000000,priceHalalas:2000,cancelRequest:{status:'pending',requestedBy:'customer'}}],
 [base+'bookings/b2',{id:'b2',salonId:'s1',groupId:'g1',customerUid:'customer',revision:0,kind:'advance',state:'confirmed',priceHalalas:3000}]
 ]);
 const day=new Date(1763200000000).toISOString().slice(0,10);
 if(ledger)docs.set(base+`employeeDayLedgers/e1_${day}`,{employeeId:'e1',day,reservations:[{bookingId:'b1',start:1763200000000,durationMinutes:60,status:'held'}]});
 const db={doc:path=>({path}),runTransaction:async fn=>{
  const writes=[];const result=await fn({get:async ref=>{assert.equal(writes.length,0,'Firestore read after write');const data=docs.get(ref.path);return {exists:!!data,data:()=>structuredClone(data)};},update:(ref,changes)=>writes.push([ref.path,changes])});
  for(const [path,changes] of writes)docs.set(path,{...docs.get(path),...changes});return result;
 }};
 const handler=createGroupChangeHandler({db,now:()=>123});
 return {docs,run:(uid='customer')=>handler({auth:{uid},app:{},data:{salonId:'s1',groupId:'g1',bookingId:'b1',action,expectedRevision:1}})};
}
test('direct customer cancellation reads siblings and ledger before writes',async()=>{const f=fixture();assert.equal((await f.run()).ok,true);assert.equal(f.docs.get('salons/s1/bookingGroups/g1').totalPriceHalalas,3000);assert.equal(f.docs.get('salons/s1/bookings/b2').state,'confirmed');});
test('missing ledger rejects cancellation without modifying booking',async()=>{const f=fixture('requestCancel',false);assert.equal((await f.run()).ok,false);assert.equal(f.docs.get('salons/s1/bookings/b1').state,'confirmed');});
test('staff reject action is retired and preserves booking',async()=>{const f=fixture('rejectCancel');assert.equal((await f.run('manager')).code,'invalid-argument');assert.equal(f.docs.get('salons/s1/bookings/b1').state,'confirmed');});
test('cross-customer booking cannot be cancelled',async()=>{const f=fixture();f.docs.get('salons/s1/bookings/b1').customerUid='other';assert.equal((await f.run()).code,'permission-denied');});
test('staff cannot cancel a customer booking through legacy route',async()=>{const f=fixture();assert.equal((await f.run('manager')).code,'permission-denied');});
test('unrelated sibling blocks group cancellation',async()=>{const f=fixture();f.docs.get('salons/s1/bookings/b2').customerUid='other';assert.equal((await f.run()).code,'failed-precondition');});
test('pending advance booking cancellation needs no ledger',async()=>{const f=fixture('requestCancel',false);f.docs.get('salons/s1/bookings/b1').state='pending';const result=await f.run();assert.equal(result.ok,true);assert.equal(f.docs.get('salons/s1/bookingGroups/g1').totalPriceHalalas,3000);});
