 'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {createCustomerBooking}=require('./functions/booking-create-v140.cjs');
function mock(active=true){let saved=null;const ref={id:'booking1'};return {db:{doc:p=>({path:p}),collection:p=>({doc:()=>ref}),runTransaction:async fn=>fn({get:async()=>({exists:active,data:()=>({active})}),create:(r,v)=>{if(r===ref)saved=v}})},getSaved:()=>saved};}
const request=(data,uid='customer1')=>({auth:{uid},app:{},data});
test('binds authenticated uid and does not accept client identity',async()=>{const m=mock();const h=createCustomerBooking({db:m.db,now:()=>1000});const r=await h(request({salonId:'s1',serviceId:'hair',kind:'direct'}));assert.equal(r.ok,true);assert.equal(m.getSaved().customerUid,'customer1');assert.equal(m.getSaved().state,'pending');assert.equal(m.getSaved().revision,0);});
test('rejects injected customerUid',async()=>{const m=mock();assert.equal((await createCustomerBooking({db:m.db})(request({salonId:'s1',serviceId:'hair',kind:'direct',customerUid:'other'}))).code,'invalid-argument');assert.equal(m.getSaved(),null);});
test('requires authentication and app check',async()=>{const m=mock(),h=createCustomerBooking({db:m.db});assert.equal((await h({data:{}})).code,'unauthenticated');assert.equal((await h({auth:{uid:'u'},data:{}})).code,'failed-precondition');});
test('rejects inactive or missing service',async()=>{const m=mock(false);assert.equal((await createCustomerBooking({db:m.db})(request({salonId:'s1',serviceId:'hair',kind:'direct'}))).code,'failed-precondition');});
test('validates appointment within 14 days',async()=>{const m=mock(),h=createCustomerBooking({db:m.db,now:()=>1000});assert.equal((await h(request({salonId:'s1',serviceId:'hair',kind:'advance',appointmentAt:1000+15*86400000}))).code,'invalid-argument');});
test('rejects extra fields and direct appointment',async()=>{const m=mock(),h=createCustomerBooking({db:m.db});assert.equal((await h(request({salonId:'s1',serviceId:'hair',kind:'direct',appointmentAt:null}))).code,'invalid-argument');});
