'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {createMultiServiceBooking}=require('./functions/booking-multi-v141.cjs');
function setup(active=true){let i=0;const writes=[];const db={collection:p=>({doc:()=>({id:'id'+ ++i,path:p+'/id'+i})}),doc:p=>({path:p}),runTransaction:async fn=>{const pending=[];const tx={get:async ref=>({exists:active,data:()=>({active,priceHalalas:1500})}),create:(r,d)=>pending.push([r,d])};await fn(tx);writes.push(...pending);}};return {handler:createMultiServiceBooking({db,now:()=>1000}),writes};}
const req={auth:{uid:'u1'},app:{},data:{salonId:'s1',serviceIds:['hair','spa'],kind:'direct'}};
test('atomic group and independent pending bookings',async()=>{const x=setup();const r=await x.handler(req);assert.equal(r.ok,true);assert.equal(x.writes.length,5);assert.equal(x.writes[0][1].totalPriceHalalas,3000);assert.equal(x.writes[1][1].groupId,r.groupId);assert.equal(x.writes[2][1].customerUid,'u1');assert.notEqual(x.writes[1][1].serviceId,x.writes[2][1].serviceId);});
test('rejects spoofed identity and duplicate service',async()=>{const x=setup();assert.equal((await x.handler({...req,data:{...req.data,customerUid:'other'}})).code,'invalid-argument');assert.equal((await x.handler({...req,data:{...req.data,serviceIds:['hair','hair']}})).code,'invalid-argument');assert.equal(x.writes.length,0);});
test('inactive service aborts all writes',async()=>{const x=setup(false);assert.equal((await x.handler(req)).code,'failed-precondition');assert.equal(x.writes.length,0);});
test('advance appointment within 14 days',async()=>{const x=setup();assert.equal((await x.handler({...req,data:{...req.data,kind:'advance',appointmentAt:1000+15*86400000}})).code,'invalid-argument');});
test('authentication and app check required',async()=>{const x=setup();assert.equal((await x.handler({...req,auth:null})).code,'unauthenticated');assert.equal((await x.handler({...req,app:null})).code,'failed-precondition');});
