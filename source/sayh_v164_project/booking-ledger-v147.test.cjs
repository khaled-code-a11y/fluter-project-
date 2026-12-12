'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {reserveInterval,releaseInterval,ledgerPath}=require('./functions/booking-ledger-v147.cjs');
const start=Date.parse('2026-11-16T09:00:00Z');
function setup(overrides={}){let doc={employeeId:'emp',day:'2026-11-16',active:true,workingWindows:[{start,durationMinutes:480}],reservations:[],...overrides};const updates=[];return {db:{doc:p=>({path:p})},tx:{get:async()=>({exists:true,data:()=>doc}),update:(ref,patch)=>{updates.push(patch);doc={...doc,...patch};}},updates};}
const args={salonId:'salon',employeeId:'emp',bookingId:'b1',start,durationMinutes:60};
test('ledger path scoped to salon employee day',()=>assert.match(ledgerPath('salon','emp',start),/salons\/salon\/employeeDayLedgers\/emp_2026-11-16/));
test('reserves within working hours',async()=>{const s=setup();assert.deepEqual(await reserveInterval({...s,...args}),{ok:true});assert.equal(s.updates[0].reservations.length,1);});
test('rejects overlapping reservation',async()=>{const s=setup({reservations:[{bookingId:'b2',start:start+1800000,durationMinutes:60,status:'confirmed'}]});assert.equal((await reserveInterval({...s,...args})).reason,'overlap');assert.equal(s.updates.length,0);});
test('rejects outside working hours',async()=>{const s=setup();assert.equal((await reserveInterval({...s,...args,start:start+480*60000})).reason,'outside-working-hours');});
test('rejects duplicate reservation',async()=>{const s=setup({reservations:[{bookingId:'b1',start,durationMinutes:60,status:'held'}]});assert.equal((await reserveInterval({...s,...args})).reason,'already-reserved');});
test('rejects cross-day reservation',async()=>{const s=setup();assert.equal((await reserveInterval({...s,...args,start:Date.parse('2026-11-16T23:30:00Z')})).reason,'cross-day-not-supported');});
test('releases only owned reservation',async()=>{const s=setup({reservations:[{bookingId:'b1',start,durationMinutes:60,status:'held'}]});assert.equal((await releaseInterval({...s,...args})).ok,true);assert.equal(s.updates[0].reservations[0].status,'cancelled');});
test('does not release another booking',async()=>{const s=setup({reservations:[{bookingId:'b2',start,durationMinutes:60,status:'held'}]});assert.equal((await releaseInterval({...s,...args})).reason,'reservation-not-owned');});
