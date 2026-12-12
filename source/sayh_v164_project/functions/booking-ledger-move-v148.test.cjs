'use strict';
const assert=require('node:assert/strict');const {test}=require('node:test');
const {moveEmployeeReservation}=require('./booking-ledger-move-v148.cjs');
const base=Date.UTC(2026,10,16,9),day=new Date(base).toISOString().slice(0,10);
const b={id:'b1',employeeId:'e1',bookingType:'advance',scheduledAt:base,durationMinutes:60};
function fixture(other=[],next=base+3600000){const store=new Map();const path=t=>`salons/s1/employeeDayLedgers/e1_${new Date(t).toISOString().slice(0,10)}`;for(const t of [base,next])store.set(path(t),{employeeId:'e1',day:new Date(t).toISOString().slice(0,10),active:true,workingWindows:[{start:Date.UTC(2026,10,16,8),durationMinutes:480},{start:Date.UTC(2026,10,17,8),durationMinutes:480}],reservations:[{bookingId:'b1',start:base,durationMinutes:60,status:'held'},...other]});const updates=[];return {db:{doc:p=>({path:p})},tx:{get:async ref=>({exists:store.has(ref.path),data:()=>store.get(ref.path)}),update:(ref,patch)=>updates.push([ref.path,patch])},updates};}
async function run(f,t=base+3600000){return moveEmployeeReservation({db:f.db,tx:f.tx,salonId:'s1',booking:b,proposedAt:t,now:base-3600000});}
test('same-day move updates ledger once',async()=>{const f=fixture();assert.equal((await run(f)).ok,true);assert.equal(f.updates.length,1);assert.equal(f.updates[0][1].reservations.filter(x=>x.status==='held').length,1);});
test('overlap rejected without writes',async()=>{const f=fixture([{bookingId:'b2',start:base+3600000,durationMinutes:60,status:'held'}]);assert.equal((await run(f)).reason,'overlap');assert.equal(f.updates.length,0);});
test('unowned old booking rejected',async()=>{const f=fixture();f.tx.get=async ref=>({exists:true,data:()=>({...{employeeId:'e1',day,active:true,workingWindows:[{start:base-3600000,durationMinutes:480}]},reservations:[]})});assert.equal((await run(f)).reason,'old-reservation-not-owned');});
test('reject cross-midnight',async()=>{const f=fixture();assert.equal((await run(f,Date.UTC(2026,10,16,23,30))).reason,'cross-day-not-supported');});
test('reject direct booking',async()=>{const f=fixture();assert.equal((await moveEmployeeReservation({db:f.db,tx:f.tx,salonId:'s1',booking:{...b,bookingType:'direct'},proposedAt:base+3600000,now:base-3600000})).reason,'invalid-appointment');});
