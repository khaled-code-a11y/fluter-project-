'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGroupChangeHandler}=require('./functions/booking-group-change-v142.cjs');
function setup({missing=false,state='confirmed'}={}){
 const at=Date.UTC(2026,10,16,9),day='2026-11-16';
 const docs={
 'salons/s/bookingGroups/g':{salonId:'s',customerUid:'c',bookingIds:['b','sibling']},
 'salons/s/bookings/b':{id:'b',salonId:'s',groupId:'g',customerUid:'c',state,kind:'advance',employeeId:'e',appointmentAt:at,revision:0},
 'salons/s/bookings/sibling':{id:'sibling',salonId:'s',groupId:'g',customerUid:'c',state:'confirmed',kind:'advance',revision:0},
 'salons/s/staff/worker':{active:true,role:'reception'},
 ...(!missing?{[`salons/s/employeeDayLedgers/e_${day}`]:{employeeId:'e',day,reservations:[{bookingId:'b',start:at,durationMinutes:45,status:'held'},{bookingId:'other',start:at+3600000,durationMinutes:30,status:'held'}]}}:{})
 };
 const db={doc:path=>({path}),runTransaction:async fn=>{const writes=[];const tx={get:async ref=>({exists:!!docs[ref.path],data:()=>docs[ref.path]}),update:(ref,value)=>writes.push([ref.path,value])};const result=await fn(tx);for(const [path,value] of writes)Object.assign(docs[path],value);return result;}};
 const handler=createGroupChangeHandler({db,now:()=>123});
 const req=(uid,action,revision)=>({auth:{uid},app:{},data:{salonId:'s',groupId:'g',bookingId:'b',action,expectedRevision:revision}});
 return {docs,handler,req,day};
}
test('customer cancellation releases only selected advance booking interval atomically',async()=>{const {docs,handler,req,day}=setup();const r=await handler(req('c','requestCancel',0));assert.equal(r.ok,true);assert.equal(docs['salons/s/bookings/b'].state,'cancelled');assert.equal(docs['salons/s/bookings/sibling'].state,'confirmed');assert.deepEqual(docs[`salons/s/employeeDayLedgers/e_${day}`].reservations.map(x=>x.status),['cancelled','held']);});
test('missing ledger blocks cancellation and preserves booking',async()=>{const {docs,handler,req}=setup({missing:true});const r=await handler(req('c','requestCancel',0));assert.equal(r.code,'failed-precondition');assert.equal(docs['salons/s/bookings/b'].state,'confirmed');});
test('staff cannot reverse a completed customer cancellation',async()=>{const {docs,handler,req,day}=setup();await handler(req('c','requestCancel',0));const r=await handler(req('worker','rejectCancel',1));assert.equal(r.code,'invalid-argument');assert.equal(docs[`salons/s/employeeDayLedgers/e_${day}`].reservations[0].status,'cancelled');});
test('pending advance booking cancels without a ledger reservation',async()=>{const {docs,handler,req}=setup({missing:true,state:'pending'});const r=await handler(req('c','requestCancel',0));assert.equal(r.ok,true);assert.equal(docs['salons/s/bookings/b'].state,'cancelled');});
