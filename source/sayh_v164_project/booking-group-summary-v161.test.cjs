'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {summarizeGroup}=require('./functions/booking-group-summary-v161.cjs');
const {createGroupChangeHandler}=require('./functions/booking-group-change-v142.cjs');
test('remaining confirmed service keeps group confirmed and price decreases',()=>assert.deepEqual(summarizeGroup([{state:'cancelled',priceHalalas:500},{state:'confirmed',priceHalalas:1200}]),{ok:true,state:'confirmed',activeServiceCount:1,cancelledServiceCount:1,totalPriceHalalas:1200}));
test('all cancelled becomes cancelled with zero total',()=>assert.equal(summarizeGroup([{state:'cancelled'},{state:'cancelled'}]).totalPriceHalalas,0));
test('pending sibling retains pending group',()=>assert.equal(summarizeGroup([{state:'cancelled'},{state:'pending'}]).state,'pending'));
test('unknown sibling price yields null, not guessed total',()=>assert.equal(summarizeGroup([{state:'cancelled'},{state:'confirmed'}]).totalPriceHalalas,null));
test('invalid states rejected',()=>assert.equal(summarizeGroup([{state:'cancelled'},{state:'mystery'}]).ok,false));
test('transaction updates group total without touching sibling',async()=>{
 const docs={'salons/s/bookingGroups/g':{salonId:'s',customerUid:'c',bookingIds:['b','other'],totalPriceHalalas:3000},'salons/s/bookings/b':{id:'b',salonId:'s',groupId:'g',customerUid:'c',state:'pending',kind:'direct',revision:0,priceHalalas:1000},'salons/s/bookings/other':{id:'other',salonId:'s',groupId:'g',customerUid:'c',state:'confirmed',revision:0,priceHalalas:2000},'salons/s/staff/w':{active:true,role:'reception'}};
 const db={doc:path=>({path}),runTransaction:async fn=>{const writes=[];const tx={get:async ref=>({exists:!!docs[ref.path],data:()=>docs[ref.path]}),update:(ref,value)=>writes.push([ref.path,value])};const result=await fn(tx);for(const [p,v] of writes)Object.assign(docs[p],v);return result;}};
 const handler=createGroupChangeHandler({db,now:()=>1});const req=(uid,action,rev)=>({auth:{uid},app:{},data:{salonId:'s',groupId:'g',bookingId:'b',action,expectedRevision:rev}});
 const result=await handler(req('c','requestCancel',0));assert.equal(result.ok,true);assert.equal(docs['salons/s/bookingGroups/g'].totalPriceHalalas,2000);assert.equal(docs['salons/s/bookingGroups/g'].state,'confirmed');assert.equal(docs['salons/s/bookings/other'].state,'confirmed');
});
