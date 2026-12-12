'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {reserveForApproval}=require('./booking-approval-ledger-v149.cjs');
const start=Date.UTC(2026,10,16,9);const day='2026-11-16';
function mock({employeeId='emp',durationMinutes=45,reservations=[],active=true,windows=[{start:start-3600000,durationMinutes:240}],exists=true}={}){
 const updates=[];const db={doc:path=>({path})};const tx={get:async ref=>ref.path.includes('/services/')?{exists:true,data:()=>({active:true,durationMinutes})}:{exists,data:()=>({employeeId:'emp',day,active,workingWindows:windows,reservations})},update:(ref,change)=>updates.push({path:ref.path,change})};
 return {db,tx,updates,booking:{id:'b1',kind:'advance',serviceId:'hair',employeeId,appointmentAt:start}};
}
test('direct booking bypasses employee ledger',async()=>{const m=mock();assert.deepEqual(await reserveForApproval({...m,salonId:'s',booking:{kind:'direct'}}),{ok:true});assert.equal(m.updates.length,0)});
test('advance booking reserves free interval',async()=>{const m=mock();assert.deepEqual(await reserveForApproval({...m,salonId:'s',booking:m.booking}),{ok:true});assert.equal(m.updates.length,1);assert.equal(m.updates[0].change.reservations[0].bookingId,'b1')});
test('overlap is blocked',async()=>{const m=mock({reservations:[{bookingId:'other',start:start+600000,durationMinutes:30,status:'held'}]});assert.equal((await reserveForApproval({...m,salonId:'s',booking:m.booking})).reason,'overlap');assert.equal(m.updates.length,0)});
test('missing assignment fails closed',async()=>{const m=mock({employeeId:null});assert.equal((await reserveForApproval({...m,salonId:'s',booking:m.booking})).reason,'employee-assignment-required')});
test('missing ledger fails closed',async()=>{const m=mock({exists:false});assert.equal((await reserveForApproval({...m,salonId:'s',booking:m.booking})).reason,'ledger-not-provisioned')});
test('missing duration fails closed',async()=>{const m=mock({durationMinutes:null});assert.equal((await reserveForApproval({...m,salonId:'s',booking:m.booking})).reason,'duration-unavailable')});
test('outside working hours blocked',async()=>{const m=mock({windows:[{start:start+3600000,durationMinutes:60}]});assert.equal((await reserveForApproval({...m,salonId:'s',booking:m.booking})).reason,'outside-working-hours')});
