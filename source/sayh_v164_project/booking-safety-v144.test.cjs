'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createBookingAmendHandler}=require('./functions/booking-amend-v143.cjs');
const NOW=1800000000000;
function setup(total=7000){
 const docs={'salons/s/bookingGroups/g':{salonId:'s',customerUid:'c',bookingIds:['b','b2'],totalPriceHalalas:total},'salons/s/bookings/b':{id:'b',salonId:'s',groupId:'g',customerUid:'c',state:'confirmed',revision:0,priceHalalas:5000},'salons/s/bookings/b2':{id:'b2',salonId:'s',groupId:'g',customerUid:'c',state:'confirmed',revision:0,priceHalalas:2000},'salons/s/staff/w':{active:true,role:'reception'}};
 const db={doc:path=>({path}),runTransaction:async fn=>fn({get:async ref=>({exists:!!docs[ref.path],data:()=>docs[ref.path]}),update:(ref,data)=>Object.assign(docs[ref.path],data)})};
 const handler=createBookingAmendHandler({db,now:()=>NOW});
 const req=(uid,action,revision,proposal)=>({auth:{uid},app:{},data:{salonId:'s',groupId:'g',bookingId:'b',action,expectedRevision:revision,...(proposal?{proposal}:{})}});
 return {docs,handler,req};
}
test('accepted price updates booking and group total atomically',async()=>{const {docs,handler,req}=setup();assert.equal((await handler(req('w','propose',0,{priceHalalas:8000}))).ok,true);assert.equal((await handler(req('c','accept',1))).ok,true);assert.equal(docs['salons/s/bookingGroups/g'].totalPriceHalalas,10000);assert.equal(docs['salons/s/bookings/b2'].priceHalalas,2000);});
test('reject preserves group total',async()=>{const {docs,handler,req}=setup();await handler(req('w','propose',0,{priceHalalas:8000}));await handler(req('c','reject',1));assert.equal(docs['salons/s/bookingGroups/g'].totalPriceHalalas,7000);});
test('missing trusted group total fails closed',async()=>{const {docs,handler,req}=setup(undefined);delete docs['salons/s/bookingGroups/g'].totalPriceHalalas;await handler(req('w','propose',0,{priceHalalas:8000}));const r=await handler(req('c','accept',1));assert.equal(r.code,'failed-precondition');assert.equal(docs['salons/s/bookings/b'].priceHalalas,5000);});
test('schedule change cannot bypass unavailable slot verification',async()=>{const {docs,handler,req}=setup();await handler(req('w','propose',0,{scheduledAt:NOW+60000}));const r=await handler(req('c','accept',1));assert.equal(r.reason,'slot-verification-required');assert.equal(docs['salons/s/bookings/b'].revision,1);});
