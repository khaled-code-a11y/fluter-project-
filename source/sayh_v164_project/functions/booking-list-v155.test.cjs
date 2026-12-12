'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createCustomerBookingList}=require('./booking-list-v155.cjs');
function fixture(booking={id:'b1',salonId:'s1',customerUid:'u1',serviceId:'hair',kind:'direct',state:'pending',revision:0,requestedAt:100}){
 const db={collection(path){assert.equal(path,'customerBookingIndex/u1/items');return {limit(n){assert.equal(n,30);return {get:async()=>({docs:[{data:()=>({salonId:'s1',bookingId:'b1'})}]})}}}},doc(path){assert.equal(path,'salons/s1/bookings/b1');return {get:async()=>({exists:!!booking,data:()=>booking})}}};
 return createCustomerBookingList({db});
}
test('rejects unauthenticated',async()=>assert.equal((await fixture()({app:{},data:{}})).code,'unauthenticated'));
test('requires app check',async()=>assert.equal((await fixture()({auth:{uid:'u1'},data:{}})).code,'failed-precondition'));
test('rejects client identifiers',async()=>assert.equal((await fixture()({auth:{uid:'u1'},app:{},data:{salonId:'s1'}})).code,'invalid-argument'));
test('returns owned minimal projection',async()=>{const r=await fixture()({auth:{uid:'u1'},app:{},data:{}});assert.equal(r.ok,true);assert.equal(r.bookings.length,1);assert.equal(r.bookings[0].id,'b1');assert.equal(r.bookings[0].customerUid,undefined)});
test('hides other user booking',async()=>{const r=await fixture({id:'b1',salonId:'s1',customerUid:'u2'})({auth:{uid:'u1'},app:{},data:{}});assert.deepEqual(r.bookings,[])});
test('skips deleted booking',async()=>{const r=await fixture(null)({auth:{uid:'u1'},app:{},data:{}});assert.deepEqual(r.bookings,[])});
test('V158 shows only pending safe amendment values',async()=>{
 const b={id:'b1',salonId:'s1',customerUid:'u1',groupId:'g1',serviceId:'hair',state:'confirmed',revision:2,amendment:{status:'pending',proposedBy:'secret',proposal:{scheduledAt:1790000000000,priceHalalas:1500,bankAccount:'private'}}};
 const r=await fixture(b)({auth:{uid:'u1'},app:{},data:{}});
 assert.deepEqual(r.bookings[0].amendment,{status:'pending',groupId:'g1',proposal:{scheduledAt:1790000000000,priceHalalas:1500}});
 assert.equal(JSON.stringify(r).includes('private'),false);
});
test('V158 does not expose decided amendments',async()=>{
 const b={id:'b1',salonId:'s1',customerUid:'u1',groupId:'g1',revision:3,amendment:{status:'accepted',proposal:{priceHalalas:1500}}};
 const r=await fixture(b)({auth:{uid:'u1'},app:{},data:{}});
 assert.equal(r.bookings[0].amendment,undefined);
});
