'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createBookingAmendHandler}=require('./functions/booking-amend-v143.cjs');
const NOW=1800000000000;
function fixture(){const docs={
 'salons/s/bookingGroups/g':{salonId:'s',customerUid:'c',bookingIds:['b','other'],totalPriceHalalas:5000},
 'salons/s/bookings/b':{id:'b',salonId:'s',groupId:'g',customerUid:'c',state:'confirmed',revision:0,priceHalalas:5000,scheduledAt:NOW+100000},
 'salons/s/bookings/other':{id:'other',salonId:'s',groupId:'g',customerUid:'c',state:'confirmed',revision:0},
 'salons/s/staff/worker':{active:true,role:'reception'}};
 const db={doc:path=>({path}),runTransaction:async fn=>fn({get:async ref=>({exists:!!docs[ref.path],data:()=>docs[ref.path]}),update:(ref,data)=>Object.assign(docs[ref.path],data)})};return {docs,handler:createBookingAmendHandler({db,now:()=>NOW})};}
const req=(uid,action,rev=0,proposal)=>({auth:{uid},app:{},data:{salonId:'s',groupId:'g',bookingId:'b',action,expectedRevision:rev,...(proposal?{proposal}:{})}});
test('proposal does not modify confirmed values until customer accepts',async()=>{const {docs,handler}=fixture();assert.equal((await handler(req('worker','propose',0,{priceHalalas:8000}))).status,'pending');assert.equal(docs['salons/s/bookings/b'].priceHalalas,5000);assert.equal((await handler(req('c','accept',1))).status,'accepted');assert.equal(docs['salons/s/bookings/b'].priceHalalas,8000);assert.equal(docs['salons/s/bookings/other'].revision,0);});
test('rejection preserves original values',async()=>{const {docs,handler}=fixture();await handler(req('worker','propose',0,{priceHalalas:8000}));assert.equal((await handler(req('c','reject',1))).status,'rejected');assert.equal(docs['salons/s/bookings/b'].priceHalalas,5000);});
test('unauthorized user cannot propose or accept',async()=>{const {handler}=fixture();assert.equal((await handler(req('outsider','propose',0,{priceHalalas:8000}))).code,'permission-denied');await handler(req('worker','propose',0,{priceHalalas:8000}));assert.equal((await handler(req('outsider','accept',1))).code,'permission-denied');});
test('stale revision and duplicate pending proposal rejected',async()=>{const {handler}=fixture();await handler(req('worker','propose',0,{priceHalalas:8000}));assert.equal((await handler(req('c','accept',0))).code,'aborted');assert.equal((await handler(req('worker','propose',1,{priceHalalas:9000}))).code,'failed-precondition');});
test('invalid price and schedule rejected',async()=>{const {handler}=fixture();assert.equal((await handler(req('worker','propose',0,{priceHalalas:-1}))).code,'invalid-argument');assert.equal((await handler(req('worker','propose',0,{scheduledAt:NOW-1}))).code,'invalid-argument');});
test('no app check or authentication rejected',async()=>{const {handler}=fixture();assert.equal((await handler({auth:{uid:'c'},data:req('c','accept').data})).code,'failed-precondition');assert.equal((await handler({app:{},data:req('c','accept').data})).code,'unauthenticated');});
