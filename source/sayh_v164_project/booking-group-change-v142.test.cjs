'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGroupChangeHandler}=require('./functions/booking-group-change-v142.cjs');
function fixture(){const docs={
 'salons/s/bookingGroups/g':{salonId:'s',customerUid:'c',bookingIds:['b','other']},
 'salons/s/bookings/b':{id:'b',salonId:'s',groupId:'g',customerUid:'c',state:'confirmed',kind:'direct',revision:0},
 'salons/s/bookings/other':{id:'other',salonId:'s',groupId:'g',customerUid:'c',state:'confirmed',kind:'direct',revision:0},
 'salons/s/staff/worker':{active:true,role:'reception'}};
 const db={doc:path=>({path}),runTransaction:async fn=>fn({get:async ref=>({exists:!!docs[ref.path],data:()=>docs[ref.path]}),update:(ref,data)=>Object.assign(docs[ref.path],data)})};return {docs,handler:createGroupChangeHandler({db,now:()=>100})};}
const req=(uid,action,revision=0)=>({auth:{uid},app:{},data:{salonId:'s',groupId:'g',bookingId:'b',action,expectedRevision:revision}});
test('customer directly cancels only selected service',async()=>{const {docs,handler}=fixture();assert.equal((await handler(req('c','requestCancel'))).state,'cancelled');assert.equal(docs['salons/s/bookings/other'].state,'confirmed');});
test('non-owner cannot cancel',async()=>{const {handler}=fixture();assert.equal((await handler(req('stranger','requestCancel'))).code,'permission-denied');});
test('salon approve action is retired',async()=>{const {handler}=fixture();assert.equal((await handler(req('worker','approveCancel'))).code,'invalid-argument');});
test('stale revision cannot cancel',async()=>{const {handler}=fixture();assert.equal((await handler(req('c','requestCancel',1))).code,'aborted');});
test('salon cannot reject customer cancellation',async()=>{const {handler,docs}=fixture();await handler(req('c','requestCancel'));assert.equal((await handler(req('worker','rejectCancel',1))).code,'invalid-argument');assert.equal(docs['salons/s/bookings/b'].state,'cancelled');});
test('requires app check and auth',async()=>{const {handler}=fixture();assert.equal((await handler({auth:{uid:'c'},data:req('c','requestCancel').data})).code,'failed-precondition');assert.equal((await handler({app:{},data:req('c','requestCancel').data})).code,'unauthenticated');});
